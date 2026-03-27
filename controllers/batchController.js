'use strict';
const { models } = require('../db');
const Batch = models.batches
const Entry = models.entries
const Stock = models.stocks
const Supply = models.supplies
const dayjs = require('dayjs');
const { Op } = require('sequelize');

const ApiResponse = require('../utils/ApiResponse');
const { listBatchSchema } = require('../schemas/batchSchema')
const { getBranchFilter, getBranchForCreate } = require('../utils/branchFilter')
const logger = require('../utils/logger');

const listBatches = async (req, res) => {
    const user = req.user;
    const response = new ApiResponse();

    const { error, value } = listBatchSchema.validate(req.query);
    if (error) {
        return res.status(400).json(response.errorResponse("Datos de query inválidos", error));
    }

    const {
        active,
        batch_id,
        batch_code,
        supply_id,
        branch_id,
        start_date,
        end_date,
        expiration_start_date,
        expiration_end_date,
        entry_id
    } = value;

    const branchFilter = getBranchFilter(user, branch_id);
    let where = {};
    const stockWhere = {};

    if (supply_id) {
        stockWhere.supply_id = Array.isArray(supply_id) ? supply_id : [supply_id];
    }

    if (branchFilter) {
        stockWhere.branch_id = Array.isArray(branchFilter) ? branchFilter : [branchFilter];
    }

    if (active === true || active === 'true') where.status = 1;

    if (batch_id) where.batch_id = batch_id;

    if (batch_code) where.batch_code = batch_code;

    if (entry_id) where.entry_id = entry_id

    if (expiration_start_date && expiration_end_date) {
        where.expiration_date = { [Op.between]: [expiration_start_date, expiration_end_date] };
    } else if (expiration_start_date) {
        where.expiration_date = { [Op.gte]: expiration_start_date };
    } else if (expiration_end_date) {
        where.expiration_date = { [Op.lte]: expiration_end_date };
    }

    try {
        const entryWhere = {};

        if (start_date && end_date) {
            entryWhere.entry_date = {
                [Op.between]: [
                    dayjs(start_date).startOf('day').toDate(),
                    dayjs(end_date).endOf('day').toDate()
                ]
            };
        } else if (start_date) {
            entryWhere.entry_date = { [Op.gte]: dayjs(start_date).startOf('day').toDate() };
        } else if (end_date) {
            entryWhere.entry_date = { [Op.lte]: dayjs(end_date).endOf('day').toDate() };
        }


        const batches = await Batch.findAll({
            where,
            include: [
                {
                    model: Entry,
                    as: 'entry',
                    attributes: ['entry_id', 'entry_date', 'branch_id', 'reference_document'],
                    where: Object.keys(entryWhere).length > 0 ? entryWhere : undefined
                },
                {
                    model: Stock,
                    as: 'stock',
                    attributes: ['stock_id', 'unit_quantity', 'supply_id'],
                    where: Object.keys(stockWhere).length > 0 ? stockWhere : undefined,
                    include: [
                        {
                            model: Supply,
                            as: 'supply',
                            attributes: ['supply_id', 'supply_name', 'supply_code'],
                                include: [
                                    {
                                        model: models.divisions,
                                        as: 'division',
                                        attributes: ['division_id', 'division_name']
                                    }
                                ]
                        }
                    ]
                }
            ],
            order: [['expiration_date', 'ASC']]
        });


        const today = dayjs();

    const results = batches.map(b => {
        const batch = b.toJSON();
        const expDate = dayjs(batch.expiration_date);

        let statusLight;
        const diffDays = expDate.diff(today, 'month'); 

        if (diffDays <=6 ) {
            statusLight = 'rojo'; 
        } else if (diffDays <= 12) {
            statusLight = 'amarillo'; 
        } else {
            statusLight = 'verde';
        }

        return {
            ...batch,
            statusLight
        };
    });


        res.status(200).json(response.successResponse(results, "Lotes listados correctamente"));
    } catch (error) {
        logger.error("Error al listar lotes", error);
        res.status(500).json(response.errorResponse("Error al listar lotes", error));
    }
};

module.exports = { listBatches }