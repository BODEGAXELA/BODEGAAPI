'use strict';
const { models } = require('../db')
const Supply = models.supplies;

const ApiResponse = require('../utils/ApiResponse');
const { suppliesCreateSchema, suppliesUpdateSchema, listSuppliesSchema } = require('../schemas/suppliesSchemas');
const logger = require('../utils/logger');
const { error } = require('winston');
const { log } = require('../config/config');

const listSupplies = async (req, res) => {
    const response = new ApiResponse();

    const { error, value } = listSuppliesSchema.validate(req.query);
    if(error) {
        return res.status(400).json(response.errorResponse("Datos de query invalidos", error.details))
    }
    
    let where = {};

    if(value.activos == 'true') where.status = 1;
    else if(value.supply_id) where.supply_id = value.supply_id;

    try {
        const supplies = await Supply.findAll({where,
            include: [
                {
                    model: models.divisions,
                    as: 'division',
                    attributes: ['division_name']
                }
            ]
        });
        logger.info("Insumos obtenidos exitosamente", supplies);
        return res.status(200).json(response.successResponse(supplies, "Insumos obtenidos exitosamente"))
    }
    catch(error){
        logger.error("Error al obtener los insumos", error);
        return res.status(500).json(response.errorResponse("Error al obtener los insumos", error));
    }

};

const createSupply = async (req, res) => {
    const response = new ApiResponse();

    const {error, value} = suppliesCreateSchema.validate(req.body);

    if(error) 
    {
        return res.status(400).json(response.errorResponse("Datos invalidos", error.details));
    }

    try
    {
        const codeExists = await Supply.findOne({
            where:{
                supply_code: value.supply_code
            }
        });   
        if(codeExists){
            logger.warn(`El insumo con código: ${codeExists.supply_code} ya existe`);
            return res.status(400).json(response.errorResponse(`El insumo con código: ${codeExists.supply_code} ya existe`));
        }
        const createdSupply = await Supply.create(value);
        const supply = await Supply.findByPk(createdSupply.supply_id, {
            include: [
                {
                    model: models.divisions,
                    as: 'division',
                    attributes: ['division_name']
                }
            ]
        });
        logger.info("Insumo creado exitosamente ", supply);
        return res.status(201).json(response.successResponse(supply, "Insumo creado exitosamente"));
    }
    catch(error) {
        logger.error("Error al crear el insumo", error);
        return res.status(500).json(response.errorResponse("Hubo un error al crear el insumo", error));
    }
};

const updateSupply = async (req, res) => {
    
    const response = new ApiResponse();
    const { error: paramsError, value: params } = suppliesUpdateSchema.params.validate(req.params);
    if(paramsError) {
        return res.status(400).json(response.errorResponse("Parametros invalidos", paramsError.details));
    }
    const {error: bodyError, value: body} = suppliesUpdateSchema.body.validate(req.body);
    if(bodyError){
        return res.status(400).json(response.errorResponse("Datos invalidos", bodyError.details))
    }
    try 
    {
        const updateSupply = await Supply.findByPk(params.supply_id);
        if(!updateSupply) {
            logger.warn("El insumo no existe");
            return res.status(404).json(response.errorResponse("El insumo no existe"));
        }
        const updatedSupply = await updateSupply.update(body);
        const supply = await Supply.findByPk(updatedSupply.supply_id, {
            include: [
                {
                    model: models.divisions,
                    as: 'division',
                    attributes: ['division_name']
                }
            ]
        });
        logger.info("Insumo actualizado exitosamente", supply);
        return res.status(200).json(response.successResponse(supply, "Insumo actualizado exitosamente"))
    }
    catch(error)
    {
        logger.error("Error al actualizar el insumo", error);
        return res.status(500).json(response.errorResponse("Error al actualizar el insumo"));  
    }
};

const deactivateSupply = async (req, res) => {
    const response = new ApiResponse();

    try {
        const {supply_id} = req.params;
        const deactivateSupply = await Supply.findOne({
            where: {
                supply_id, 
                status:1
            }
        });
        if(!deactivateSupply) {
            logger.warn("El insumo no existe");
            return res.status(404).json(response.errorResponse("El insumo no existe"))
        }

        await deactivateSupply.update({
            status: 0
        })

        logger.info("Insumo desactivado exitosamente");
        return res.status(200).json(response.successResponse("Insumo desactivado exitosamente"))
    }
    catch(error){
        logger.error("Error al desactivar el insumo", error);
        return res.status(500).json(response.errorResponse("Error al desactivar el insumo"));
    }
};

const activateSupply = async (req, res) => {
    const response = new ApiResponse();

    try {
        const {supply_id} = req.params;
        const activeSupply = await Supply.findOne({
            where: {
                supply_id, 
                status:0
            }
        });
        if(!activeSupply) {
            logger.warn("El insumo no existe o ya se encuentra activo");
            return res.status(404).json(response.errorResponse("El insumo no existe o ya se encuentra activo"))
        }

        await activeSupply.update({
            status: 1
        })

        logger.info("Insumo activado exitosamente");
        return res.status(200).json(response.successResponse("Insumo activado exitosamente"))
    }
    catch(error){
        logger.error("Error al activar el insumo", error);
        return res.status(500).json(response.errorResponse("Error al activar el insumo"));
    }
}
module.exports = {createSupply, updateSupply, listSupplies, deactivateSupply, activateSupply}