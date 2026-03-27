const Joi = require('joi');

const suppliesBaseSchema = Joi.object({
    supply_code: Joi.string().max(100).required(),
    supply_name: Joi.string().max(250).required(),
    supply_description: Joi.string(),
    division_id: Joi.number().integer().required()
});

const suppliesParamsSchema = Joi.object({
    supply_id: Joi.number().integer().required()
});

const suppliesCreateSchema = suppliesBaseSchema;

const suppliesUpdateSchema = {
    params: suppliesParamsSchema,
    body: suppliesBaseSchema
}

const listSuppliesSchema = Joi.object({
    activos: Joi.string().valid('true'),
    supply_id: Joi.number().integer()
});

module.exports = {
    suppliesCreateSchema,
    suppliesUpdateSchema,
    listSuppliesSchema,
    suppliesBaseSchema,
    suppliesParamsSchema
};