'use strict';
const { models } = require('../db');
const BranchType = models.branch_types
const { filterByRole } = require('../utils/roleFilter'); 
const ApiResponse = require('../utils/ApiResponse');
const { baseBranchTypeSchema, paramsBranchTypeSchema, updateBranchTypeSchema, listBranchTypeSchema} = require('../schemas/branchTypeSchema')
const logger = require('../utils/logger');
const { response } = require('express');


const listBranchTypes = async (req, res) => {
    const response = new ApiResponse();

    const {error, value} = listBranchTypeSchema.validate(req.query);
    let where = {}

    if(error)
    {
        return res.status(400).json(response.errorResponse("Error en la query", error))
    }

    const {active, branch_type_id} = value;

    if(active === true)
    {
        where.status = 1
    }
    if(branch_type_id){
        where.branch_type_id = branch_type_id
    }

    try 
    {
        const roleFilter = filterByRole(req.user, 'branch_type');
        where = {...where, ...roleFilter };
        const branch_types = await BranchType.findAll({where});
        logger.info("Tipos de sedes obtenidas");
        return res.status(200).json(response.successResponse(branch_types, "Tipos de sedes obtenidas"));
    }
    catch(error)
    {
        logger.error("Hubo un error al listar los tipos de sedes", error);
        return res.status(500).json(response.errorResponse("Hubo un error al listar los tipos de sedes", error));
    }
};

const createBranchType = async (req, res) => {
    const response = new ApiResponse();

    const {error, value} = baseBranchTypeSchema.validate(req.body);

    if(error)
    {
        return res.status(400).json(response.errorResponse("Datos invalidos", error));
    }

    try
    {
        const branchType = await BranchType.create(value);
        logger.info("Tipo de sede creada exitosamente", value);
        return res.status(201).json(response.successResponse(branchType, "Tipo de sede creada exitosamente"));
    }
    catch(error)
    {
        logger.error("Error al crear el tipo de sede", error);
        return res.status(500).json(response.errorResponse("Error al crear el tipo de sede", error));
    }
};

const updateBranchType = async (req, res) => {
    const response = new ApiResponse();
    const { error: paramsError, value: params} = updateBranchTypeSchema.params.validate(req.params);

    if(paramsError){
        return res.status(404).json(response.errorResponse("Parametros invalidos"))
    }
    const {error: bodyError, value: body} = updateBranchTypeSchema.body.validate(req.body);
    if(bodyError){
        return res.status(400).json(response.errorResponse("Datos invalidos", bodyError));
    }

    try{
        const updateType = await BranchType.findByPk(params.branch_type_id);
        if(!updateType)
        {
            logger.warn("El tipo de sede no existe")
            return res.status(404).json(response.errorResponse("El tipo de sede no existe"))
        }

        const updatedType = await updateType.update(body);
        logger.info("Tipo de sede actualizada exitosamente", updatedType)
        res.status(200).json(response.successResponse(updatedType, "El tipo de sede fue actualizada exitosamente"));
    }
    catch(error)
    {
        logger.error("Error al actualizar el tipo de sede", error);
        return res.status(500).json(response.errorResponse("Error al actualizar el tipo de sede"));
    }
};

const deactivateBranchType = async (req, res) => {
    const response = new ApiResponse();
    const branch_type_id = req.params.branch_type_id;

    try
    {
        const deleteBranchType = await BranchType.findOne({
            where: {
                branch_type_id,
                status: 1
            }
        });

        if(!deleteBranchType)
        {
            logger.warn("No existe el tipo de sede")
            return res.status(404).json(response.errorResponse("No existe el tipo de sede"))
        }

        await deleteBranchType.update({status: 0});
        logger.info("Tipo de sede desactivada correctamente");
        return res.status(200).json(response.successResponse(null,"Tipo de sede desactivada correctamente"));
    }
    catch(error)
    {
        logger.error("Error al desactivar el tipo de sede", error);
        return res.status(500).json(response.errorResponse("Error al desactivar el tipo de sede"))
    }
}

const activateBranchType = async (req, res) => {
    const response = new ApiResponse();
    const branch_type_id = req.params.branch_type_id;

    try
    {
        const activatedBranchType = await BranchType.findOne({
            where: {
                branch_type_id,
                status: 0
            }
        });

        if(!activatedBranchType)
        {
            logger.warn("No existe el tipo de sede o ya se encuentra activa")
            return res.status(404).json(response.errorResponse("No existe el tipo de sede o ya se encuentra activa"))
        }

        await activatedBranchType.update({status: 0});
        logger.info("Tipo de sede activada correctamente");
        return res.status(200).json(response.successResponse(null,"Tipo de sede activada correctamente"));
    }
    catch(error)
    {
        logger.error("Error al activar el tipo de sede", error);
        return res.status(500).json(response.errorResponse("Error al activar el tipo de sede"))
    }
}


module.exports = {listBranchTypes, createBranchType, updateBranchType, deactivateBranchType, activateBranchType}