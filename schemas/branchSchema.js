const Joi = require('joi');

const baseBrachSchema = Joi.object({
    branch_name: Joi.string().max(150).required(),
    representative_name: Joi.string().max(150).required(),
    representative_phone: Joi.string().pattern(/^[\d+\s]+$/).max(150).required(),
    municipality_id: Joi.number().integer().required(),
    meses_abastecimiento_minimo: Joi.number().integer(),
    meses_abastecimiento_maximo: Joi.number().integer()
})

const createDistrictSchema = baseBrachSchema;

const createBranchSchema = baseBrachSchema.keys({
    branch_type_id: Joi.number().integer().invalid(1, 2).required()
    .messages({
        "any.invalid":"No se puede crear sede con id 1 y 2 porque estos corresponden a distritos y bodega central"
    })
})

const paramsBranchSchema = Joi.object({
    branch_id: Joi.number().integer().required()
});

const updateBrancSchema = {
    params: paramsBranchSchema,
    body: baseBrachSchema.keys({
        branch_type_id: Joi.number().integer().invalid(1, 2).required()
        .messages({
            "any.invalid":"No se puede cambiar a sede con id 1 y 2 porque estos corresponden a distritos y bodega central"
        })
    })
}

const updateDistrictSchema = {
    params: paramsBranchSchema,
    body: baseBrachSchema
}

const listBranchQuerySchema = Joi.object({
  activos: Joi.boolean().truthy('true').falsy('false'), 
  branch_id: Joi.number().integer(),
  branch_type_id: Joi.alternatives().try(
    Joi.number().integer(),
    Joi.array().items(Joi.number().integer())
  ),
  municipality_id: Joi.alternatives().try(
    Joi.number().integer(),
    Joi.array().items(Joi.number().integer())
  ),
  districts: Joi.boolean().truthy('true').falsy('false')
});

module.exports = { createBranchSchema, updateBrancSchema, createDistrictSchema, listBranchQuerySchema, updateDistrictSchema, baseBrachSchema, paramsBranchSchema }