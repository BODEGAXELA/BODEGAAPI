'use strict'

const { sequelize } = require('../db');
const { QueryTypes } = require('sequelize');

const ApiResponse = require('../utils/ApiResponse');
const {listStocksAverageSchema} = require('../schemas/stockReportSchema');
const logger = require('../utils/logger');
const {getBranchFilter, getBranchForCreate} = require('../utils/branchFilter')


const averageStockReport = async(req, res) => {
        
    const user = req.user
    const response = new ApiResponse();

    const {error, value} = listStocksAverageSchema.validate(req.query);
    if(error)
    {
        return res.status(400).json(response.errorResponse("Datos de la query invalidos", error));
    }
    const {active, supply_id, branch_id} = value;

    const supplyIds = Array.isArray(supply_id) ? supply_id.join(',') : supply_id || null;
    const branchIds = getBranchFilter(user, branch_id);

    const replacements = { supplyIds };
    if (branchIds) replacements.branchIds = branchIds;
    else replacements.branchIds = null

    console.log(branchIds)
    try{
        const [report] = await sequelize.query(
            'CALL existence_average_report(:supplyIds, :branchIds);',
            {
                replacements,
                type: QueryTypes.SELECT
            }
        );
        
        res.status(200).json(response.successResponse(report, "Reporte de insumos con su existencia, promedio de demanda y nivel de abastecimiento"))
        logger.info("Reporte de insumos con su existencia, promedio de demanda y nivel de abastecimiento", report)
    }
    catch(error)
    {
        logger.error("Hubo un error al generar el reporte", error)
        res.status(500).json(response.errorResponse("Hubo un error al generar el reporte", error))
    }
}

module.exports = {averageStockReport}