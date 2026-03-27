'use strict';
const { models } = require('../db');
const Branch = models.branches;
const Municipality = models.municipalities;
const TypeBranches = models.branch_types;

const ApiResponse = require('../utils/ApiResponse')
const {createBranchSchema, updateBrancSchema, listBranchQuerySchema, createDistrictSchema, updateDistrictSchema} = require('../schemas/branchSchema');
const logger = require('../utils/logger');
const { error } = require('winston');
const branch_types = require('../models/branch_types');
const { Op } = require('sequelize');

const listMunicipalities = async(req,res) =>{
    const response = new ApiResponse();
    try{
        const Municipalities = await Municipality.findAll();
        return res.status(200).json(response.successResponse(Municipalities,"Municipios obtenidos exitosamente"));
    }catch(error){
        logger.error("Error al obtener los municipios", error);
        return res.status(500).json(response.errorResponse("Error al obtener los municipios"));
    }
};


const listBranches = async(req, res) => {
    const response = new ApiResponse();
    
    const {error, value} = listBranchQuerySchema.validate(req.query);

    if(error){
        return res.status(400).json(response.errorResponse("Error en la query", error.details));
    }

    const {activos, branch_id, branch_type_id, municipality_id, districts} = value;
    let where = {}
    if(req.user.branch_id != 1)
    {
        where.belongs_to = req.user.branch_id
    }
    if(activos === true)
    {
        where.status = 1
    }
    //AQUIII
if (req.user.role_id === 5) {
    where.branch_id = req.user.branch_id;
}
//AQUIII
    if(branch_id)
    {
        where.branch_id = branch_id
    }
    if (branch_type_id) {
        if (Array.isArray(branch_type_id)) {
            where.branch_type_id = branch_type_id; 
        } else {
            where.branch_type_id = branch_type_id;
        }
    }
    if(municipality_id){
        if (Array.isArray(municipality_id)) {
            where.municipality_id = municipality_id; 
        } else {
            where.municipality_id = municipality_id;
        }
    }

    try
    {
        const branches = await Branch.findAll({where, 
            include : [
                {
                    model:models.municipalities,
                    as: 'municipality',
                    attributes: ['municipality']
                },
                {
                    model: models.branch_types,
                    as: 'branch_type',
                    attributes: ['branch_type']
                }
            ]
        });
        logger.info("Sedes obtenidas exitosamente", branches)
        return res.status(200).json(response.successResponse(branches, "Sedes listadas exitosamente"));
    }
    catch(error){
        logger.error("Hubo un error al listar las sedes", error);
        return res.status(500).json(response.errorResponse("Hubo un error al listar las sedes", error))
    }
};


const listOnlyDistricts = async(req, res) => {
    const response = new ApiResponse();
    let where = {}
    try
    {
        const branches = await Branch.findAll({
            where:{
                branch_type_id: {
                    [Op.in]: [1,2]
                },
                status: 1
            }, 
        });
        logger.info("Distritos obtenidas exitosamente", branches)
        return res.status(200).json(response.successResponse(branches, "Distritos obtenidos exitosamente"));
    }
    catch(error){
        logger.error("Hubo un error al listar distritos", error);
        return res.status(500).json(response.errorResponse("Hubo un error al listar distritos", error))
    }
};




const createDistrict = async (req, res) => {
    const response = new ApiResponse();

    const {error, value} = createDistrictSchema.validate(req.body);

    if(error)
    {
        return res.status(400).json(response.errorResponse("Datos invalidos", error));
    }
    try
    {
        const disctrict = await Branch.findOne({
            where:{
                municipality_id: value.municipality_id,
                status: 1,
                branch_type_id: 2
            }
        })
        logger.info(value.municipality_id)
        if(disctrict)
        {
            logger.warn("Ya existe una bodega distrital para este municipio")
            return res.status(400).json(response.errorResponse("Ya existe una bodega distrital para este municipio"));
        }

        const branchCreated = await Branch.create({ ...value, branch_type_id: 2, belongs_to: 1 });
        const branch = await Branch.findByPk(branchCreated.branch_id, {
            include: [
                {
                    model: models.municipalities,
                    as: 'municipality',
                    attributes: ['municipality'] 
                },
                {
                    model: models.branch_types,
                    as: 'branch_type',
                    attributes: ['branch_type'] 
                }
            ]
        });
        logger.info("Distrito creado exitosamente ", value);
        return res.status(201).json(response.successResponse(branch, "Distrito creado exitosamente"));
    }
    catch(error)
    {
        logger.error("Error al crear el distrito", error);
        return res.status(500).json(response.errorResponse("No se pudo crear el distrito", error));
    }
};

