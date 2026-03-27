'use strict'
const { models } = require('../db');
const { users: User, roles: Role, branches: Branch } = models;
const { createUserSchema, updateUserSchema, changePasswordSchema, activosQuerySchema, 
    usernameParamSchema, userIdParamSchema, userIdQuerySchema, branchIdQuerySchema, roleIdQuerySchema} = require('../schemas/userSchema');
const logger = require('../utils/logger');
const { response } = require('express');
const bcrypt = require('bcryptjs');
const { changeOwnPasswordSchema } = require('../schemas/userSchema');
const { registerLog } = require('../services/logService');
const { getBranchFilter, getBranchForCreate } = require('../utils/branchFilter');
const { filterByRole } = require('../utils/roleFilter');
const ApiResponse = require('../utils/ApiResponse');
const crypto = require('crypto');

const listUsers = async(req,res) => {
    const response = new ApiResponse();
    const { activos, user_id, branch_id, role_id} = req.query;
    
    const activosResult = activos ? activosQuerySchema.validate(activos) : { value: undefined };
    const userIdResult = user_id ? userIdQuerySchema.validate(user_id) : { value: undefined };
    const branchIdResult = branch_id ? branchIdQuerySchema.validate(branch_id) : { value: undefined };
    const roleIdResult = role_id ? roleIdQuerySchema.validate(role_id) : { value: undefined };

  if (activosResult.error || userIdResult.error || branchIdResult.error || roleIdResult.error) {
    return res.status(400).json(response.errorResponse(
      "Datos de query invalidos",
      { activos: activosResult.error?.details, user_id: userIdResult.error?.details, branch_id: branchIdResult.error?.details, role_id: roleIdResult.error?.details }
    ));
  }
    let where = {};
    if (activosResult.value === 'true') where.status = 1;
    if (userIdResult.value) where.user_id = userIdResult.value;
    if(branchIdResult.value) where.branch_id = branchIdResult.value;
    if(roleIdResult.value) where.role_id = roleIdResult.value;

    const branchFilter = getBranchFilter(req.user, branch_id); 
    if (branchFilter) {
        where.branch_id = branchFilter;
    }

    try{
        const roleFilter = filterByRole(req.user, 'users');
        where = {...where, ...roleFilter};
        const users = await User.findAll({ where, 
            attributes: { exclude: ['password']},
            include: [
                { model: Role, as: 'role', attributes: ['role_name']},
                { model: Branch, as: 'branch', attributes: ['branch_name']}
            ]
        });
        logger.info("Usuarios obtenidos exitosamente", users);
        return res.status(200).json(response.successResponse("Usuarios obtenidos exitosamente", users));
    }catch(error){
        logger.error("Error al obtener los usuarios", error);
        return res.status(500).json(response.errorResponse("Error al obtener los usuarios", error));
    }
};
const createUser = async(req,res) => {
    const response = new ApiResponse();
    const {error, value} = createUserSchema.validate(req.body);
    if(error){
        logger.warn("Datos de body invalidos");
    return res.status(400).json(response.errorResponse("Datos de body invalidos", error.details));
    }
    const branch_id = await getBranchForCreate(req.user, value.branch_id);
    try{
        const userExists = await User.findOne({
            where: { username: value.username}
        });
        if(userExists){
            logger.warn(`El usario: ${userExists.username} ya existe`);
            return res.status(400).json(response.errorResponse(`El usuario: ${userExists.username} ya existe`));
        }
        const emailExists = await User.findOne({
            where: { email: value.email }
        });
        if(emailExists){
            logger.warn(`El usuario con correo: ${emailExists.email} ya existe`);
            return res.status(400).json(response.errorResponse(`El usuaro con correo: ${emailExists.email} ya existe`));
        }

        const roleExists = await Role.findByPk(value.role_id);
        if (!roleExists) {
            logger.warn(`Rol con id ${value.role_id} no existe`);
            return res.status(400).json(response.errorResponse(`Rol con id ${value.role_id} no existe`));
        }
        const branchExists = await Branch.findByPk(branch_id);
        if (!branchExists) {
            logger.warn(`Sede con id ${branch_id} no existe`);
            return res.status(400).json(response.errorResponse(`Sede con id ${branch_id} no existe`));
        }
        
        const tempPassword = crypto.randomBytes(6).toString("base64").slice(0, 8);
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(tempPassword, salt);

        
       
        const userCreated = await User.create({
             ...value,
             branch_id,
             password: hashedPassword,
             mustChangePassword: true,
        });
        logger.info("Usuario creado exitosamente", userCreated.user_id);
        await registerLog(req, 'CREAR USUARIO', `CREACION DEL USUARIO "${userCreated.username}"`);
        return res.status(201).json(
      response.successResponse(
        {
          user: userCreated,
          tempPassword, 
        },
        "Usuario creado exitosamente. La contraseña temporal debe ser cambiada en el primer inicio."
      )
    );
    }catch(error){
        logger.error("Error al crear el usuario", error);
        return res.status(500).json(response.errorResponse("Error al crear el usuario", error));
    }
};
const activateUser = async (req, res) => {
  const response = new ApiResponse();
  const { user_id } = req.params;

  try {
    const user = await User.findByPk(user_id);

    if (!user) {
      return res.status(404).json(response.errorResponse('Usuario no encontrado'));
    }

    if (user.status) {
      return res.status(400).json(response.errorResponse('El usuario ya está activo'));
    }

    user.status = true;
    await user.save();
    await registerLog(req, 'ACTIVAR USUARIO', `ACTIVACION DEL USUARIO "${user.username}"`);
    logger.info(`Usuario con ID ${user_id} activado exitosamente`);
    return res.status(200).json(response.successResponse(user, 'Usuario activado exitosamente'));
  } catch (error) {
    logger.error('Error al activar usuario', error);
    return res.status(500).json(response.errorResponse('Error al activar usuario', error));
  }
};

