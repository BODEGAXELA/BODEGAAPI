const { log } = require('../config/config');
const { models } = require('../db');
const logger = require('../utils/logger');
const Supply = models.supplies

async function updatePrice(supply_id, new_price, transaction) {
    
    try
    {
        const supplyExist = await Supply.findByPk(supply_id);
        if(!supplyExist) {
            logger.warn("El insumo no existe")
            throw new Error("El insumo no existe")
        }

        await supplyExist.update({
            unit_price: new_price
        }, {transaction})

        return true;
    }
    catch(error)
    {
        logger.error("Error al actuallizar el precio", error)
        throw error
    }
}

module.exports = {updatePrice}