const createBranch = async (req, res) =>{
    const response = new ApiResponse();

    const {error, value} = createBranchSchema.validate(req.body);

    if(error)
    {
        return res.status(400).json(response.errorResponse("Datos invalidos", error));
    }
    try
    {
        const belongs_to = req.user.branch_id
        const branchCreated = await Branch.create({ ...value, belongs_to: belongs_to });
        const branch = await Branch.findByPk(branchCreated.branch_id, {
            include: [
                {
                    model: models.municipalities,
                    as: 'municipality',
                    attributes: ['municipality'] 
                },
                {
                    model: models.branch_types,
                    as: 'branch_type',
                    attributes: ['branch_type'] 
                }
            ]
        });
        logger.info("Sede creada exitosamente ", value);
        return res.status(201).json(response.successResponse(branch, "Sede creada exitosamente"));
    }
    catch(error)
    {
        logger.error("Error al crear la sede", error);
        return res.status(500).json(response.errorResponse("No se pudo crear la sede", error));
    }
};

const updateBranch = async (req, res) => {
    const response = new ApiResponse();
    const { error: paramsError, value: params } = updateBrancSchema.params.validate(req.params);
    if(paramsError) {
        return res.status(400).json(response.errorResponse("Parametros invalidos", paramsError.details));
    }
    const {error: bodyError, value: body} = updateBrancSchema.body.validate(req.body);
    if(bodyError){
        return res.status(400).json(response.errorResponse("Datos invalidos", bodyError.details))
    }
    try 
    {
        const updateBranch = await Branch.findByPk(params.branch_id);
        if(!updateBranch) {
            logger.warn("La sede no existe");
            return res.status(404).json(response.errorResponse("La sede no existe"));
        }
        if(updateBranch.branch_type_id == 2) {
            logger.warn("Se intento actualizar un distrito")
            return res.status(400).json(response.errorResponse("No se puede editar porque es un distrito"));
        }

        const updatedBranch = await updateBranch.update(body);
        const branch = await Branch.findByPk(updateBranch.branch_id, {
            include: [
                {
                    model: models.municipalities,
                    as: 'municipality',
                    attributes: ['municipality'] 
                },
                {
                    model: models.branch_types,
                    as: 'branch_type',
                    attributes: ['branch_type'] 
                }
            ]
        });
        logger.info("Sede actualizada exitosamente", branch);
        return res.status(200).json(response.successResponse(branch, "Sede actualizada exitosamente"))
    }
    catch(error)
    {
        logger.error("Error al actualizar la sede", error);
        return res.status(500).json(response.errorResponse("Error al actualizar la sede", error));  
    }
};

const updateDistrict = async (req, res) => {
    const response = new ApiResponse();
    const { error: paramsError, value: params } = updateDistrictSchema.params.validate(req.params);
    if(paramsError) {
        return res.status(400).json(response.errorResponse("Parametros invalidos", paramsError.details));
    }
    const {error: bodyError, value: body} = updateDistrictSchema.body.validate(req.body);
    if(bodyError){
        return res.status(400).json(response.errorResponse("Datos invalidos", bodyError.details))
    }
    try 
    {
        const updateBranch = await Branch.findByPk(params.branch_id);
        if(!updateBranch) {
            logger.warn("La sede no existe");
            return res.status(404).json(response.errorResponse("La sede no existe"));
        }
        if(updateBranch.branch_type_id != 2){
            logger.warn("Esta sede no es un distrito");
            return res.status(400).json(response.errorResponse("La sede no es un distrito"));
        }
        const updatedBranch = await updateBranch.update(body);
        const branch = await Branch.findByPk(updatedBranch.branch_id, {
            include: [
                {
                    model: models.municipalities,
                    as: 'municipality',
                    attributes: ['municipality'] 
                },
                {
                    model: models.branch_types,
                    as: 'branch_type',
                    attributes: ['branch_type'] 
                }
            ]
        });
        logger.info("Sede actualizada exitosamente", branch);
        return res.status(200).json(response.successResponse(branch, "Sede actualizada exitosamente"))
    }
    catch(error)
    {
        logger.error("Error al actualizar la sede", error);
        return res.status(500).json(response.errorResponse("Error al actualizar la sede", error));  
    }
}

