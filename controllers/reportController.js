'use strict';
const { error } = require('winston');
const {models} = require('../db')
const {branches: Branch, branch_types: BranchType, users: User, municipalities: Municipality, roles: Role} = models
const {requests: Request} = models;
const ApiResponse = require('../utils/ApiResponse')
const logger = require('../utils/logger');  
const { Sequelize, Op } = require('sequelize');
const {fechaLocal} = require('../utils/dateUtils')

const getUser = async(req, res) =>{
    const userId = req.user.user_id;
    const response = new ApiResponse()
    try
    {
        const userFind = await User.findOne({
            where: {
                user_id: userId
            },
            include: [
                {
                    model: Role, 
                    as: 'role', 
                    attributes: ['role_name'] 
                },
                {
                    model: Branch,
                    as: 'branch',
                    attributes:['branch_name', 'representative_name', 'representative_phone',  ],
                    include: [
                        {
                            model: BranchType,
                            as:'branch_type',
                            attributes: ['branch_type']
                        },
                        {
                            model: Municipality,
                            as:'municipality',
                            attributes: ['municipality']
                        }
                    ]
                }
            ]
        })

        const report = {
            user: {
                name: userFind.names + " " + userFind.last_names,
                handle: userFind.username
            },
            role: userFind.role.role_name,
            warehouse: {
                name: userFind.branch.branch_name,
                municipality: userFind.branch.municipality.municipality,
                branch_type: userFind.branch.branch_type.branch_type
            },
            representative: {
                name: userFind.branch.representative_name,
                phone: userFind.branch.representative_phone
            }
        }
        logger.info("Reporte generado", report)
        res.status(200).json(response.successResponse(response.successResponse(report, "Reporte generado")))
    }
    catch (error)
    {
        logger.error("Error al generar reporte de usuarios", error)
        res.status(500).json(response.errorResponse("Hubo un error al generar el reporte", error))
    }
}

const getPorcentagesRequest = async (req, res) => {
    const response = new ApiResponse();
    const rawMonth = req.query.month;
    const rawYear = req.query.year;

    const monthNumber = parseInt(rawMonth, 10);
    const yearNumber = parseInt(rawYear, 10);

    if (isNaN(monthNumber) || isNaN(yearNumber)) {
        return res.status(400).json(response.errorResponse('month and year query params are required and must be numeric (month 1-12, year 2025)'));
    }

    try {

        const targetMonthIndex = monthNumber - 1;

        const start = new Date(yearNumber, targetMonthIndex - 1, 26, 0, 0, 0, 0);

        const end = new Date(yearNumber, targetMonthIndex, 25, 23, 59, 59, 999);

        const where = {
            issue_date: {
                [Op.between]: [start, end]
            }
        };

        where.branch_sender_id = req.user.branch_id
        const chart = await Request.findAll({
            attributes: [
                'status',
                [Sequelize.fn('COUNT', Sequelize.col('request_id')), 'value']
            ],
            where,
            group: ['status'],
            raw: true
        });

        const countsMap = {};
        for (const row of chart) countsMap[row.status] = parseInt(row.value, 10);

        const getCount = (labels) => {
            for (const l of labels) if (countsMap[l] != null) return countsMap[l];
            return 0;
        };

        const enviadas = getCount(['Enviada', 'Enviadas']);
        const autorizadas = getCount(['Autorizada', 'Autorizadas']);
        const lista_para_entregar = getCount(['Lista para recoger', 'Lista para entregar', 'Lista para entregar(s)']);
        const completadas = getCount(['Completada', 'Completadas']);

        const total = enviadas + autorizadas + lista_para_entregar + completadas;

        const summary = { enviadas, autorizadas, lista_para_entregar, completadas, total };

        let chartData = [
            { name: 'Enviadas', value: enviadas },
            { name: 'Autorizadas', value: autorizadas },
            { name: 'Lista para entregar', value: lista_para_entregar },
            { name: 'Completadas', value: completadas }
        ];

        if (total === 0) {
            chartData = chartData.map(item => ({ name: item.name, count: item.value, value: 0 }));
        } else {
            const raws = chartData.map(item => (item.value / total) * 100);
            const rounded = raws.map(r => Number(r.toFixed(2)));
            const sumRoundedExceptLast = rounded.slice(0, -1).reduce((a, b) => a + b, 0);
            const last = Number((100 - sumRoundedExceptLast).toFixed(2));
            const finalPercentages = [...rounded.slice(0, -1), last];

            chartData = chartData.map((item, idx) => ({
                name: item.name,
                value: finalPercentages[idx] 
            }));
        }

        logger.info('Porcentajes ', chartData);
        return res.status(200).json(response.successResponse({ data: { summary, chart: chartData, visitors: total } }, 'Porcentajes por estado'));
    } catch (error) {
        logger.error('Error generando porcentajes de solicitudes', error);
        return res.status(500).json(response.errorResponse('Error al generar el reporte'));
    }
};

