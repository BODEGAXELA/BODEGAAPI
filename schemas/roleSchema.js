const Joi = require('joi');

const createRoleSchema = Joi.object({
  role_name: Joi.string().min(5).max(100).required(),
});

const listRolesQuerySchema = Joi.object({
  activos: Joi.string().valid('true'), 
  role_id: Joi.number().integer(),
});

const roleIdParamSchema = Joi.number().integer().required();

module.exports = { createRoleSchema, listRolesQuerySchema, roleIdParamSchema };