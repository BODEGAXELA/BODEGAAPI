const express = require('express');
const router = express.Router();
const supplieController = require('../controllers/suppliesController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const  {checkRole} = require('../middlewares/roleMiddleware');


/**
 * @swagger
 * /supplies:
 *   get:
 *     summary: Listar todos los insumos
 *     tags:
 *       - INSUMOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: activos
 *         schema:
 *           type: boolean
 *         description: Filtrar solo insumos activos
 *         example: true
 *       - in: query
 *         name: supply_id
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de insumo
 *         example: 1
 *     responses:
 *       200:
 *         description: Lista de insumos obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplySuccessResponse'
 *       400:
 *         description: Datos de query inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error inesperado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), supplieController.listSupplies);

/**
 * @swagger
 * /supplies:
 *   post:
 *     summary: Crear un nuevo insumo
 *     tags:
 *       - INSUMOS
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuppliesCreateSchema'
 *     responses:
 *       201:
 *         description: Insumo creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplySuccessResponse'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error al crear el insumo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), supplieController.createSupply);

/**
 * @swagger
 * /supplies/{supply_id}:
 *   put:
 *     summary: Actualizar un insumo
 *     tags:
 *       - INSUMOS
 *     security:
 *       - bearerAuth: [] 
 *     parameters:
 *       - name: supply_id
 *         in: path
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/SuppliesParamsSchema'
 *         description: ID del insumo a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuppliesBaseSchema'
 *     responses:
 *       200:
 *         description: Insumo actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplySuccessResponse'
 *       400:
 *         description: Datos inválidos o parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       404:
 *         description: Insumo no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error al actualizar el insumo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.put('/:supply_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), supplieController.updateSupply);

/**
 * @swagger
 * /supplies/{supply_id}:
 *   delete:
 *     summary: Desactiva un insumo existente
 *     description: Cambia el estado del insumo a inactivo (status = 0). No elimina físicamente el registro.
 *     tags:
 *       - INSUMOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: supply_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del insumo a desactivar
 *     responses:
 *       200:
 *         description: Insumo desactivado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SupplySuccessResponse'
 *       404:
 *         description: Insumo no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseShema'
 */
router.delete('/:supply_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), supplieController.deactivateSupply);

/**
 * @swagger
 * /supplies/{supply_id}:
 *   patch:
 *     summary: Activar un insumo
 *     description: >
 *       Activa un insumo que se encuentre inactivo (status = 0). 
 *       No se puede activar un insumo que ya esté activo o que no exista.
 *     tags:
 *       - INSUMOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: supply_id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 3
 *         description: ID del insumo a activar.
 *     responses:
 *       200:
 *         description: Insumo activado exitosamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Insumo activado exitosamente"
 *               data: null
 *               errors: []
 *       404:
 *         description: El insumo no existe o ya se encuentra activo.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "El insumo no existe o ya se encuentra activo"
 *               data: null
 *               errors: []
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para activar insumos.
 *       500:
 *         description: Error interno del servidor al activar el insumo.
 *
 * @route PATCH /supplies/{supply_id}
 * @access Roles permitidos: Administrador, Encargado de bodega central, Encargado de logistica
 * @middleware authenticateJWT, checkRole
 */
router.patch('/:supply_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), supplieController.activateSupply)
module.exports = router