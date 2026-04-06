const { models, sequelize } = require('../db');
const {
    requests: Request,
    request_details: Detail,
    supplies: Supply,
    stocks: Stock,
    movements: Movement,
    branches: Branch,
    branch_types: BranchType,
} = models;
const logger = require('../utils/logger');
const ApiResponse = require('../utils/ApiResponse');
const { baseRequestSchema, sendRequestSchema, authorizeSchema, listRequestSchema } = require('../schemas/requestSchema');
const { getBranchForCreate, getBranchFilter } = require('../utils/branchFilter');
const { request, response } = require('express');
const { HandleRequest } = require('../services/requestService');
const { deactivateMovement } = require('../services/movementService');
const { increaseBatch } = require('../services/batchService');
const { increaseStock } = require('../services/stockService');
const { Op } = require('sequelize');
const { registerLog } = require('../services/logService');
const {fechaLocal, toDateOnly} = require('../utils/dateUtils')
// En el frontend nada más tendrían que aparecer los estados de ("Autorizada, Completada, Lista para recoger")
const listRequests = async (req, res) => {
    const response = new ApiResponse();
    const { error, value } = listRequestSchema.validate(req.query);
    if (error) {
        logger.warn("Datos de query invalidos");
        return res.status(400).json(response.errorResponse("Datos de query invalidos"));
    }
    try {
        const branch_id = await getBranchFilter(req.user, value.branch_sender_id);
        let where = {};

        if (value.bodega_central) {
            where.branch_receiver_id = branch_id;
            where.branch_sender_id = 1;
        }
        else if (branch_id) {
            where.branch_sender_id = branch_id;
        }

        if (value.branch_receiver_id) {
            where.branch_receiver_id = value.branch_receiver_id;
        }
        if (value.status) {
            where.status = value.status;
        }
        if (value.request_id) {
            where.request_id = value.request_id;
        }
        const dateField = value.issue_date
            ? "issue_date"
            : value.receipt_date
            ? "receipt_date"
            : "delivery_date";

        if (value.startDate && value.endDate) {
            where[dateField] = { [Op.between]: [value.startDate, value.endDate] };
        } else if (value.startDate) {
            where[dateField] = { [Op.gte]: value.startDate };
        } else if (value.endDate) {
            where[dateField] = { [Op.lte]: value.endDate };
        }

        const requests = await Request.findAll({
            where,
            include: [
                {
                    model: Branch,
                    as: 'branch_sender',
                    attributes: ['branch_id', 'branch_name', 'branch_type_id']
                },
                {
                    model: Branch,
                    as: 'branch_receiver',
                    attributes: ['branch_id', 'branch_name', 'branch_type_id']
                },
                {
                    model: Detail,
                    as: 'request_details',
                    include: [
                        {
                            model: Supply,
                            as: 'supply',
                            attributes: ['supply_id', 'supply_name']
                        }
                    ]
                }
            ],
            order: [["createdAt", "DESC"]],
        });
        logger.info("Solicitudes obtenidas exitosamente", requests);
        return res.status(200).json(response.successResponse(requests, "Solicitudes obtenidas exitosamente"));

    } catch (error) {
        logger.error("Error al obtener las solicitudes", error);
        return res.status(500).json(response.errorResponse("Error al obtener las solicitudes"));
    }

};

