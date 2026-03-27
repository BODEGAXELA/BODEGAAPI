'use strict'
const {models} = require('../db')
const Average = models.demand_averages;
const Movement = models.movements;
const Supply = models.supplies;
const { fn, col, Op } = require('sequelize');
const { subMonths, setDate, startOfDay, endOfDay } = require('date-fns');
const ApiResponse = require('../utils/ApiResponse');
const {baseAverageSchema, createAverageSchema, updateAverageSchema, listAverageSchema} = require('../schemas/demandAverageSchema');
const logger = require('../utils/logger');
const { error } = require('winston');
const { log } = require('../config/config');
const {getBranchFilter, getBranchForCreate} = require('../utils/branchFilter');
const { registerLog } = require('../services/logService');
const {fechaLocal} = require('../utils/dateUtils')
const listAverages = async(req, res) =>{
    const user = req.user
    const response = new ApiResponse();

    const {error, value} = listAverageSchema.validate(req.query);

    if(error)
    {
        return res.status(400).json(response.errorResponse("Error en la query", error))
    }
    
    const {active, average_id, supply_id, branch_id} = value;
    let where = {}

    if(active == true)
        where.estado = 1
    if(average_id)
        where.average_id = average_id
    if(supply_id)
    {
        if(Array.isArray(supply_id)) {
            where.supply_id = supply_id
        }
        else
        {
            where.supply_id = supply_id
        }
    }
    const branchFilter = getBranchFilter(user, branch_id);
    if (branchFilter !== undefined) where.branch_id = branchFilter;

    try{
        const averages = await Average.findAll({where,
            include: [
                {
                    model: models.supplies,
                    as:'supply',
                    attributes: ['supply_code', 'supply_name', 'supply_description']

                },
                {
                    model: models.branches,
                    as: 'branch',
                    attributes: ['branch_name', 'branch_type_id']
                }
            ]
        });

        logger.info("Promedios listados", averages)
        res.status(200).json(response.successResponse(averages, "Lista de promedios"))
    }
    catch(error)
    {
        logger.error("Hubo un error al listar", error)
        res.status(500).json(response.errorResponse("Hubo un error al listar", error))
    }

}

const automaticAverage = async(req,res) => {
    const response = new ApiResponse();
    try{
        const branch_id = await getBranchFilter(req.user, req.query.branch_id);
        let where = {};
        if (branch_id) {
            where.branch_id = branch_id;
        }

        const startDate = startOfDay(setDate(subMonths(fechaLocal(), 1), 26));
    const endDate = endOfDay(setDate(fechaLocal(), 25));

        const dateCondition = {
            [Op.between]: [startDate, endDate]
        };

        const demandData = await Movement.findAll({
            where: {
                ...where,
                movement_direction: 'Salida',
                movement_date: dateCondition,
                status: true,
            },
            attributes:  [
                'supply_id',
                [fn('SUM', col('quantity')), 'total_demand'],
            ],
            include: [
                {
                    model: Supply, 
                    as: 'supply',
                    attributes: ['supply_id','supply_code','supply_name']
                }
            ],
            group: ['supply_id', 'supply.supply_id'],
            raw: true,
            nest: true
        });

            const result = demandData.map(item => ({
            supply_id: item.supply.supply_id,
            supply_code: item.supply.supply_code,
            supply_name: item.supply.supply_name,
            average: Number(item.total_demand)
        }));

            logger.info(`Promedio de demanda calculado para el distrito desde ${startDate.toISOString()} hasta ${endDate.toISOString()}`);
            return res.status(200).json(response.successResponse(result, "Promedio de demanda calculado exitosamente"));
    }catch(error){
        logger.error("Error al calcular los promedios de demanda", error);
        return res.status(500).json(response.errorResponse("Error al calcular los promedios de demanda"));
    }
};

const createAutomaticAverage = async (req, res) => {
    const response = new ApiResponse();
    try {
        const branch_id = await getBranchForCreate(req.user, req.body.branch_id);
        const { data } = req.body;

        if (!data || data.length === 0) {
            return res.status(400).json(response.errorResponse("No se recibió ningún insumo"));
        }

        const today = fechaLocal();
        const month = startOfDay(today);

        for (const item of data) {
            const { supply_id, average } = item;

            if (!supply_id || average == null) {
                logger.warn("Datos incompletos para insumo", item);
                continue;
            }
            const existing = await Average.findOne({
                where: { supply_id, branch_id, estado: 1 }
            });

            if (existing) {
                await existing.update({ average, month });
            } else {
                await Average.create({ supply_id, branch_id, average, month, estado: 1 });
            }
        }
        await registerLog(req, 'PROMEDIOS DE DEMANDA CREADOS AUTOMATICAMENTE', `CREACIÓN DE PROMEDIO DE DEMANDA`);
        logger.info(`Promedios automáticos registrados para sede ${branch_id}`);
        return res.status(200).json(response.successResponse(null, "Promedios de demanda registrados correctamente"));
    } catch (error) {
        logger.error("Error al registrar promedios automáticos", error);
        return res.status(500).json(response.errorResponse("Error al registrar promedios automáticos"));
    }
};

