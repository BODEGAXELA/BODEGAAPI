const express = require('express');
const router = express.Router();
const branchController = require('../controllers/branchController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const  {checkRole} = require('../middlewares/roleMiddleware');


router.get('/municipalities',authenticateJWT, branchController.listMunicipalities);

/**
 * @swagger
 * /branches:
 *   get:
 *     summary: Obtener sedes
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: activos
 *         schema:
 *           type: boolean
 *         description: Filtrar solo sedes activas (true/false).
 *       - in: query
 *         name: branch_id
 *         schema:
 *           type: integer
 *         description: ID de la sede.
 *       - in: query
 *         name: branch_type_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: ID del tipo de sede (puede ser uno o varios).
 *       - in: query
 *         name: municipality_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: ID del municipio (puede ser uno o varios).
 *     responses:
 *       200:
 *         description: Lista de sedes obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSuccessResponse'
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), branchController.listBranches);

router.get('/onlyDistricts', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), branchController.listOnlyDistricts);

/**
 * @swagger
 * /branches:
 *   post:
 *     summary: Crear una nueva sede
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Datos de la nueva sede
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BaseBranchSchema'
 *           example:
 *             branch_name: "Sede Central"
 *             representative_name: "Juan Pérez"
 *             representative_phone: "12345678"
 *             municipality_id: 1
 *             branch_type_id: 3
 *     responses:
 *       201:
 *         description: Sede creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSuccessResponse'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega']), branchController.createBranch);

/**
 * @swagger
 * /branches/district:
 *   post:
 *     summary: Crear una nueva bodega distrital
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Datos de la bodega distrital a crear
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDistrictSchema'
 *           example:
 *             branch_name: "Bodega Distrital Almolonga"
 *             representative_name: "María López"
 *             representative_phone: "12345678"
 *             municipality_id: 1
 *     responses:
 *       201:
 *         description: Distrito creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSuccessResponse'
 *       400:
 *         description: Datos inválidos o ya existe un distrito en el municipio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.post('/district', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchController.createDistrict)

/**
 * @swagger
 * /branches/{branch_id}:
 *   put:
 *     summary: Actualizar una sede
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ParamsBranchSchema'
 *         description: ID de la sede a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateBranchSchema'
 *           example:
 *             branch_name: "Sede Actualizada"
 *             representative_name: "Nuevo Representante"
 *             representative_phone: "5555"
 *             municipality_id: 1
 *             branch_type_id: 3
 *     responses:
 *       200:
 *         description: Sede actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSuccessResponse'
 *       400:
 *         description: Error en los datos o se intenta actualizar un distrito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       404:
 *         description: La sede no existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.put('/:branch_id',  authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega']), branchController.updateBranch);

/**
 * @swagger
 * /branches/district/{branch_id}:
 *   put:
 *     summary: Actualizar un distrito
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ParamsBranchSchema'
 *         description: ID del distrito a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateDistrictSchema'
 *           example:
 *             branch_name: "Distrito Actualizado"
 *             representative_name: "Nuevo Representante"
 *             representative_phone: "5555"
 *             municipality_id: 1
 *     responses:
 *       200:
 *         description: Distrito actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSuccessResponse'
 *       400:
 *         description: Error en los datos o la sede no es un distrito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       404:
 *         description: El distrito no existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.put('/district/:branch_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchController.updateDistrict)

/**
 * @swagger
 * /branches/district/{branch_id}:
 *   delete:
 *     summary: Desactivar un distrito
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ParamsBranchSchema'
 *         description: ID del distrito a desactivar
 *     responses:
 *       200:
 *         description: Distrito desactivado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSuccessResponse'
 *             example:
 *               success: true
 *               message: "Sede desactivada correctamente"
 *               data: []
 *               errors: []
 *       404:
 *         description: Distrito no encontrado o no es un distrito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error al desactivar el distrito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.delete('/district/:branch_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchController.deactivateDistrict);

/**
 * @swagger
 * /branches/{branch_id}:
 *   delete:
 *     summary: Desactivar una sede
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ParamsBranchSchema'
 *         description: ID de la sede a desactivar
 *     responses:
 *       200:
 *         description: Sede desactivada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSuccessResponse'
 *             example:
 *               success: true
 *               message: "Sede desactivada correctamente"
 *               data: []
 *               errors: []
 *       404:
 *         description: Sede no encontrada o es un distrito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error al desactivar la sede
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.delete('/:branch_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega']), branchController.deactivateBranch);

/**
 * @swagger
 * /branches/{branch_id}:
 *   patch:
 *     summary: Activar una sede
 *     description: >
 *       Activa una sede que se encuentre inactiva (status = 0). 
 *       No se pueden activar distritos (branch_type_id = 2). 
 *       Se requiere que la sede exista y esté desactivada.
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *         description: ID de la sede a activar.
 *     responses:
 *       200:
 *         description: Sede activada exitosamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Sede activada correctamente"
 *               data: null
 *               errors: []
 *       404:
 *         description: La sede no existe, ya está activa o es un distrito.
 *         content:
 *           application/json:
 *             examples:
 *               sede_inexistente:
 *                 value:
 *                   success: false
 *                   message: "La sede no existe o ya se encuentra activa"
 *                   data: null
 *                   errors: []
 *               distrito:
 *                 value:
 *                   success: false
 *                   message: "La sede es un distrito y no puede ser activado"
 *                   data: null
 *                   errors: []
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para activar sedes.
 *       500:
 *         description: Error interno del servidor al activar la sede.
 *
 * @route PATCH /branches/{branch_id}
 * @access Roles permitidos: Administrador, Encargado de bodega central, Encargado de logistica, Encargado de bodega
 * @middleware authenticateJWT, checkRole
 */
router.patch('/:branch_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega']), branchController.activateBranch);

/**
 * @swagger
 * /branches/district/{branch_id}:
 *   patch:
 *     summary: Activar un distrito
 *     description: >
 *       Activa un distrito (sede con branch_type_id = 2) que se encuentre inactivo (status = 0). 
 *       No se pueden activar sedes que no sean distritos ni distritos ya activos.
 *     tags:
 *       - SEDES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 2
 *         description: ID del distrito a activar.
 *     responses:
 *       200:
 *         description: Distrito activado correctamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Sede activada correctamente"
 *               data: null
 *               errors: []
 *       404:
 *         description: El distrito no existe, ya está activo o no es un distrito.
 *         content:
 *           application/json:
 *             examples:
 *               distrito_inexistente_o_activo:
 *                 value:
 *                   success: false
 *                   message: "La sede no existe o ya se encuentra activa"
 *                   data: null
 *                   errors: []
 *               no_es_distrito:
 *                 value:
 *                   success: false
 *                   message: "La sede no es un distrito"
 *                   data: null
 *                   errors: []
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para activar distritos.
 *       500:
 *         description: Error interno del servidor al activar el distrito.
 *
 * @route PATCH /branches/district/{branch_id}
 * @access Roles permitidos: Administrador, Encargado de bodega central, Encargado de logistica
 * @middleware authenticateJWT, checkRole
 */
    router.patch('/district/:branch_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchController.activateDistrict )
module.exports = router;