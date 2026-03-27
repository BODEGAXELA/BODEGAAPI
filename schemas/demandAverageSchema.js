const Joi = require('joi')

const baseAverageSchema = Joi.object({
    supply_id: Joi.number().integer().required(),
    branch_id: Joi.number().integer(),
    average: Joi.number().min(0).precision(2).required()
})

const createAverageSchema = baseAverageSchema;

const paramsAverageSchema = Joi.object({
    average_id: Joi.number().integer().required()
});

const updateAverageSchema = {
    params: paramsAverageSchema,
    body: baseAverageSchema
}

const listAverageSchema = Joi.object({
    active: Joi.boolean().truthy('true').falsy('false'),
    average_id: Joi.number().integer(),
    supply_id: Joi.alternatives().try(
        Joi.number().integer(),
        Joi.array().items(Joi.number().integer())
    ),
    branch_id: Joi.alternatives().try(
        Joi.number().integer(),
        Joi.array().items(Joi.number().integer)
    )
})
module.exports = { listAverageSchema, baseAverageSchema, createAverageSchema, updateAverageSchema, paramsAverageSchema };