const Joi = require('joi')

const detailBaseSchema = Joi.object({
    unit_quantity: Joi.number().integer().required().min(1),
    expiration_date: Joi.string()
        .optional(),
    supply_id: Joi.number().integer().required(),
    batch_code: Joi.string().max(150).required()
})

const detailCentralSchema= Joi.object({
    unit_quantity: Joi.number().integer().required().min(1),
    entry_price: Joi.number().precision(2).required(),
    expiration_date: Joi.string()
        .optional(),
    supply_id: Joi.number().integer().required(),
    batch_code: Joi.string().max(150).required()
})

const entryBaseSchema = Joi.object({
    entry_date: Joi.string()
        .required(),
    reference_document: Joi.string().required(),
    branch_id: Joi.number().integer(),
})

const entryCentralSchema = entryBaseSchema.keys({
    details: Joi.array().items(detailCentralSchema)
})

const entryDistrictSchema = entryBaseSchema.keys({
    details: Joi.array().items(detailBaseSchema)
})
const listEntriesSchema = Joi.object({
    active: Joi.boolean().truthy('true').falsy('false'),
    entry_id: Joi.number().integer(),
    supply_id: Joi.alternatives().try(
        Joi.number().integer(),
        Joi.array().items(Joi.number().integer())
    ),
    branch_id: Joi.alternatives().try(
        Joi.number().integer(),
        Joi.array().items(Joi.number().integer)
    ),
    start_date: Joi.string()
        .optional(),
    end_date: Joi.string()
        .optional(),
})

module.exports = {entryBaseSchema, listEntriesSchema, entryCentralSchema, entryDistrictSchema}