const createRequestManual = async (req, res) => {
    const response = new ApiResponse();
    const { error, value } = baseRequestSchema.validate(req.body);
    if (error) {
        logger.error("Datos invalidos ", error)
        return res.status(400).json(response.errorResponse('Datos invalidos', error));
    }

    const transaction = await sequelize.transaction();
    console.log("ESTE ES EL VALUE:", value);
    const branch_id = req.user.branch_id
    console.log("Sede del usuario", branch_id)
    try {
        const requestExist = await Request.findOne({
            where: {
                requisition_no: value.requisition_no,
                status: { [Op.ne]: 'Cancelada' }
            }
        });

        if (requestExist) {
            logger.warn("La requisicion ya existe");
            return res.status(400).json(response.errorResponse("Ya existe una requisicion con ese numero"));
        }
        console.log("cOMPLETADA", value.delivery_date)
        const CreatedRequest = await Request.create({
            requisition_no: value.requisition_no,
            issue_date: toDateOnly(value.issue_date),
            receipt_date: toDateOnly(fechaLocal()),
            delivery_date: value.delivery_date ? toDateOnly(value.delivery_date) : null,
            status: value.status,
            branch_receiver_id: value.branch_receiver_id,
            branch_sender_id: branch_id,
        }
            , { transaction });
            console.log("ESTA ES LA FECHA",value.issue_date);
            console.log("FECHA DE COMPLETADA", CreatedRequest.delivery_date)
        let total = 0;
        for (const detail of value.details) {
            const stock = await Stock.findOne({
                where: {
                    supply_id: detail.supply_id,
                    branch_id: branch_id
                }, include: [{
                    model: Supply,
                    as: 'supply',
                    attributes: ['supply_name']
                }],
                transaction
            });
            // console.log("ESTE ES EL STOCK", stock);
            // if (!stock) {
            //     if (!transaction.finished) await transaction.rollback();
            //     return res.status(404).json(response.errorResponse("No existe ningun lote para este insumo"));
            // }
            // if (stock.unit_quantity < detail.authorized_quantity) {
            //     logger.warn(`Cantidad de stock insuficiente del insumo ${stock.supply.supply_name}`);
            //     if (!transaction.finished) await transaction.rollback();
            //     return res.status(400).json(response.errorResponse(`Cantidad de stock insuficiente para el insumo ${stock.supply.supply_name}`));
            // }
            console.log(detail.supply_id)
            const supply = await Supply.findByPk(detail.supply_id, { transaction });
            const unitPrice = supply.unit_price || 0;
            const subtotal = detail.authorized_quantity * unitPrice;
            total = total + subtotal;
            const CreatedDetail = await Detail.create({
                ...detail,
                request_id: CreatedRequest.request_id,
                subtotal: subtotal,
                unit_price: unitPrice
            }, { transaction });
        }
        await CreatedRequest.update({
            total: total
        }, { transaction });
        const finalRequest = await Request.findByPk(CreatedRequest.request_id, { transaction });

        await HandleRequest(req.user, CreatedRequest.request_id, transaction);
        await transaction.commit();
        logger.info("Solicitud manual creada exitosamente");
        await registerLog(req, 'CREACIÓN DE SOLICITUD MANUAL', `CREACIÓN DE SOLICITUD MANUAL CON NÓ DE REQUISICIÓN: ${finalRequest.requisition_no}`);
        return res.status(201).json(response.successResponse(finalRequest, "Solicitud manual creada exitosamente"));
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al crear la solicitud", error);
        return res.status(500).json(response.errorResponse("Error al crear la solicitud"));
    }
};

