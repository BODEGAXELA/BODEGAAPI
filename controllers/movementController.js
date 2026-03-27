'use strict'
const {models, sequelize} = require('../db');
const Movement = models.movements;
const Stock = models.stocks;
const MovementType = models.movement_types
const Supply = models.supplies
const Branch = models.branches
const Batch = models.batches
const Request = models.requests
const RequestDetail = models.request_details
const Entry = models.entries
const EntryDetail = models.entry_details
const {createMovementSchema, entryMovementSchema,listMovementSchema, listInventorySchema} = require('../schemas/movementSchemas');
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../utils/logger')
const {getBranchFilter, getBranchForCreate} = require('../utils/branchFilter')
const {handleEntryMovement, handleExitMovement, deactivateManualMovement } = require('../services/movementService');
const { Op } = require('sequelize');
const dayjs = require('dayjs')
const { registerLog } = require('../services/logService');

const listMovements = async (req, res) => {
    const response = new ApiResponse();

    const { error, value } = listMovementSchema.validate(req.query);
    if (error) 
        return res.status(400).json(response.errorResponse("Datos de query invalidos", error));

    try {
        const {
            active, movement_id, reference_document, requisition_no, supply_id, branch_id, start_date, end_date, movement_direction, movement_type_id, division_id } = value;

        let where = {};
        let entryIds = null;
        let requestIds = null;

        if (reference_document) {
            const entries = await Entry.findAll({ where: { reference_document } });
            entryIds = entries.map(e => e.entry_id);
        }

        if (requisition_no) {
            const requests = await Request.findAll({ where: { requisition_no } });
            requestIds = requests.map(r => r.request_id);
        }

        if (active !== undefined) where.status = active;
        if (movement_id) where.movement_id = movement_id;
        if (movement_direction) where.movement_direction = movement_direction;
        if (movement_type_id) where.movement_type_id = movement_type_id;

        if (value.start_date && value.end_date) {
            where.movement_date = {
                [Op.between]: [value.start_date, value.end_date]
            };
        } else if (value.start_date) {
            where.movement_date = { [Op.gte]: value.start_date };
        } else if (value.end_date) {
            where.movement_date = { [Op.lte]: value.end_date };
        }
        console.log(where)
        const branch_id_filter = getBranchFilter(req.user, branch_id);
        if (supply_id) where.supply_id = Array.isArray(supply_id) ? supply_id : [supply_id];
        if (branch_id_filter) where.branch_id = Array.isArray(branch_id_filter) ? branch_id_filter : [branch_id_filter];

        const include = [
            {
                model: Supply,
                as: 'supply',
                attributes: ['supply_id', 'supply_name', 'supply_code', 'division_id'],
                where: division_id ? { division_id } : undefined
            },
            {
                model: Branch,
                as: 'branch',
                attributes: ['branch_id', 'branch_name', 'branch_type_id']
            },
            {
                model: MovementType,
                as: 'movement_type',
                attributes: ['movement_type_id', 'movement_type']
            },
            {
                model: Batch,
                as: 'batch',
                attributes: ['batch_id', 'batch_code', 'expiration_date']
            }
        ];


        if (entryIds && entryIds.length === 0) {
            return res.status(200).json(response.successResponse([], "Movimientos obtenidos correctamente"));
        }

        if (entryIds) {
            include.push({
                model: EntryDetail,
                as: 'entry_detail',
                attributes: ['entry_detail_id'],
                where: { entry_id: entryIds },
                required: true
            });
        }

        if (requestIds && requestIds.length === 0) {
            return res.status(200).json(response.successResponse([], "Movimientos obtenidos correctamente"));
        }

        if (requestIds) {
            include.push({
                model: RequestDetail,
                as: 'request_detail',
                attributes: ['request_detail_id'],
                where: { request_id: requestIds },
                required: true
            });
        }

        const movements = await Movement.findAll({
            where,
            include,
            order: [['movement_date', 'DESC']]
        });

        return res.status(200).json(response.successResponse(movements, "Movimientos obtenidos correctamente"));
    } catch (error) {
        console.error("Error al listar movimientos:", error);
        return res.status(500).json(response.errorResponse("Error interno al obtener movimientos", error));
    }
};

