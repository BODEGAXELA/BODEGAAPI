const Joi = require('joi');

const userQuerySchema = Joi.object({
 user_id: Joi.number()
  .integer()
  .positive()
  .optional()
}).unknown(true);

const branchQuerySchema = Joi.object({
  branch_id: Joi.number()
  .integer()
  .positive()
  .optional()
}).unknown(true);


module.exports = { userQuerySchema, branchQuerySchema };