const createRequestFromDistrit = async (req, res) => {
    const response = new ApiResponse();
    const { error, value } = sendRequestSchema.validate(req.body);
    if (error) {
        return res.status(400).json(response.errorResponse('Datos invalidos', error));
    }
    const transaction = await sequelize.transaction();
    console.log("ESTE ES EL VALUE:", value);
    try {

        const requestExist = await Request.findOne({
            where: {
                requisition_no: value.requisition_no,
                status: { [Op.ne]: 'Cancelada' }
            }
        });

        if (requestExist) {
            logger.warn("La requisicion ya existe");
            return res.status(400).json(response.errorResponse("Ya existe una requisicion con ese numero"));
        }
        const branch_id = await getBranchForCreate(req.user, value.branch_receiver_id);
        const CreatedRequest = await Request.create({
            requisition_no: value.requisition_no,
            issue_date: toDateOnly(value.issue_date),
            receipt_date: toDateOnly(fechaLocal()),
            delivery_date: value.delivery_date ? toDateOnly(value.delivery_date) : null,
            status: "Enviada",
            branch_receiver_id: branch_id,
            branch_sender_id: 1,
        }
            , { transaction });
        for (const detail of value.details) {
            const supply = await Supply.findByPk(detail.supply_id);
            const unitPrice = supply.unit_price || 0;
            const CreatedDetail = await Detail.create({
                ...detail,
                request_id: CreatedRequest.request_id,
                subtotal: 0,
                unit_price: unitPrice
            }, { transaction });
        }
        const finalRequest = await Request.findByPk(CreatedRequest.request_id, { transaction });
        await transaction.commit();
        logger.info("Solicitud a bodega central enviada exitosamente");
        await registerLog(req, 'CREACIÓN DE SOLICITUD AUTOMÁTICA', `CREACIÓN DE SOLICITUD AUTOMÁTICA CON NÓ DE REQUISICIÓN: ${finalRequest.requisition_no}`);
        return res.status(201).json(response.successResponse(finalRequest, "Solicitud a bodega central enviada exitosamente"));
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al enviar la solicitud a bodega central", error);
        return res.status(500).json(response.errorResponse("Error al enviar la solicitud a bodega central"));
    }
};

const authorizeRequest = async (req, res) => {
    const response = new ApiResponse();
    const { request_id } = req.params;
    const { error, value } = authorizeSchema.validate(req.body);
    if (error) {
        logger.error("Datos invalidos", error);
        return res.status(400).json(response.errorResponse('Datos invalidos', error));
    }
    const transaction = await sequelize.transaction();
    try {
        const requestExists = await Request.findOne({
            where: {
                request_id: request_id,
                status: {
                    [Op.in]: ["Enviada", "Revisada"]
                }
            },
            transaction
        });
        if (!requestExists) {
            logger.warn('No existe la solicitud');
            return res.status(404).json(response.errorResponse("No existe la solicitud"));
        }

        let total = 0;
        console.log(value.details);
        for (const detail of value.details) {
            const detailExists = await Detail.findByPk(detail.request_detail_id, { transaction });

            const supply = await Supply.findByPk(detailExists.supply_id, { transaction });
            const unitPrice = supply.unit_price;
            const subtotal = detail.authorized_quantity * unitPrice;
            total = total + subtotal;
            await detailExists.update({
                authorized_quantity: detail.authorized_quantity,
                unit_price: unitPrice || 0,
                subtotal: subtotal,
            }, { transaction });
        }
        await requestExists.update({
            total: total,
            status: "Autorizada"
        }, { transaction });
        await HandleRequest(req.user, requestExists.request_id, transaction);
        const finalRequest = await Request.findByPk(requestExists.request_id, { transaction });
        await transaction.commit();
        logger.info("Solicitud autorizada exitosamente");
        await registerLog(req, 'AUTORIZACIÓN DE SOLICITUD', `AUTORIZACIÓN DE SOLICITUD CON NÓ DE REQUISICIÓN: ${requestExists.requisition_no}`);
        return res.status(201).json(response.successResponse(requestExists, "Solicitud autorizada exitosamente"));

    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al autorizar cantidades", error);
        return res.status(500).json(response.errorResponse("Error al autorizar cantidades"));
    }

};

const reviewRequest = async (req, res) => {
    const response = new ApiResponse();
    const { request_id } = req.params;
    const transaction = await sequelize.transaction();
    try {
        const requestExists = await Request.findOne({
            where: {
                request_id: request_id,
                status: {
                    [Op.in]: ["Enviada"]
                }
            },
            transaction
        });
        if (!requestExists) {
            logger.warn('No existe la solicitud');
            return res.status(404).json(response.errorResponse("No existe la solicitud"));
        }
        await requestExists.update({
            status: "Revisada",
        }, { transaction });

        const finalRequest = await Request.findByPk(requestExists.request_id, { transaction });
        await transaction.commit();
        return res.status(200).json(response.successResponse(finalRequest, "Solicitud revisada exitosamente"));

    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al revisar la solicitud", error);
        return res.status(404).json(response.errorResponse("Error al revisar la solicitud"));
    }

};

