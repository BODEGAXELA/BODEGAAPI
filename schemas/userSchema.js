const Joi = require('joi');

const createUserSchema = Joi.object({
  names: Joi.string().max(150).required(),
  last_names: Joi.string().max(150).required(),
  phone: Joi.string().max(30).required(),
  email: Joi.string().max(250).required(),
  username: Joi.string().min(7).max(150).required(),
  role_id: Joi.number().integer().required(),
  branch_id: Joi.number().integer().optional()
});

const updateUserSchema = Joi.object({
  names: Joi.string().max(150),
  last_names: Joi.string().max(150),
  phone: Joi.string().max(30),
  email: Joi.string().max(250),
  role_id: Joi.number().integer(),
  branch_id: Joi.number().integer()
});

const activosQuerySchema = Joi.string().valid('true');
const userIdQuerySchema = Joi.number().integer();
const branchIdQuerySchema = Joi.number().integer();
const roleIdQuerySchema = Joi.number().integer();

const changeOwnPasswordSchema = Joi.object({
  newPassword: Joi.string().min(7).max(150).required()
});

const usernameParamSchema = Joi.string().max(150).required();
const userIdParamSchema = Joi.number().integer().required();


module.exports = {
  createUserSchema,
  updateUserSchema,
   changeOwnPasswordSchema,
  activosQuerySchema,
  userIdQuerySchema,
  usernameParamSchema,
  userIdParamSchema,
  branchIdQuerySchema,
  roleIdQuerySchema
};