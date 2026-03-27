const express = require('express');
const router = express.Router();
const divisionController = require('../controllers/divisionController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');

/**
 * @swagger
 * /divisions:
 *   get:
 *     summary: Lista las divisiones existentes
 *     description: Devuelve una lista de divisiones filtradas opcionalmente por estado o ID.
 *     tags: [DIVISIONES]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: activos
 *         required: false
 *         schema:
 *           type: string
 *           enum: [true]
 *         description: Si está presente y es "true", devuelve solo las divisiones activas.
 *       - in: query
 *         name: division_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filtra una división específica por su ID.
 *     responses:
 *       200:
 *         description: Divisiones listadas correctamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/DivisionSuccessSchema'
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error interno al listar las divisiones
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), divisionController.listDivisions);

/**
 * @swagger
 * /divisions:
 *   post:
 *     summary: Crea una nueva división
 *     description: Crea una nueva división dentro del sistema, con su nombre y descripción.
 *     tags: [DIVISIONES]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               division_name:
 *                 type: string
 *                 maxLength: 150
 *                 example: "División de logística"
 *               division_description:
 *                 type: string
 *                 example: "Encargada del control y distribución de suministros"
 *     responses:
 *       201:
 *         description: División creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/DivisionSuccessSchema'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error interno al crear la división
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), divisionController.createDivision);


/**
 * @swagger
 * /divisions/{division_id}:
 *   put:
 *     summary: Actualiza una división existente
 *     description: Permite modificar el nombre o la descripción de una división existente.
 *     tags: [DIVISIONES]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: division_id
 *         in: path
 *         required: true
 *         description: ID de la división que se desea actualizar
 *         schema:
 *           type: integer
 *           example: 3
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               division_name:
 *                 type: string
 *                 maxLength: 150
 *                 example: "División médica"
 *               division_description:
 *                 type: string
 *                 example: "Encargada de gestionar material médico y quirúrgico"
 *     responses:
 *       200:
 *         description: División actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/DivisionSuccessSchema'
 *       400:
 *         description: Parámetros o datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       404:
 *         description: No existe la división con el ID especificado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error interno al actualizar la división
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.put('/:division_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), divisionController.updateDivision);

/**
 * @swagger
 * /divisions/{division_id}:
 *   delete:
 *     summary: Desactiva una división
 *     description: Cambia el estado de una división a inactiva (status = 0) sin eliminarla de la base de datos.
 *     tags: [DIVISIONES]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: division_id
 *         in: path
 *         required: true
 *         description: ID de la división a desactivar
 *         schema:
 *           type: integer
 *           example: 4
 *     responses:
 *       200:
 *         description: División desactivada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/DivisionSuccessSchema'
 *               example:
 *                 success: true
 *                 message: "Se desactivo la division"
 *                 data: []
 *                 errors: []
 *       404:
 *         description: La división no existe o ya está inactiva
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "No existe la division"
 *               data: []
 *               errors: []
 *       500:
 *         description: Error interno al desactivar la división
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "Hubo un error al desactivar la sede"
 *               data: []
 *               errors: ["Error de base de datos"]
 */
router.delete('/:division_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), divisionController.deactivateDivision);

/**
 * @swagger
 * /divisions/{division_id}:
 *   patch:
 *     summary: Activar una división
 *     description: >
 *       Activa una división que se encuentre inactiva (status = 0). 
 *       No se puede activar una división que ya esté activa o que no exista.
 *     tags:
 *       - DIVISIONES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: division_id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *         description: ID de la división a activar.
 *     responses:
 *       200:
 *         description: División activada correctamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Se activo la division"
 *               data: null
 *               errors: []
 *       404:
 *         description: La división no existe o ya está activa.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "No existe la division o ya se encuentra activa"
 *               data: null
 *               errors: []
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para activar divisiones.
 *       500:
 *         description: Error interno del servidor al activar la división.
 *
 * @route PATCH /divisions/{division_id}
 * @access Roles permitidos: Administrador, Encargado de bodega central, Encargado de logistica
 * @middleware authenticateJWT, checkRole
 */
router.patch('/:division_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), divisionController.activateDivision);

module.exports = router;