const createOrReplaceAverageBranch1 = async (req, res) => {
    const response = new ApiResponse();
    const user = req.user;

    const { error, value } = createAverageSchema.validate(req.body);
    if (error) {
        return res.status(400).json(response.errorResponse("Datos inválidos", error));
    }

    try {
        const branch_id = 1;
        const month = startOfDay(fechaLocal());
        const existing = await Average.findOne({
            where: {
                supply_id: value.supply_id,
                branch_id,
                estado: 1
            }
        });

        if (existing) {
            await existing.update({ estado: 0 });
        }

        const averageCreated = await Average.create({
            supply_id: value.supply_id,
            branch_id,
            average: value.average,
            month,
            estado: 1
        });

        const average = await Average.findByPk(averageCreated.average_id, {
            include: [
                {
                    model: models.supplies,
                    as: 'supply',
                    attributes: ['supply_code', 'supply_name', 'supply_description']
                },
                {
                    model: models.branches,
                    as: 'branch',
                    attributes: ['branch_name']
                }
            ]
        });
        logger.info(`Promedio de demanda creado o reemplazado para branch 1, supply_id ${value.supply_id}`);
        return res.status(200).json(response.successResponse(average, "Promedio creado o reemplazado exitosamente"));

    } catch (error) {
        logger.error("Error al crear o reemplazar promedio para branch 1", error);
        return res.status(500).json(response.errorResponse("Error al crear o reemplazar promedio", error));
    }
};

const createAverage = async(req, res) => {
    
    const user = req.user
    const response = new ApiResponse();
    const {error, value} = createAverageSchema.validate(req.body);

    if(error)
        return res.status(400).json(response.errorResponse("Datos invalidos", error))

    try
    {
        value.branch_id = await getBranchForCreate(user, value.branch_id);
        const actualAverage = await Average.findOne({
            where: {
                supply_id: value.supply_id,
                branch_id: value.branch_id,
                estado:1
            }
        })
        if(actualAverage)
        {
            logger.warn("Ya existe un promedio para este insumo y sede")
            return res.status(400).json(response.errorResponse("Ya existe un promedio para este insumo y sede, puede ser reemplazado si se desea"))
        }
        const averageCreated = await Average.create(value);
        const average = await Average.findByPk(averageCreated.average_id,
            {
                include: [
                    {
                        model: models.supplies,
                        as:'supply',
                        attributes: ['supply_code', 'supply_name', 'supply_description']

                    },
                    {
                        model: models.branches,
                        as: 'branch',
                        attributes: ['branch_name']
                    }
                ]
            }
        );
        res.status(200).json(response.successResponse(average, "Se creo el promedio exitosamente"))
    }
    catch(error)
    {
        logger.error("Hubo un error al crear el promedio", error)
        res.status(500).json(response.errorResponse("Hubo un error al crear el promedio", error))
    }
}

const deactivateAndCreateAverage = async(req, res) => {
    
    const user = req.user
    const response = new ApiResponse();
    const {error, value} = createAverageSchema.validate(req.body);

    if(error)
    {
        return res.status(400).json(response.errorResponse("Datos invalidos", paramsError))
    }

    try
    {
        value.branch_id = await getBranchForCreate(user, value.branch_id);
        const actualAverage = await Average.findOne({
            where: {
                supply_id: value.supply_id,
                branch_id: value.branch_id,
                estado:1
            }
        })
        if(!actualAverage)
        {
            return res.status(404).json(response.errorResponse("No se encuentra el promedio"))
        }
        await actualAverage.update({
            estado:0
        });
        const averageCreated = await Average.create(value);
        const average = await Average.findByPk(averageCreated.average_id,
            {
                include: [
                    {
                        model: models.supplies,
                        as:'supply',
                        attributes: ['supply_code', 'supply_name', 'supply_description']

                    },
                    {
                        model: models.branches,
                        as: 'branch',
                        attributes: ['branch_name']
                    }
                ]
            }
        );
        res.status(200).json(response.successResponse(average, "Se reemplazo el promedio"))


    }
    catch(error)
    {
        logger.error("Hubo un error al crear el promedio", error)
        res.status(500).json(response.errorResponse("Hubo un error al crear el promedio", error))
    }
}

const deactivateAverage = async(req, res) => {
        
    const response = new ApiResponse();
    const average_id = req.params.average_id;

    try 
    {
        const average = await Average.findOne({
            where:
            {
                average_id,
                estado: 1
            }
        })

        if(!average)
        {
            logger.warn("No existe el promedio")
            return res.status(404).json(response.errorResponse("No se encotro el promedio"))
        }

        await average.update({
            estado: 0
        })

        logger.info("Promedio desactivado")
        res.status(200).json(response.successResponse("", "Se desactivo el promedio"));
    }
    catch(error)
    {
        logger.error("No se pudo desactivar el promedio", error)
        res.status(500).json(response.errorResponse("No se pudo desactivar el promedio", error))
    }

}

module.exports = {
    listAverages,
    createAverage,
    deactivateAndCreateAverage,
    deactivateAverage,
    automaticAverage,
    createAutomaticAverage,
    createOrReplaceAverageBranch1
}