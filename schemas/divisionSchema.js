const Joi = require('joi');

const baseDivisionSchema = Joi.object({
    division_name: Joi.string().max(150).required(),
    division_description: Joi.string()
})

const createDivisionSchema = baseDivisionSchema;

const paramsDivisionSchema = Joi.object({
    division_id: Joi.number().integer().required()
})

const updateDivisionSchema = {
    params: paramsDivisionSchema,
    body: baseDivisionSchema
}

const listDivisionSchema = Joi.object({
    activos: Joi.string().valid('true'),
    division_id: Joi.number().integer()
});

module.exports = {
    baseDivisionSchema,
    createDivisionSchema,
    paramsDivisionSchema,
    updateDivisionSchema,
    listDivisionSchema
}