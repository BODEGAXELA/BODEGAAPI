'use strict';
const { createRoleSchema, listRolesQuerySchema, roleIdParamSchema } = require('../schemas/roleSchema'); 
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../utils/logger');
const { response } = require('express');
const { models } = require('../db');
const {roles: Role, users: User} = models;
const { filterByRole } = require('../utils/roleFilter');

const listRoles = async (req, res) => {
    const response = new ApiResponse();
    const { error, value } = listRolesQuerySchema.validate(req.query);  
    if (error) {
      logger.warn("Datos de query invalidos");
      return res.status(400).json(response.errorResponse("Datos de query invalidos", error.details));
    }

    const { activos, role_id } = value;  
    let where = {};

    if (activos === 'true') where.status = 1;
    else if (role_id) where.role_id = role_id;

    try {
      const roleFilter = filterByRole(req.user, 'roles');
      where = {...where, ...roleFilter };
      const roles = await Role.findAll({ where });
      logger.info("Roles obtenidos exitosamente", roles);
      return res.status(200).json(response.successResponse(roles, "Roles obtenidos exitosamente", roles));
    } catch (error) {
      logger.error("Error al obtener los roles", error);
      return res.status(500).json(response.errorResponse("Error al obtener los roles", error));
    }
  };
  
  const createRole = async (req, res) => {
    const response = new ApiResponse();
    

    const { error, value } = createRoleSchema.validate(req.body);
    if (error) {
      return res.status(400).json(response.errorResponse("Datos invalidos en el body", error.details));
    }
    try {
      const roleCreated = await Role.create(value);
      const userToken = await User.findByPk(req.user.user_id);
      logger.info("Rol creado exitosamente", roleCreated);
      return res.status(200).json(response.successResponse(roleCreated, "Rol creado exitosamente"));
    } catch (error) {
      logger.error("Error al crear el rol", error);
      return res.status(500).json(response.errorResponse("No se pudo crear el rol", error));
    }
  };
  
  const updateRole = async (req,res) => {
  
    const response = new ApiResponse();
    const { error: bodyError, value: bodyValue } = createRoleSchema.validate(req.body);
    if (bodyError) {
      logger.warn("Datos invalidos en body");
      return res.status(400).json(response.errorResponse("Datos invalidos en body", bodyError.details));
    }
    const { error: paramError, value: role_id } = roleIdParamSchema.validate(req.params.role_id);
  if (paramError) {
    logger.warn("ID de rol inválido");
    return res.status(400).json(response.errorResponse("ID de rol inválido", paramError.details));
  }
    
    try{
  
      const updateRole = await Role.findByPk(role_id);
      if(!updateRole){
        logger.warn("El rol no existe");
        return res.status(404).json(response.errorResponse("El rol no existe"));
      }
      const updatedRole = await updateRole.update(bodyValue); 
      logger.info("Rol actualizado exitosamente", updatedRole);
      return res.status(200).json(response.successResponse("Rol actualizado exitosamente", updatedRole));
    }catch(error){
      logger.error("Error al actualizar el rol", error);
      return res.status(500).json(response.errorResponse("Error al actualizar el rol"));
    }
  };
  const activateRole = async (req, res) => {
  const response = new ApiResponse();
  const { error, value: role_id } = roleIdParamSchema.validate(req.params.role_id);

  if (error) {
    logger.warn("ID de rol inválido", error.details);
    return res.status(400).json(response.errorResponse("ID de rol inválido", error.details));
  }

  try {
    const role = await Role.findOne({
      where: { role_id, status: 0 }
    });

    if (!role) {
      logger.warn("El rol no existe o ya está activo");
      return res.status(404).json(response.errorResponse("El rol no existe o ya está activo"));
    }

    await role.update({ status: 1 });
    logger.info(`Rol activado exitosamente: ${role.role_name}`);

    return res.status(200).json(response.successResponse(role, "Rol activado exitosamente"));

  } catch (error) {
    logger.error("Error al activar el rol", error);
    return res.status(500).json(response.errorResponse("Error al activar el rol", error));
  }
};

  const deactivateRole = async (req,res) => {
    const response = new ApiResponse();
   const { error, value: role_id } = roleIdParamSchema.validate(req.params.role_id);
  if (error) {
    logger.warn("ID de rol inválido", error.details);
    return res.status(400).json(response.errorResponse("ID de rol inválido", error.details));
  }
    try{
          const deactivateRole = await Role.findOne({
            where: { role_id, status: 1}
          });
          if(!deactivateRole){
            logger.warn("El rol no existe");
            return res.status(404).json(response.errorResponse("El rol no existe"));
          }
          await deactivateRole.update({
            status: 0
          });
          logger.info("Rol desactivado exitosamente");
          return res.status(200).json(response.successResponse("Rol desactivado exitosamente"));
        }catch(error){
          logger.error("Error al crear el rol", error);
          return res.status(500).json(response.errorResponse("Error al crear el rol"));
        }
  };
  

module.exports = { listRoles, createRole, updateRole, deactivateRole, activateRole };



