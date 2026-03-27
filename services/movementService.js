const { models } = require('../db')
const Movement = models.movements
const Stock = models.stocks;
const Supply = models.supplies;
const Batch = models.batches;
const { createMovementSchema, entryMovementSchema } = require('../schemas/movementSchemas');
const logger = require('../utils/logger');
const { createBatch, PEPE, decreaseBatch, increaseBatch } = require('../services/batchService');
const { increaseStock, decreaseStock } = require('../services/stockService');
const { updatePrice } = require('../services/supplyService')

async function createMovement(movementObject, transaction) {
    const { error, value } = createMovementSchema.validate(movementObject);

    if (error) {
        logger.warn("Datos para crear movimiento invalidos", error)
        throw new Error("Datos para crear movimiento invalidos", error)
    }

    try {
        const total = value.quantity * value.unit_price;
        const createdMovement = await Movement.create({
            movement_direction: value.movement_direction,
            quantity: value.quantity,
            movement_date: value.movement_date,
            unit_price: value.unit_price,
            total_price: total,
            movement_type_id: value.movement_type_id,
            request_detail_id: value.request_detail_id,
            entry_detail_id: value.entry_detail_id,
            supply_id: value.supply_id,
            branch_id: value.branch_id,
            batch_id: value.batch_id
        }, { transaction })
        logger.info("Movimiento creado", createdMovement);
        return createdMovement;
    }
    catch (error) {
        logger.error("Hubo un error al crear el movimiento", error)
        throw error;
    }
}

async function handleEntryMovement(object, branch_id, transaction) {
    const { error, value } = entryMovementSchema.validate(object);

    if (error) {
        logger.warn("Datos para crear movimiento invalidos entrada", error)
        throw new Error("Datos para crear movimiento invalidos entrada", error)
    }

    try {
        const expiration = value.expiration_date ? new Date(value.expiration_date) : null;
        const isExpired = expiration && !isNaN(expiration.getTime()) && expiration.getTime() <= Date.now();
        if (!isExpired) {
            await increaseStock(value.supply_id, branch_id, value.quantity, transaction);
        }
        const stock = await Stock.findOne({
            where: {
                supply_id: value.supply_id, branch_id: branch_id
            }, transaction
        });

        const batchObject = {
            batch_code: value.batch_code,
            quantity: value.quantity,
            expiration_date: value.expiration_date,
            stock_id: stock.stock_id,
        };

        const createdBatch = await createBatch(batchObject, transaction);
        let total = 0;
        console.log("Sede del usuario" , branch_id)
        if(branch_id == 1)
        {
            total = value.quantity * value.unit_price;
        }
        console.log("Datos para la entrada", value)
        let createdEntry;
        if(branch_id == 1)
        {
            createdEntry = await Movement.create({
                movement_direction: 'Entrada',
                quantity: value.quantity,
                movement_date: value.movement_date,
                unit_price: value.unit_price,
                movement_type_id: value.movement_type_id,
                supply_id: value.supply_id,
                branch_id: branch_id,
                batch_id: createdBatch.batch_id,
                total_price: total,
                observations: value.observations
            }, { transaction })
            await updatePrice(value.supply_id, value.unit_price, transaction)
        }
        else
        {
            createdEntry = await Movement.create({
                movement_direction: 'Entrada',
                quantity: value.quantity,
                movement_date: value.movement_date,
                movement_type_id: value.movement_type_id,
                supply_id: value.supply_id,
                branch_id: branch_id,
                batch_id: createdBatch.batch_id,
                total_price: total,
                observations: value.observations
            }, { transaction })
        }
        return createdEntry;
    }
    catch (error) {
        logger.error("Hubo un error al crear el movimiento de entrada", error)
        throw error
    }
}