const readyRequest = async (req, res) => {
    const response = new ApiResponse();
    const { request_id } = req.params;
    const transaction = await sequelize.transaction();
    try {
        const requestExists = await Request.findOne({
            where: {
                request_id: request_id,
                status: {
                    [Op.in]: ["Autorizada"]
                }
            },
            transaction
        });
        if (!requestExists) {
            logger.warn('No existe la solicitud');
            return res.status(404).json(response.errorResponse("No existe la solicitud"));
        }
        await requestExists.update({
            status: "Lista para recoger",
        }, { transaction });

        const finalRequest = await Request.findByPk(requestExists.request_id, {
        transaction,
        include: [
            {
            model: Branch,
            as: 'branch_sender',
            attributes: ['branch_id', 'branch_name', 'branch_type_id']
            },
            {
            model: Branch,
            as: 'branch_receiver',
            attributes: ['branch_id', 'branch_name', 'branch_type_id']
            },
            {
            model: Detail,
            as: 'request_details',
            include: [
                {
                model: Supply,
                as: 'supply',
                attributes: ['supply_id', 'supply_name']
                }
            ]
            }
        ]
        });
        await transaction.commit();
        logger.info("Solicitud lista para recoger", finalRequest);
        await registerLog(req, 'SOLICITUD LISTA PARA ENTREGAR', `SOLICITUD LISTA PARA ENTREGAR CON NÓ DE REQUISICIÓN: ${requestExists.requisition_no}`);
        return res.status(200).json(response.successResponse(finalRequest, "Solicitud lista para recoger"));

    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al cambiar de estado", error);
        return res.status(404).json(response.errorResponse("Error al cambiar de estado"));
    }

};
const completeRequest = async (req, res) => {
    const response = new ApiResponse();
    const { request_id } = req.params;
    const { delivery_date } = req.body;
    const transaction = await sequelize.transaction();
    try {
        const requestExists = await Request.findOne({
            where: {
                request_id: request_id,
                status: {
                    [Op.notIn]: ["Cancelada", "Completada"]
                }
            },
            transaction
        });
        if (!requestExists) {
            logger.warn('No existe la solicitud');
            return res.status(404).json(response.errorResponse("No existe la solicitud"));
        }
        const requestDetails = await Detail.findAll({
            where: {
                request_id: requestExists.request_id,
            },
            transaction
        });
        for (const detail of requestDetails) {
            const movementByDetail = await Movement.findOne({
                where: { request_detail_id: detail.request_detail_id },
                transaction
            });
            if (!movementByDetail) continue; 
            await movementByDetail.update({
                movement_date: toDateOnly(delivery_date)
            }, { transaction });
        }

        await requestExists.update({
            status: "Completada",
            delivery_date: toDateOnly(delivery_date)
        }, { transaction });

        const finalRequest = await Request.findByPk(requestExists.request_id, {
        transaction,
        include: [
            {
            model: Branch,
            as: 'branch_sender',
            attributes: ['branch_id', 'branch_name', 'branch_type_id']
            },
            {
            model: Branch,
            as: 'branch_receiver',
            attributes: ['branch_id', 'branch_name', 'branch_type_id']
            },
            {
            model: Detail,
            as: 'request_details',
            include: [
                {
                model: Supply,
                as: 'supply',
                attributes: ['supply_id', 'supply_name']
                }
            ]
            }
        ]
        });
        await transaction.commit();
        await registerLog(req, 'COMPLETACIÓN DE SOLICITUD', `COMPLETACIÓN DE SOLICITUD CON NÓ DE REQUISICIÓN: ${requestExists.requisition_no}`);
        return res.status(200).json(response.successResponse(finalRequest, "Solicitud completada exitosamente"));

    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al completar la solicitud", error);
        return res.status(404).json(response.errorResponse("Error al completar la solicitud"));
    }

};

