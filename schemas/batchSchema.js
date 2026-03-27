const Joi = require('joi')

const baseBatchSchema = Joi.object({
    batch_code: Joi.string().max(150).required(),
    quantity: Joi.number().integer().required().min(0),
    expiration_date: Joi.string()
        .optional(),
    stock_id: Joi.number().integer().required(),
    entry_id: Joi.number().integer()
})

const createBatchSchema = baseBatchSchema;

const listBatchSchema = Joi.object({
    active: Joi.boolean().truthy('true').falsy('false'),
    batch_id: Joi.number().integer(),
    batch_code: Joi.string(),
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
    expiration_start_date: Joi.string()
        .optional(),
    expiration_end_date: Joi.string()
        .optional(),
    entry_id: Joi.number().integer()
})

module.exports = {createBatchSchema, listBatchSchema}