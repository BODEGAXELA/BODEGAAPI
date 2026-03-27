const logger = require('../utils/logger');
const { models } = require('../db'); 
const { requests: Request, request_details: Detail, batches: Batch, stocks: Stock, supplies: Supply} = models;
const { PEPE, decreaseBatch }= require('../services/batchService');
const { decreaseStock }= require('../services/stockService');
const { Op } = require('sequelize');
const { createMovement } = require('./movementService');

async function HandleRequest(user,request_id, transaction){
    try{
        const RequestExists = await Request.findOne({
        where: {
            request_id: request_id,
            status: {
                [Op.in]: ["Autorizada","Completada","Lista para recoger"]
            }
        },
        transaction
    });
    console.log("LA SOLICITUD ES ESTA:" ,RequestExists);
    if(!RequestExists){
        logger.warn("La solicitud no existe");
        throw new Error("La solicitud no existe");
    }
    //(alias) PEPE(supplyId: any, branchId: any, transaction: any): Promise<any>
    console.log("EL ID DE LA REQUEST ES ESTE:", RequestExists.request_id);
    const details = await Detail.findAll({
        where: {request_id: RequestExists.request_id},
        transaction
    });
    console.log("LOS DETALLES SON ESTOS:", details);
    for(const detail of details){
        let qty_to_discount = detail.authorized_quantity;
        await decreaseStock(detail.supply_id, RequestExists.branch_sender_id, qty_to_discount, transaction);
        const stock = await Stock.findOne({
            where: {
            supply_id: detail.supply_id,
            branch_id: RequestExists.branch_sender_id
            },transaction
        });
        // if(!stock){
        //     logger.warn("Stock insuficiente");
        //     throw new Error("Stock insuficiente");
        // }
        // if(stock.unit_quantity < detail.authorized_quantity)
        // {
        //     logger.warn("Stock insuficiente");
        //     throw new Error("Stock insuficiente");
        // }
        console.log("LA CANTIDAD A DESCONTAR ES:",qty_to_discount);
        if(qty_to_discount == 0)
        {
            const supplyExists = await Supply.findByPk(detail.supply_id);
            if(!supplyExists){
                logger.warn("El insumo no existe");
                throw new Error("El insumo no existe");
            }
            const movementObjetc = {
                movement_direction: "Salida",  
                movement_date: RequestExists.delivery_date || null,
                quantity: 0,
                unit_price: supplyExists.unit_price,
                movement_type_id: 5,
                request_detail_id: detail.request_detail_id,
                supply_id: detail.supply_id,
                branch_id: RequestExists.branch_sender_id,
                batch_id: null
            };
            const createdMovement = await createMovement(movementObjetc, transaction);
        }
        while (qty_to_discount> 0)
        {
            logger.info("ENTRO AL CICLO");
            const supplyExists = await Supply.findByPk(detail.supply_id);
            if(!supplyExists){
                logger.warn("El insumo no existe");
                throw new Error("El insumo no existe");
            }
            const remainingQty = qty_to_discount;
            const batchPepe = await PEPE(user, detail.supply_id, RequestExists.branch_sender_id, transaction);
            logger.info("PEPE", batchPepe);        
            if(!batchPepe)
            {
                logger.warn("No se encuentra lote valido")
                throw new Error("No se encuentra lote valido")
            }
            qty_to_discount = (await decreaseBatch(batchPepe.batch_id, qty_to_discount, transaction)).remainingQty;
            const discountedQty = remainingQty - qty_to_discount;
            const movementObjetc = {
                movement_direction: "Salida",  
                movement_date: RequestExists.delivery_date || null,
                quantity: discountedQty,
                unit_price: supplyExists.unit_price,
                movement_type_id: 5,
                request_detail_id: detail.request_detail_id,
                supply_id: detail.supply_id,
                branch_id: RequestExists.branch_sender_id,
                batch_id: batchPepe.batch_id
            };
            const createdMovement = await createMovement(movementObjetc, transaction);
            logger.info("Movimiento creado exitosamente", createdMovement);
        }
    }
    return true;
    }catch(error){
        logger.error("Error al manejar solicitud", error);
        throw error
    }
    
}

module.exports = { HandleRequest }