const getLatestRequestsBySender = async (req, res) => {
    const response = new ApiResponse();
    try {
        const branchSenderId = req.user.branch_id;
        if (!branchSenderId) return res.status(400).json(response.errorResponse('No branch associated to user'));

        const latest = await Request.findAll({
            where: { branch_sender_id: branchSenderId },
            include: [
                {
                    model: models.branches,
                    as: 'branch_receiver',
                    attributes: ['branch_id', 'branch_name']
                },
                {
                    model: models.request_details,
                    as: 'request_details',
                    include: [
                        {
                            model: models.supplies,
                            as: 'supply',
                            attributes: ['supply_id', 'supply_name']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: 8,
            raw: false
        });

        const statusToPercentage = {
            Enviada: 20,
            Enviadas: 20,
            Autorizada: 50,
            Autorizadas: 50,
            'Lista para recoger': 80,
            'Lista para entregar': 80,
            Completada: 100,
            Completadas: 100
        };

        const requisitions = latest.map(r => ({
            id: r.request_id,
            requisition_number: r.requisition_no,
            branch: r.branch_receiver ? r.branch_receiver.branch_name : null,
            progress: statusToPercentage[r.status] || 0
        }));

        const payloadData = {
            requisitions,
            generated_at: new fechaLocal().toISOString()
        };

        return res.status(200).json(response.successResponse(payloadData, 'Lista de requisiciones'));
    } catch (error) {
        logger.error('Error obteniendo últimas solicitudes', error);
        return res.status(500).json(response.errorResponse('Error al obtener últimas solicitudes'));
    }
};

const getTop6SuppliesByOutflows = async (req, res) => {
    const response = new ApiResponse();
    const rawMonth = req.query.month;
    const rawYear = req.query.year;

    const monthNumber = parseInt(rawMonth, 10);
    const yearNumber = parseInt(rawYear, 10);

    if (isNaN(monthNumber) || isNaN(yearNumber)) {
        return res.status(400).json(response.errorResponse('month and year query params are required and must be numeric (month 1-12, year 2025)'));
    }

    try {
        const targetMonthIndex = monthNumber - 1;
        const start = new Date(yearNumber, targetMonthIndex - 1, 26, 0, 0, 0, 0);
        const end = new Date(yearNumber, targetMonthIndex, 25, 23, 59, 59, 999);

        const where = {
            movement_direction: 'Salida',
            branch_id: req.user.branch_id,
            movement_date: {
                [Op.between]: [start, end]
            }
        };

        const rows = await models.movements.findAll({
            attributes: [
                'supply_id',
                [Sequelize.fn('SUM', Sequelize.col('quantity')), 'total_outgoing']
            ],
            where,
            include: [
                {
                    model: models.supplies,
                    as: 'supply',
                    attributes: ['supply_id', 'supply_name']
                }
            ],
            group: ['movements.supply_id', 'supply.supply_id', 'supply.supply_name'],
            order: [[Sequelize.literal('total_outgoing'), 'DESC']],
            limit: 6,
            raw: false
        });

        const supplies = rows.map(r => {
            const rawTotal = (r.dataValues && r.dataValues.total_outgoing) || (r.get && r.get('total_outgoing')) || r.total_outgoing;
            const total = rawTotal == null ? 0 : parseFloat(rawTotal);
            return {
                name: r.supply ? r.supply.supply_name : null,
                quantity: Number.isInteger(total) ? total : Number(total)
            };
        });

        const payloadData = {
            supplies,
            month: monthNumber,
            year: yearNumber
        };

        return res.status(200).json(response.successResponse(payloadData, 'Top 6 insumos más solicitados (mock)'));
    } catch (error) {
        logger.error('Error generando top 6 insumos por salidas', error);
        return res.status(500).json(response.errorResponse('Error al generar el reporte')); 
    }
};

const getSupplyMonthlyFlows = async (req, res) => {
    const response = new ApiResponse();
    const rawSupplyId = req.query.supply_id || req.params.supply_id;
    const supplyId = parseInt(rawSupplyId, 10);
    if (isNaN(supplyId)) {
        return res.status(400).json(response.errorResponse('supply_id is required and must be numeric'));
    }

    const year = new fechaLocal().getFullYear();

    try {
        const months = [];

        for (let month = 1; month <= 12; month++) {
            const targetMonthIndex = month - 1;
            const start = new Date(year, targetMonthIndex - 1, 26, 0, 0, 0, 0);
            const end = new Date(year, targetMonthIndex, 25, 23, 59, 59, 999);

            const where = {
                supply_id: supplyId,
                status: true,
                movement_date: {
                    [Op.between]: [start, end]
                }
            };

            const rows = await models.movements.findAll({
                attributes: [
                    'movement_direction',
                    [Sequelize.fn('SUM', Sequelize.col('quantity')), 'total']
                ],
                where,
                group: ['movement_direction'],
                raw: true
            });

            let entrada = 0;
            let salida = 0;
            for (const r of rows) {
                const v = r.total == null ? 0 : parseFloat(r.total);
                if (r.movement_direction === 'Entrada') entrada += v;
                if (r.movement_direction === 'Salida') salida += v;
            }

            months.push({ month, entrada: Number(Number(entrada).toFixed(2)), salida: Number(Number(salida).toFixed(2)) });
        }

        const data = { supply_id: supplyId, year, months };
        return res.status(200).json(response.successResponse(data, 'Flujos mensuales por insumo'));
    } catch (error) {
        logger.error('Error generando flujos mensuales por insumo', error);
        return res.status(500).json(response.errorResponse('Error al generar el reporte'));
    }
};

module.exports = { getUser, getPorcentagesRequest, getLatestRequestsBySender, getTop6SuppliesByOutflows, getSupplyMonthlyFlows }


