const Joi = require('joi');

const loginSchema = Joi.object({
  username: Joi.string().max(150).required(),
  password: Joi.string().min(6).required(),
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required(),
});


module.exports = { loginSchema, refreshSchema };