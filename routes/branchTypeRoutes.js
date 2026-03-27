const express = require('express');
const router = express.Router();
const branchTypeController = require('../controllers/branchTypeController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const  {checkRole} = require('../middlewares/roleMiddleware');


/**
 * @swagger
 * /branchTypes:
 *   get:
 *     summary: Listar los tipos de sede
 *     tags:
 *       - TIPOS DE SEDE
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: activos
 *         schema:
 *           type: boolean
 *         description: Filtrar solo los tipos de sede activos
 *         example: true
 *       - in: query
 *         name: branch_type_id
 *         schema:
 *           type: integer
 *         description: Filtrar por ID específico de tipo de sede
 *         example: 2
 *     responses:
 *       200:
 *         description: Tipos de sedes obtenidas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchTypeSuccessResponse'
 *       400:
 *         description: Error en la query
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Hubo un error al listar los tipos de sedes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), branchTypeController.listBranchTypes );

/**
 * @swagger
 * /branchTypes:
 *   post:
 *     summary: Crear un tipo de sede
 *     tags:
 *       - TIPOS DE SEDE
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BaseBranchTypeSchema'
 *           example:
 *             branch_type: "Tipo de sede de prueba"
 *     responses:
 *       201:
 *         description: Tipo de sede creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchTypeSuccessResponse'
 *       400:
 *         description: Datos invalidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error al crear el tipo de sede
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchTypeController.createBranchType);

/**
 * @swagger
 * /branchTypes/{branch_type_id}:
 *   put:
 *     summary: Actualizar un tipo de sede
 *     tags:
 *       - TIPOS DE SEDE
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_type_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del tipo de sede a actualizar
 *         example: 3
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateBranchSchema'
 *     responses:
 *       200:
 *         description: Tipo de sede actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchTypeSuccessResponse'
 *       400:
 *         description: Datos inválidos en el body
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       404:
 *         description: Tipo de sede no encontrado o parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error inesperado en el servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.put('/:branch_type_id',authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchTypeController.updateBranchType );

/**
 * @swagger
 * /branchTypes/{branch_type_id}:
 *   delete:
 *     summary: Desactivar un tipo de sede
 *     tags:
 *       - TIPOS DE SEDE
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_type_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del tipo de sede a desactivar
 *         example: 7
 *     responses:
 *       200:
 *         description: Tipo de sede desactivado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponseSchema'
 *       404:
 *         description: Tipo de sede no encontrado o ya estaba inactivo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error inesperado al desactivar
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.delete('/:branch_type_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchTypeController.deactivateBranchType);

/**
 * @swagger
 * /branchTypes/{branch_type_id}:
 *   patch:
 *     summary: Activar un tipo de sede
 *     description: >
 *       Activa un tipo de sede que se encuentre inactivo (status = 0). 
 *       No se puede activar un tipo de sede que ya esté activo o que no exista.
 *     tags:
 *       - TIPOS DE SEDE
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branch_type_id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *         description: ID del tipo de sede a activar.
 *     responses:
 *       200:
 *         description: Tipo de sede activada correctamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Tipo de sede activada correctamente"
 *               data: null
 *               errors: []
 *       404:
 *         description: El tipo de sede no existe o ya está activo.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "No existe el tipo de sede o ya se encuentra activa"
 *               data: null
 *               errors: []
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para activar tipos de sede.
 *       500:
 *         description: Error interno del servidor al activar el tipo de sede.
 *
 * @route PATCH /branch-types/{branch_type_id}
 * @access Roles permitidos: Administrador, Encargado de bodega central, Encargado de logistica
 * @middleware authenticateJWT, checkRole
 */
router.patch('/:branch_type_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), branchTypeController.activateBranchType)
module.exports = router;