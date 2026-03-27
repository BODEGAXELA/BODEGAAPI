'use strict'
const { models } = require('../db')
const Division = models.divisions

const ApiResponse = require('../utils/ApiResponse');
const { createDivisionSchema, updateDivisionSchema, listDivisionSchema} = require('../schemas/divisionSchema');
const logger = require('../utils/logger');

const listDivisions = async (req, res) => {
    const response = new ApiResponse();
    const { error, value} = listDivisionSchema.validate(req.query);
    
    if(error)
    {
        return res.status(400).json(response.errorResponse("Parametros de consulta invalidos", error));
    }
    let where = {}

    if(value.activos == 'true') where.status =1;
    else if(value.division_id) where.division_id = value.division_id;

    try 
    {
        const divisions = await Division.findAll({where});
        logger.info("Divisiones listadas", divisions);
        res.status(200).json(response.successResponse(divisions, "Divisiones listadas"))
        
    }catch(error)
    {
        logger.error("Hubo un error al listar las divisiones", error);
        return res.status(500).json(response.errorResponse("Hubo un error al listar las divisiones", error));
    }
};

const createDivision = async (req, res) => {
    const response = new ApiResponse();
    const { error, value } = createDivisionSchema.validate(req.body);

    if(error)
    {
        return res.status(400).json(response.errorResponse("Datos invalidos", error))
    }

    try
    {
        const createdDivision = await Division.create(value);
        logger.info("Se creo la division", createdDivision);
        return res.status(201).json(response.successResponse(createdDivision, "Se creo la division exitosamente"));
    }
    catch (error)
    {
        logger.error("Hubo un error al crear la division", error);
        return res.status(200).json(response.errorResponse("Hubo un error al crear la division", error));
    }
};

const updateDivision = async (req, res) => {
    const response = new ApiResponse();
    const { error: paramsError, value:params } = updateDivisionSchema.params.validate(req.params);
    if(paramsError){
        res.status(400).json(response.errorResponse("Error en los parametros de la consulta", paramsError))
    }

    const {error: bodyError, value: body} = updateDivisionSchema.body.validate(req.body);
    if(bodyError){
        return res.status(400).json(response.errorResponse("Datos invalidos", bodyError))
    }

    try
    {
        const updateDivision = await Division.findByPk(params.division_id);
        if(!updateDivision)
        {
            return res.status(404).json(response.errorResponse("No existe la divison"));
        }
        const updatedDivision = await updateDivision.update(body);
        logger.info("Se actualizo correctamente la division", updatedDivision);
        res.status(200).json(response.successResponse(updatedDivision, "Se actualizo correctamente la division"));
    }
    catch(error)
    {
        logger.error("Hubo un error al actualizar", error)
        res.status(500).json(response.errorResponse("Hubo un error al actualizar", error))

    }
};

const deactivateDivision = async (req, res) => {
    const response = new ApiResponse();
    const division_id = req.params.division_id;
    try
    {
        const deleteDivison = await Division.findOne({
            where: {
                division_id,
                status: 1
            }
        })

        if(!deleteDivison)
        {
            logger.warn("No existe la division")
            return res.status(404).json(response.errorResponse("No existe la division"))
        }

        await deleteDivison.update({
            status: 0
        })

        logger.info("Division desactivada correctamente")
        res.status(200).json(response.successResponse(null, "Se desactivo la division"));
    }
    catch(error)
    {
        logger.error("Hubo un error al desactivar", error)
        res.status(500).json(response.errorResponse("Hubo un error al desactivar la sede", error))

    }
};

const activateDivision = async (req, res) => {
    const response = new ApiResponse();
    const division_id = req.params.division_id;
    try
    {
        const activeDivison = await Division.findOne({
            where: {
                division_id,
                status: 0
            }
        })

        if(!activeDivison)
        {
            logger.warn("No existe la division o ya se encuentra activa")
            return res.status(404).json(response.errorResponse("No existe la division o ya se encuentra activa"))
        }

        await activeDivison.update({
            status: 1
        })

        logger.info("Division activada correctamente")
        res.status(200).json(response.successResponse(null, "Se activo la division"));
    }
    catch(error)
    {
        logger.error("Hubo un error al activar", error)
        res.status(500).json(response.errorResponse("Hubo un error al activar la division", error))

    }
}
module.exports = {
    listDivisions,
    createDivision,
    updateDivision,
    deactivateDivision,
    activateDivision
}