async function handleExitMovement(user, object, branch_id, transaction) {
    const { error, value } = createMovementSchema.validate(object);

    if (error) {
        logger.warn("Datos para crear movimiento de salida invalidos", error)
        throw new Error("Datos para crear movimiento de salida invalidos", error)
    }

    try {
        
        const stock = await Stock.findOne({
            where: {
                supply_id: value.supply_id, branch_id: value.branch_id
            }, transaction
        });

        console.log("Este es el stock", stock)
        if (!stock) {
            logger.warn("Stock insuficiente");
            throw new Error("Stock insuficiente");
        }
        if (stock.unit_quantity < value.quantity) {
            console.log("Cantidad de stock menor")
            logger.warn("Stock insuficiente");
            throw new Error("Stock insuficiente");
        }
        await decreaseStock(value.supply_id, branch_id, value.quantity, transaction);

        let qty_to_discount = value.quantity;


        while (qty_to_discount > 0) {
            logger.info("ENTRO AL CICLO");
            const supplyExists = await Supply.findByPk(value.supply_id, { transaction });
            if (!supplyExists) {
                logger.warn("El insumo no existe");
                throw new Error("El insumo no existe");
            }
            const remainingQty = qty_to_discount;
            const batchPepe = await PEPE(user, value.supply_id, branch_id, transaction);
            logger.info("PEPE", batchPepe);
            if (!batchPepe) {
                logger.warn("No se encuentra lote valido")
                throw new Error("No se encuentra lote valido")
            }
            qty_to_discount = (await decreaseBatch(batchPepe.batch_id, qty_to_discount, transaction)).remainingQty;
            const discountedQty = remainingQty - qty_to_discount;
            const movementObjetc = {
                movement_direction: "Salida",
                quantity: discountedQty,
                movement_date: value.movement_date,
                unit_price: supplyExists.unit_price,
                movement_type_id: value.movement_type_id,
                supply_id: value.supply_id,
                branch_id: branch_id,
                batch_id: batchPepe.batch_id
            };
            const createdMovement = await createMovement(movementObjetc, transaction);
            logger.info("Movimiento de salida creado exitosamente", createdMovement);
        }

        return true;
    }
    catch (error) {
        logger.error("Hubo un error al crear el movimiento de entrada", error)
        throw error
    }
}

async function deactivateMovement(movement_id, transaction) {
    try {
        const movementExists = await Movement.findOne({
            where: {
                movement_id: movement_id,
                status: 1
            }, transaction
        });
        if (!movementExists) {
            logger.warn("No existe el movimiento o esta desactivado");
            throw new Error("No existe el movimiento o esta desactivado");
        }

        await movementExists.update(
            { status: 0 },
            { transaction }
        );
        return true;

    } catch (error) {
        logger.error("Error al desactivar un movimiento", error);
        throw error;
    }

};
async function deactivateManualMovement(movement_id, transaction) {
    try {
        const movement = await Movement.findOne({
            where: {
                movement_id: movement_id,
                status: 1
            }, transaction
        });
        if (!movement) {
            logger.warn("El movimiento no existe");
            throw new Error("El movimiento no existe");
        }
        await movement.update({
            status: 0
        }, { transaction });

        if (movement.movement_direction == "Entrada") {
            await decreaseStock(movement.supply_id, movement.branch_id, movement.quantity, transaction);
            const batch = await Batch.findByPk(movement.batch_id);
            await decreaseBatch(batch.batch_id, movement.quantity, transaction);

            await batch.update({
                status: 0
            }, { transaction })
        }
        else if (movement.movement_direction == "Salida") {
            await increaseStock(movement.supply_id,movement.branch_id, movement.quantity, transaction);
            const batch = await Batch.findByPk(movement.batch_id);
            await increaseBatch(batch.batch_id, movement.quantity, transaction);
        }
  

        logger.info("Se ha anulado el movimiento manual");
        return true;
    } catch (error) {
        logger.error("Error al anular el movimiento manual", error);
        throw error
    }

};
module.exports = { createMovement, handleEntryMovement, deactivateMovement, handleExitMovement, deactivateManualMovement }