const updateUser = async(req,res) => {
    const { user_id } = req.params;
    const response = new ApiResponse();

    const paramResult = userIdParamSchema.validate(user_id);
    if (paramResult.error) {
        return res.status(400).json(response.errorResponse("ID de usuario inválido", paramResult.error.details));
    }
    const { error, value } = updateUserSchema.validate(req.body);
    if (error) {
        return res.status(400).json(response.errorResponse("Datos de body inválidos", error.details));
    }

    try{
        const userExists = await User.findByPk(user_id); 
        if(!userExists){
            logger.warn(`El usario no existe`);
            return res.status(404).json(response.errorResponse(`El usario no existe`));
        }
        if (value.role_id) {
            const roleExists = await Role.findByPk(value.role_id);
            if (!roleExists) return res.status(400).json(response.errorResponse("Role no existe"));
        }
        if (value.branch_id) {
            const branchExists = await Branch.findByPk(value.branch_id);
            if (!branchExists) return res.status(400).json(response.errorResponse("La sede no existe"));
    }
    const updatedUser = await userExists.update(value);
    logger.info("Usuario actualizado exitosamente", updatedUser);
    await registerLog(req, 'ACTUALIZAR USUARIO', `ACTUALIZACION DEL USUARIO "${userExists.username}"`);
    return res.status(200).json(response.successResponse(updatedUser,"Usuario actualizado exitosamente"));
    }catch(error){
        logger.error("Error al actualizar el usuario", error)
        return res.status(500).json(response.errorResponse("Error al actualizar usuario", error));
    }
};
const deactivateUser = async (req,res) => {
    const response = new ApiResponse();
    const { user_id } = req.params;
    const { error, value } = userIdParamSchema.validate(user_id);
    if (error) {
        return res.status(400).json(response.errorResponse("ID de usuario inválido", error.details));
    }
     try{
        const userExists = await User.findByPk(user_id); 
        if(!userExists || userExists.status == 0){
            logger.warn(`El usario no existe`);
            return res.status(404).json(response.errorResponse(`El usario no existe`));
        }
    const updateUser = await userExists.update({
        status:0
    });
    logger.info("Usuario desactivado exitosamente");
    await registerLog(req, 'DESACTIVACION DEL USUARIO', `DESACTIVACION DEL USUARIO "${userExists.username}"`);
    return res.status(200).json(response.successResponse("Usuario desactivado exitosamente"));
    }catch(error){
        logger.error("Error al desactivado el usuario", error)
        return res.status(500).json(response.errorResponse("Error al desactivado usuario", error));
    }
};

const resetPassword = async (req,res) => {
    const response = new ApiResponse();
    const { error, value } = usernameParamSchema.validate(req.params.username);
    if (error) return res.status(400).json(response.errorResponse("Usuario inválido", error.details));
    const username = value;
    
    try{
        const userExists = await User.findOne({
            where:{ username }
        });
        if (!userExists) {
        logger.warn(`Usuario no encontrado: ${username}`);
        return res.status(404).json(response.errorResponse("Usuario no encontrado"));
        }
        const tempPassword = crypto.randomBytes(6).toString('hex');
        const hashedPassword = await bcrypt.hash(tempPassword,12);

        await userExists.update({
            password: hashedPassword,
            mustChangePassword: true
        });
        await registerLog(req, 'REINICIO DE CONTRASEÑA', `REINICIO DE CONTRASEÑA DEL USUARIO "${userExists.username}"`);
        return res.status(200).json(response.successResponse(tempPassword,`Contraseña temporal asignada`));
    }catch(error){
        logger.error("Error al actualizar la password", error);
        return res.status(500).json(response.errorResponse("Error al actualizar la password", error));
    }
};

const changePassword = async (req, res) => {
  const response = new ApiResponse();
  const userId = req.user?.user_id; 
  if (!userId) return res.status(401).json(response.errorResponse("No autorizado"));

  const { error, value } = changeOwnPasswordSchema.validate(req.body);
  if (error) return res.status(400).json(response.errorResponse("Datos de body inválidos", error.details));

  const { newPassword } = value;

  try {
    const user = await User.findByPk(userId); 
    if (!user) return res.status(404).json(response.errorResponse("Usuario no encontrado"));

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await user.update({ password: hashedPassword, mustChangePassword: false });

     res.clearCookie('tempToken', { path: '/' });
    await registerLog(req, 'CAMBIO DE CONTRASEÑA', `CAMBIO DE CONTRASEÑA DEL USUARIO "${user.username}"`);
    return res.status(200).json(response.successResponse(null,"Password actualizada correctamente"));
  } catch (error) {
    logger.error("Error al cambiar Password", error);
    return res.status(500).json(response.errorResponse("Error al cambiar Password", error));
  }
};


module.exports = { listUsers, createUser, updateUser, deactivateUser, resetPassword, changePassword, activateUser}