const deactivateDistrict = async (req, res) => {
    const response = new ApiResponse();

    try{
       const {branch_id} = req.params;
       const deactivateBranch = await Branch.findOne(
        {
            where:{
                branch_id,
                status: 1
            }
       });

       if(!deactivateBranch){
        logger.warn("La sede no existe");
        return res.status(404).json(response.errorResponse("La sede no existe", error));
       }
       if(deactivateBranch.branch_type_id != 2) {
            logger.warn("La sede no es un distrito");
            return res.status(404).json(response.errorResponse("La sede no es un distrito", error));
       }

       await deactivateBranch.update({
            status: 0
       });

       logger.info("Sede desactivada correctamente");
       return res.status(200).json(response.successResponse("Sede desactivada correctamente"));
    }
    catch(error)
    {
        logger.error("Error al desactivar la sede", error);
        return res.status(500).json(response.errorResponse("Error al desactivar la sede"));
    }
}

const deactivateBranch = async (req, res) => {
    const response = new ApiResponse();

    try{
       const {branch_id} = req.params;
       const deactivateBranch = await Branch.findOne(
        {
            where:{
                branch_id,
                status: 1
            }
       });

       if(!deactivateBranch){
        logger.warn("La sede no existe");
        return res.status(404).json(response.errorResponse("La sede no existe", error));
       }
       if(deactivateBranch.branch_type_id == 2) {
            logger.warn("La sede es un distrito y no puede ser eliminado");
            return res.status(404).json(response.errorResponse("La sede es un distrito y no puede ser eliminado", error));
       }

       await deactivateBranch.update({
            status: 0
       });

       logger.info("Sede desactivada correctamente");
       return res.status(200).json(response.successResponse("Sede desactivada correctamente"));
    }
    catch(error)
    {
        logger.error("Error al desactivar la sede", error);
        return res.status(500).json(response.errorResponse("Error al desactivar la sede"));
    }
}


const activateDistrict = async (req, res) => {
     const response = new ApiResponse();

    try{
       const {branch_id} = req.params;
       const activateBranch = await Branch.findOne(
        {
            where:{
                branch_id,
                status: 0
            }
       });

       if(!activateBranch){
        logger.warn("La sede no existe o ya se encuentra activa");
        return res.status(404).json(response.errorResponse("La sede no existe o ya se encuentra activa", error));
       }
       if(activateBranch.branch_type_id != 2) {
            logger.warn("La sede no es un distrito");
            return res.status(404).json(response.errorResponse("La sede no es un distrito", error));
       }

       await activateBranch.update({
            status: 1
       });

       logger.info("Sede activada correctamente");
       return res.status(200).json(response.successResponse("Sede activada correctamente"));
    }
    catch(error)
    {
        logger.error("Error al activar la sede", error);
        return res.status(500).json(response.errorResponse("Error al activar la sede"));
    }
}

const activateBranch = async (req, res) => {
    const response = new ApiResponse();

    try{
       const {branch_id} = req.params;
       const activateBranch = await Branch.findOne(
        {
            where:{
                branch_id,
                status: 0
            }
       });

       if(!activateBranch){
        logger.warn("La sede no existe o ya se encuentra activa");
        return res.status(404).json(response.errorResponse("La sede no existe o ya se encuentra activa", error));
       }
       if(activateBranch.branch_type_id == 2) {
            logger.warn("La sede es un distrito y no puede ser activado");
            return res.status(404).json(response.errorResponse("La sede es un distrito y no puede ser activado", error));
       }

       await activateBranch.update({
            status: 1
       });

       logger.info("Sede activada correctamente");
       return res.status(200).json(response.successResponse("Sede activada correctamente"));
    }
    catch(error)
    {
        logger.error("Error al desactivar la sede", error);
        return res.status(500).json(response.errorResponse("Error al activar la sede"));
    }
}

module.exports = { listBranches, createDistrict, updateBranch, deactivateBranch, createBranch, updateDistrict, deactivateDistrict, activateDistrict, activateBranch, listMunicipalities, listOnlyDistricts}