const canceledRequest = async (req, res) => {
    const response = new ApiResponse();
    const { request_id } = req.params;
    const transaction = await sequelize.transaction();
    try {
        const requestExists = await Request.findOne({
            where: {
                request_id: request_id,
                status: {
                    [Op.notIn]: ["Completada"]
                }
            },
            transaction
        });
        if (!requestExists) {
            logger.warn('No existe la solicitud');
            return res.status(404).json(response.errorResponse("No existe la solicitud"));
        }
        const details = await Detail.findAll({
            where: {
                request_id: requestExists.request_id
            },transaction
        });
        
            if(requestExists.status != "Enviada")
            {
                for (const detail of details) {
                const movementExists = await Movement.findOne({
                    where: {
                        request_detail_id: detail.request_detail_id
                    },
                    transaction
                });
                if (!movementExists) {
                    logger.warn("El movimiento no existe");
                    if (!transaction.finished) await transaction.rollback();
                    return res.status(404).json(response.errorResponse("El movimiento no existe"));
                }
                await deactivateMovement(movementExists.movement_id, transaction);
                if(detail.authorized_quantity != 0)
                {
                    await increaseBatch(movementExists.batch_id, movementExists.quantity, transaction);
                    await increaseStock(movementExists.supply_id, requestExists.branch_sender_id, movementExists.quantity, transaction);
                }
                
            }   
        }

        await requestExists.update({
            status: "Cancelada"
        }, { transaction });
        logger.info("Solicitud cancelada exitosamente");
        await transaction.commit();
        await registerLog(req, 'CANCELACIÓN DE SOLICITUD', `CANCELACIÓN DE SOLICITUD CON NÓ DE REQUISICIÓN: ${requestExists.requisition_no}`);
        return res.status(200).json(response.successResponse(null, "Solicitud cancelada exitosamente"));
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al cancelar la solicitud", error);
        return res.status(500).json(response.errorResponse("Error al cancelar la solicitud"));
    }
};

const getReportRequisicion = async (req, res) => {
    const response = new ApiResponse();
    const { request_id } = req.params;

    try {
        const requestData = await Request.findOne({
            where: { request_id },
            include: [
                {
                    model: Branch,
                    as: 'branch_sender',
                    attributes: ['branch_id', 'branch_name', 'branch_type_id'],
                    include: [
                        {
                            model: BranchType,
                            as: 'branch_type',
                            attributes: ['branch_type']
                        }
                    ]
                },
                {
                    model: Branch,
                    as: 'branch_receiver',
                    attributes: ['branch_id', 'branch_name', 'branch_type_id'],
                    include: [
                        {
                            model: BranchType,
                            as: 'branch_type',
                            attributes: ['branch_type']
                        }
                    ]
                },
                {
                    model: Detail,
                    as: 'request_details',
                    include: [
                        {
                            model: Supply,
                            as: 'supply',
                            attributes: ['supply_id', 'supply_name']
                        }
                    ]
                }
            ]
        });

        if (!requestData) {
            logger.warn('No existe la solicitud');
            return res.status(404).json(response.errorResponse("No existe la solicitud"));
        }

        logger.info("Reporte de requisición obtenido exitosamente");
        return res.status(200).json(response.successResponse(requestData, "Reporte obtenido exitosamente"));

    } catch (error) {
        logger.error("Error al obtener el reporte de requisición", error);
        return res.status(500).json(response.errorResponse("Error al obtener el reporte de requisición"));
    }
};

module.exports = { createRequestManual, createRequestFromDistrit, authorizeRequest, completeRequest, reviewRequest, readyRequest, canceledRequest, listRequests, getReportRequisicion };