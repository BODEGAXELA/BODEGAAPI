const Joi = require('joi')

const listMovementSchema = Joi.object({
    active: Joi.boolean().truthy('true').falsy('false'),
    movement_id: Joi.number().integer(),
    reference_document: Joi.string().min(1).optional(),
    requisition_no: Joi.string().min(1).optional(),
    request_id: Joi.number().integer().optional(),
    supply_id: Joi.alternatives().try(
            Joi.number().integer(),
            Joi.array().items(Joi.number().integer())
        ),
        branch_id: Joi.alternatives().try(
            Joi.number().integer(),
            Joi.array().items(Joi.number().integer)
        ),
    start_date: Joi.string().optional(),
    end_date: Joi.string().optional(),
    movement_direction: Joi.string().valid("Entrada", "Salida"),
    movement_type_id: Joi.number().integer(),
    division_id: Joi.number().integer() 
})
const movementBaseSchema = Joi.object({
    movement_direction:Joi.string().valid('Entrada','Salida').required(),
    quantity: Joi.number().integer().required(),
    movement_date: Joi.string()
    .optional().allow(null),
    unit_price: Joi.number().precision(2).allow(null).optional(),
    movement_type_id: Joi.number().integer().required(),
    request_detail_id: Joi.number().integer(),
    entry_detail_id: Joi.number().integer(),
    supply_id: Joi.number().integer().required(),
    branch_id: Joi.number().integer(),
    observations: Joi.string(),
    batch_id: Joi.number().allow(null)
})

const listInventorySchema = Joi.object({
    entries: Joi.string().valid('true').optional(),
    sales: Joi.string().valid('true').optional(),
    supply_id: Joi.number().integer().optional(),
    balances: Joi.string().valid('true').optional(),
    start_date: Joi.string().optional(),
    end_date: Joi.string().optional(),
    branch_id: Joi.number().integer().optional()
});


const entryMovementSchema = movementBaseSchema.keys({
    batch_code: Joi.string().required(),
    expiration_date: Joi.string()
    .optional(),
})

// const exitMovementSchema = movementBaseSchema.keys({
//     batch_id: Joi.number().integer()
// })
const createMovementSchema = movementBaseSchema

module.exports = {createMovementSchema, entryMovementSchema, listMovementSchema, listInventorySchema}