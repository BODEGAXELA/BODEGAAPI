const { models, sequelize } = require('../db');
const logger = require('../utils/logger');
const Batch = models.batches;
const Stock = models.stocks;
const Supply = models.supplies;
const {createBatchSchema} = require('../schemas/batchSchema');
const { Op } = require('sequelize');
const {fechaLocal} = require('../utils/dateUtils')

const {getBranchFilter} = require('../utils/branchFilter');
const { decreaseStock } = require('./stockService');

async function createBatch(batchObject, transaction) {
    const {error, value} = createBatchSchema.validate(batchObject);

    if(error)
    {
        logger.error("Datos de lote invalidos", error)
        throw new Error("Datos de lote invalidos", error)
    }
    try
    {
        const expiration = value.expiration_date ? new Date(value.expiration_date) : null;
        let isExpired = false;
        if (expiration && !isNaN(expiration.getTime())) {
            const expDateOnly = expiration.toISOString().slice(0, 10);
            const todayDateOnly = new fechaLocal().toISOString().slice(0, 10);
            isExpired = expDateOnly <= todayDateOnly;
        }
        const status = isExpired ? 0 : 1;
        if(isExpired){
            //(alias) decreaseStock(supplyId: any, branchId: any, quantity: any, transaction: any): Promise<any>
            const stock = await Stock.findByPk(value.stock_id, {transaction});
            await decreaseStock(stock.supply_id,stock.branch_id,value.quantity, transaction);
        }
        const batch = await Batch.create({
            batch_code: value.batch_code,
            initial_quantity: value.quantity,
            remaining_quantity: value.quantity,
            expiration_date: value.expiration_date,
            stock_id: value.stock_id,
            entry_id: value.entry_id,
            status: status
        }, {transaction})
        logger.info("Lote creado", batch);
        return batch; 

    }
    catch(error)
    {
        logger.error("Hubo un error al crear el lote", error);
        throw ("Hubo un error al crear el lote", error);
    }
};

async function PEPE(user,supplyId, branchId, transaction) {
    const stockWhere = {};

    if (supplyId) {
        stockWhere.supply_id = Array.isArray(supplyId) ? supplyId : [supplyId];
    }

    const branchFilter = getBranchFilter(user, branchId);

    if (branchFilter) {
    stockWhere.branch_id = Array.isArray(branchFilter) ? branchFilter : [branchFilter];
    }
    
    try
    {
        const todayDateOnly = fechaLocal().toISOString().slice(0, 10);
        const batchPEPE = await Batch.findOne({
            where: {
                status: 1,
                remaining_quantity: { [Op.gt]: 0 },
                [Op.or]: [
                    { expiration_date: { [Op.gt]: todayDateOnly } },
                    { expiration_date: null }
                ]
            },
            include:
            [
                {
                    model: Stock,
                    as: 'stock',
                    attributes: ['stock_id', 'unit_quantity', 'supply_id'],
                    where: Object.keys(stockWhere).length > 0 ? stockWhere : undefined,                
                        include: [
                        {
                            model: Supply,
                            as: 'supply',
                            attributes: ['supply_id', 'supply_name', 'supply_code']
                        }
                    ]
                }
            ],
            order: [['expiration_date', 'ASC']],
            transaction
        })

        if(!batchPEPE)
        {
            logger.warn("No se encontro un lote valido para el insumo")
            throw new Error("No se encontro un lote valido para el insumo")
        }

        return batchPEPE
    }
    catch(error)
    {
        logger.error("Hubo un error al obtener el lote", error)
        throw error
    }
};

async function decreaseBatch(batchId, quantity, transaction) {
    try{
        const batch = await Batch.findOne({
            where:{
                status: 1,
                remaining_quantity: {[Op.gt]: 0},
                batch_id: batchId
            },
            transaction
        })

        if(!batch)
        {
            logger.error("No existe el lote")
            throw new Error("No existe el lote");
        }
        let decreaseQty = quantity;
        let remainingQty = 0
        if (batch.remaining_quantity < quantity) {
            decreaseQty = batch.remaining_quantity
            remainingQty = quantity - decreaseQty
        }
        const newQuantity = batch.remaining_quantity - decreaseQty
        await batch.update({
            remaining_quantity: newQuantity
        }, {transaction})

        if(batch.remaining_quantity == 0){
            await batch.update({
                status:0
            }, {transaction});
        }

        logger.info("Lote disminuido")
        return {
            batch: await batch.reload({ transaction }),
            remainingQty
        };
    }
    catch(error){
        logger.error("Ha ocurrido un error al disminuir el lote")
        throw error;
    }
};

async function increaseBatch(batch_id, qty, transaction){
    const batchExists = await Batch.findByPk(batch_id,  { transaction });
    if(!batchExists){
        logger.warn("El lote no existe");
        throw new Error("El lote no existe");
    }
    const newQty = Number(batchExists.remaining_quantity) + Number(qty);
    await batchExists.update({
        remaining_quantity: newQty,
        status: 1
    },{transaction});
    logger.info("Lote restablecido exitosamente")
};

async function searchBatchExpires(dateNow){

    const transaction = await sequelize.transaction();
    try{
        
            const dateOnly = dateNow.toISOString().slice(0, 10); 
            logger.info("Fecha:", dateOnly);
            console.log("Fecha:", dateOnly);
            const batches = await Batch.findAll({
                where:{
                    expiration_date: { [Op.lte]: dateOnly},
                    status: 1
                }, transaction
            });
            if (batches.length === 0) {
                logger.warn("No existen lotes vencidos");
                throw new Error("No existen lotes vencidos");
            }
    for(const batch of batches){
        await batch.update({
            status: 0
        },{transaction});
        const stockExists = await Stock.findByPk(batch.stock_id, { transaction });
        if(!stockExists){
            logger.warn("El stock no existe");
            throw new Error("El stock no existe");
        }
        const updatedQuantity = stockExists.unit_quantity - batch.remaining_quantity;

        await stockExists.update({
            unit_quantity: updatedQuantity
        }, {transaction});
    }
    await transaction.commit();
    logger.info("Lotes vencidos desactivados exitosamente: ", batches);
    
    }catch(error){
        if (!transaction.finished) await transaction.rollback();
        logger.warn('Error al desactivar lotes venvidos');
        throw error
    }

};


module.exports = {createBatch, PEPE, decreaseBatch, increaseBatch, searchBatchExpires}