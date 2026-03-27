'use strict';

const {models} = require('../db');
const Stock = models.stocks
const ApiResponse = require('../utils/ApiResponse');
const {listStocksSchema} = require('../schemas/stockSchemas');
const logger = require('../utils/logger');
const {getBranchFilter, getBranchForCreate} = require('../utils/branchFilter')


const listStocks = async(req, res) => {
        
    const user = req.user

    const response = new ApiResponse()

    const {error, value} = listStocksSchema.validate(req.query);

    if(error)
    {
        return res.status(400).json(response.errorResponse("Error en la query", error))
    }
    const {activos, average_id, supply_id, branch_id} = value;
    let where = {}

    if(activos == true)
        where.estado = 1
    if(average_id)
        where.average_id = average_id
    if(supply_id)
    {
        if(Array.isArray(supply_id)) {
            where.supply_id = supply_id
        }
        else
        {
            where.supply_id = supply_id
        }
    }
    const branchFilter = getBranchFilter(user, branch_id);
    if (branchFilter !== undefined) where.branch_id = branchFilter;

    try
    {
        const stocks = await Stock.findAll({where, 
              include: [
                {
                    model: models.supplies,
                    as:'supply',
                    attributes: ['supply_code', 'supply_name', 'supply_description']

                },
                {
                    model: models.branches,
                    as: 'branch',
                    attributes: ['branch_name']
                }
            ]
        })
        logger.info("Listado de existencias ", stocks)
        res.status(200).json(response.successResponse(stocks, "Listado de existencias"))

    }
    catch(error)
    {
        logger.error("Hubo un error al listar las existencias", error)
        res.status(500).json(response.errorResponse("Hubo un error al listar las existencias", error));
    }
}

module.exports = {listStocks}