const j2s = require('joi-to-swagger');
const { 
  createUserSchema,
  updateUserSchema,
   changeOwnPasswordSchema,
   activosQuerySchema,
   userIdQuerySchema,
  usernameParamSchema,
  userIdParamSchema
} = require('../../schemas/userSchema');

const { swagger: CreateUserSchema } = j2s(createUserSchema);
const { swagger: UpdateUserSchema } = j2s(updateUserSchema);
const { swagger: ChangeOwnPasswordSchema, } = j2s( changeOwnPasswordSchema,);
const { swagger: ActivosQuerySchema } = j2s(activosQuerySchema);
const { swagger: UserIdQuerySchema } = j2s(userIdQuerySchema);
const { swagger: UsernameParamSchema } = j2s(usernameParamSchema);
const { swagger: UserIdParamSchema } = j2s(userIdParamSchema);

module.exports = {
  CreateUserSchema,
  UpdateUserSchema,
  ChangeOwnPasswordSchema,
  ActivosQuerySchema,
  UserIdQuerySchema,
  UsernameParamSchema,
  UserIdParamSchema
};