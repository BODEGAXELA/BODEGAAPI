const ApiResponse = require('../utils/ApiResponse')
const logger = require('../utils/logger');
const {models} = require('../db')
const {listMovementTypeSchema, baseMovementTypeSchema} = require('../schemas/movementTypeSchema');
const { log } = require('../config/config');
const { move } = require('../routes/movementRoutes');
const MovementType = models.movement_types

const listMovementType = async(req, res) => {
    const response = new ApiResponse()
    const {error, value} = listMovementTypeSchema.validate(req.query)

    if(error)
    {
        logger.error("Datos de query invalidos")
        res.status(400).json(response.errorResponse("Datos de query invalidos", error))
    }
    let where = {};

    if(value.active == 'true') where.status = 1;
    else if(value.movement_type_id) where.movement_type_id = value.movement_type_id

    try
    {
        const movementTypes = await MovementType.findAll({where});
        logger.info("Tipos de movimienots listados", movementTypes)
        res.status(200).json(response.successResponse(movementTypes, "Tipos de movimiento listados"))
    }
    catch(error)
    {
        logger.error("Hubo un error al listar los tipos de movimiento");
        res.status(500).json(response.errorResponse("Hubo un error al listar los tipos de movimiento"))
    }
}

const createMovementType = async(req, res) => {
    const response = new ApiResponse()
    const {error, value} = baseMovementTypeSchema.validate(req.body)

    if(error)
    {
        logger.error("Datos de query invalidos")
        res.status(400).json(response.errorResponse("Datos de query invalidos", error))
    }

    try
    {
        const createdMovementType = await MovementType.create(value);
        logger.info("Tipo de movimiento creado", createdMovementType)
        return res.status(201).json(response.successResponse(createdMovementType, "Tipo de movimiento creado"))
    }
    catch(error)
    {
        logger.error("Error al crear tipo de movimiento", error)
        return res.status(500).json(response.errorResponse("Hubo un error al crear el tipo de movimiento", error))
    }
}

const updateMovementType = async(req, res) => {
    const response = new ApiResponse()
    const movement_type_id = req.params.movement_type_id
    const {error, value} = baseMovementTypeSchema.validate(req.body)

    if(error)
    {
        logger.error("Datos invalidos", error)
        return res.status(400).json(response.errorResponse("Datos invalidos", error))
    }
    console.log("id", movement_type_id)
    try
    {
        const movementType = await MovementType.findOne({
            where: {
                movement_type_id: movement_type_id,
            }
            
        })

        if(!movementType)
        {
            logger.warn("No se encontro el tipo de movimiento")
            return res.status(404).json(response.errorResponse("No se encontro el tipo de movimiento"))
        }

        await movementType.update(value);

        const updatedMovement = await MovementType.findByPk(movementType.movement_type_id);

        logger.info(updatedMovement, "Tipo de movimiento actualizado correctamente")
        res.status(200).json(response.successResponse(updatedMovement, "Tipo de movimiento actualizado correctamente"))
    }
    catch(error)
    {
        logger.error("Hubo un error al actualizar el tipo de movimiento", error)
        res.status(500).json(response.errorResponse("Hubo un error al actualizar el tipo de movimiento", error))
    }
}

module.exports = {createMovementType, listMovementType, updateMovementType}