const listInventorySummary = async(req,res) => {
    const response = new ApiResponse();
    const { error, value } = listInventorySchema.validate(req.query);
    if (error) {
        logger.warn("Datos de query invalidos");
        return res.status(400).json(response.errorResponse("Datos de query invalidos"));
    }
    try{
        const branch_id = await getBranchFilter(req.user, value.branch_id);
        let where = {};
        if (branch_id) {
            where.branch_id = branch_id;
        }

        let result = {};

        
        let dateCondition;
        if (value.start_date && value.end_date) {
            dateCondition = { [Op.between]: [value.start_date, value.end_date] };
        } else if (value.start_date) {
            dateCondition = { [Op.gte]: value.start_date };
        } else if (value.end_date) {
            dateCondition = { [Op.lte]: value.end_date };
        } else {
            dateCondition = { [Op.ne]: null };
        }

        if(value.supply_id){
            where.supply_id = value.supply_id;
        }

        if (value.entries === 'true') {
            const totalEntriesRaw = await Movement.sum('quantity', {
                where: { ...where, movement_direction: 'Entrada', movement_date: dateCondition, status: true }
            });
            result.totalEntries = Number(totalEntriesRaw) || 0;
        }

        if (value.sales === 'true') {
            const totalSalesRaw = await Movement.sum('quantity', {
                where: { ...where, movement_direction: 'Salida', movement_date: dateCondition, status: true }
            });
            result.totalSales = Number(totalSalesRaw) || 0;
        }

        if (value.balances === 'true') {
            const totalEntriesRaw = await Movement.sum('quantity', {
                where: { ...where, movement_direction: 'Entrada', movement_date: dateCondition, status: true }
            });

            const totalSalesRaw = await Movement.sum('quantity', {
                where: { ...where, movement_direction: 'Salida', movement_date: dateCondition, status: true }
            });
            const totalEntries = Number(totalEntriesRaw) || 0;
            const totalSales = Number(totalSalesRaw) || 0;
            result.balance = totalEntries - totalSales;
        }
        logger.info("Resumen de inventario calculado exitosamente", result);
        return res.status(200).json(response.successResponse(result, "Resumen de inventario calculado exitosamente"));

    }catch(error){
        logger.error("Error al calcular el total", error);
        return res.status(500).json(response.errorResponse("Error al calcular el total", error));;
    }
};

const createMovement = async (req, res) => {
    const user = req.user;
    const response = new ApiResponse();
    const { movement_direction } = req.body;
    let value;

    if (movement_direction === 'Entrada') {
        const { error, value: validated } = entryMovementSchema.validate(req.body);
        if (error) 
            return res.status(400).json(response.errorResponse("Datos inválidos para entrada", error));
        value = validated;
        console.log("Movimiento de entrada con datos", value);
    } 
    else if (movement_direction === 'Salida') {
        const { error, value: validated } = createMovementSchema.validate(req.body);
        if (error)
            return res.status(400).json(response.errorResponse("Datos inválidos para salida", error));
        value = validated;
    } 
    else {
        return res.status(400).json(response.errorResponse("Dirección de movimiento no válida"));
    }

    const transaction = await sequelize.transaction();
    try {
        let branch_id;
        if(value.branch_id)
        {
            branch_id = await getBranchForCreate(user, value.branch_id);
        }
        else
        {
            branch_id = user.branch_id
        }
        let createdMovement;

        console.log("Movimiento en sede", branch_id)
        let typeMovement = '';

        if (movement_direction === 'Entrada') {
            console.log("Se va a verificar la entrada")
            createdMovement = await handleEntryMovement(value, branch_id, transaction);
            console.log("Se creo el movimiento desde la funcion", createdMovement)
            typeMovement = 'ENTRADA';
        } 
        else {
            createdMovement = await handleExitMovement(req.user,value, branch_id, transaction);
            typeMovement = 'SALIDA';
        }

        await registerLog(req, 'CREACIÓN DE MOVIMIENTO MANUAL', `CREACIÓN DE MOVIMIENTO TIPO: ${typeMovement} CON ID: ${createdMovement.movement_id}`);
        await transaction.commit();
        return res.status(201).json(response.successResponse(createdMovement, "Movimiento creado correctamente"));
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al crear el movimiento", error)
        return res.status(500).json(response.errorResponse("Error al crear el movimiento", error));
    }
};

const cancelManualEntry = async (req,res)=> {
    const response = new ApiResponse();
    const transaction = await sequelize.transaction();
    try{
        const {movement_id} = req.params;
        await deactivateManualMovement(movement_id, transaction);
        await transaction.commit();
        await registerLog(req, 'CANCELACIÓN DE MOVIMIENTO MANUAL', `CANCELACIÓN DE MOVIMIENTO CON ID: ${movement_id}`);
        return res.status(200).json(response.successResponse(null, "Movimiento de entrada cancelado manualmente"))
    }catch(error){
        if (!transaction.finished) await transaction.rollback();
        logger.error("Error al cancelar el movimiento de entrada manual", error);
        return res.status(500).json(response.errorResponse("Error al cancelar el movimiento de entrada manual"));
    }
};

module.exports = {createMovement, listMovements, cancelManualEntry, listInventorySummary}