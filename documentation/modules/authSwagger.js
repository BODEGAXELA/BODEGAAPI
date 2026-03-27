const j2s = require('joi-to-swagger');
const { loginSchema, refreshSchema } = require('../../schemas/authSchemas');

const { swagger: LoginSchema } = j2s(loginSchema);
const { swagger: RefreshSchema } = j2s(refreshSchema);

module.exports = { LoginSchema, RefreshSchema };