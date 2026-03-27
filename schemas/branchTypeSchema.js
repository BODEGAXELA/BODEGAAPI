const Joi = require('joi');

const baseBranchTypeSchema = Joi.object({
    branch_type: Joi.string().max(100).required()
});

const paramsBranchTypeSchema = Joi.object({
    branch_type_id: Joi.number().integer().required()
});

const updateBranchTypeSchema = {
    params: paramsBranchTypeSchema,
    body: baseBranchTypeSchema
}

const listBranchTypeSchema = Joi.object({
    active: Joi.boolean().truthy('true').falsy('false'),
    branch_type_id: Joi.number().integer()
});

module.exports = { baseBranchTypeSchema, paramsBranchTypeSchema, updateBranchTypeSchema, listBranchTypeSchema}