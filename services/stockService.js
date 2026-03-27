const { log } = require('../config/config');
const { models } = require('../db');
const logger = require('../utils/logger');
const Stock = models.stocks;

async function increaseStock(supplyId, branchId, quantity, transaction) {
    console.log("Incrementando stock con datos ", supplyId, branchId, quantity)
    try
    {
        let stock = await Stock.findOne({
            where: {
                supply_id: supplyId,
                branch_id: branchId
            },
            transaction
        })
        console.log("Existe stock", stock)
        if(!stock)
        {
            stock = await Stock.create({
                unit_quantity: 0,
                supply_id: supplyId,
                branch_id: branchId
            },{ transaction }) 
        }
        let newQuantity = Number(stock.unit_quantity) + Number(quantity);

        await stock.update({
            unit_quantity: newQuantity
        }, { transaction })
        return await stock.reload({ transaction });
    }
    catch(error)
    {
        throw error;
    }
}

async function decreaseStock(supplyId, branchId, quantity, transaction) {
    try
    {
        let stock = await Stock.findOne({
            where: {
                supply_id: supplyId,
                branch_id: branchId
            }, transaction
        })
        console.log("stock a disminuir ", stock, " y cantidad", quantity    )
        if(!stock)
        {
            logger.error("No existe un inventario al que descontar");
            stock = await Stock.create({
                unit_quantity: 0,
                supply_id: supplyId,
                branch_id: branchId
            },{ transaction });
        }

        if(quantity === 0)
        {
        }
        else if(stock.unit_quantity < quantity)
        {
            logger.warn("La cantidad solicitada sobrepasa la disponible");
            throw new Error("La cantidad solicitada sobrepasa la disponible");
        }

        const new_quantity = stock.unit_quantity - quantity;
        await stock.update({
            unit_quantity: new_quantity
        }, {transaction})
        return await stock.reload({transaction})
    }
    catch(error)
    {
        logger.error("Hubo un error", error);
        throw error
    }
}
module.exports = {increaseStock, decreaseStock}