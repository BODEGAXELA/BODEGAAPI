const express = require('express');
const router = express.Router();
const demandAverageController = require('../controllers/demandAverageController')
const { authenticateJWT } = require('../middlewares/authMiddleware');
const { checkRole }= require('../middlewares/roleMiddleware');

/**
 * @swagger
 * /averages:
 *   get:
 *     summary: Listar promedios de demanda
 *     description: Obtiene una lista de promedios registrados. Permite filtrar por estado, ID de promedio, insumo o sede.
 *     tags: [PROMEDIO DE DEMANDA]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: activos
 *         in: query
 *         description: Filtra promedios activos (true)
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: average_id
 *         in: query
 *         description: ID del promedio a consultar
 *         required: false
 *         schema:
 *           type: integer
 *           example: 2
 *       - name: supply_id
 *         in: query
 *         description: ID o lista de IDs de insumos relacionados
 *         required: false
 *         schema:
 *           oneOf:
 *             - type: integer
 *               example: 1
 *             - type: array
 *               items:
 *                 type: integer
 *               example: [1, 2, 3]
 *       - name: branch_id
 *         in: query
 *         description: ID o lista de IDs de sedes relacionadas
 *         required: false
 *         schema:
 *           oneOf:
 *             - type: integer
 *               example: 1
 *             - type: array
 *               items:
 *                 type: integer
 *               example: [1, 2]
 *     responses:
 *       200:
 *         description: Lista de promedios obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AverageSuccessResponse'
 *               example:
 *                 success: true
 *                 message: "Lista de promedios"
 *                 data:
 *                   - average_id: 1
 *                     average: "30.00"
 *                     estado: true
 *                     supply_id: 1
 *                     branch_id: 1
 *                     createdAt: "2025-10-07T06:57:30.000Z"
 *                     updatedAt: "2025-10-07T06:58:16.000Z"
 *                     supply:
 *                       supply_code: "ABC-100"
 *                       supply_name: "Insumo de prueba 1"
 *                       supply_description: "Insumo ingresado en desarrollo editado como prueba"
 *                     branch:
 *                       branch_name: "Distrito de prueba editada 2"
 *                 errors: []
 *       400:
 *         description: Error en los parámetros de consulta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "Error en la query"
 *               data: []
 *               errors: ["Parametro inválido"]
 *       500:
 *         description: Error interno al listar los promedios
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "Hubo un error al listar"
 *               data: []
 *               errors: ["Error interno del servidor"]
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), demandAverageController.listAverages);
router.get('/automatic', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), demandAverageController.automaticAverage);
router.post('/automatic', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), demandAverageController.createAutomaticAverage);


/**
 * @swagger
 * /averages:
 *   post:
 *     summary: Crear un nuevo promedio de demanda
 *     description: Crea un nuevo registro de promedio de demanda para un insumo y una sede. Si ya existe un promedio activo para esa combinación, se debe usar la ruta `/replace` para reemplazarlo.
 *     tags: [PROMEDIO DE DEMANDA]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Datos necesarios para crear un promedio.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - supply_id
 *               - branch_id
 *               - average
 *             properties:
 *               supply_id:
 *                 type: integer
 *                 description: ID del insumo al que pertenece el promedio.
 *                 example: 1
 *               branch_id:
 *                 type: integer
 *                 description: ID de la sede o sucursal donde se calcula el promedio.
 *                 example: 2
 *               average:
 *                 type: number
 *                 format: float
 *                 description: Valor del promedio calculado.
 *                 example: 35.50
 *     responses:
 *       200:
 *         description: Promedio creado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AverageSuccessResponse'
 *             example:
 *               success: true
 *               message: "Se creo el promedio exitosamente"
 *               data:
 *                 average_id: 7
 *                 average: "35.50"
 *                 estado: true
 *                 supply_id: 1
 *                 branch_id: 2
 *                 createdAt: "2025-10-09T03:00:00.000Z"
 *                 updatedAt: "2025-10-09T03:00:00.000Z"
 *                 supply:
 *                   supply_code: "INS-100"
 *                   supply_name: "Insumo de prueba"
 *                   supply_description: "Material de referencia médica"
 *                 branch:
 *                   branch_name: "Bodega Central"
 *               errors: []
 *       400:
 *         description: Error en los datos enviados o ya existe un promedio para ese insumo/sede.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             examples:
 *               invalidData:
 *                 summary: Datos inválidos
 *                 value:
 *                   success: false
 *                   message: "Datos invalidos"
 *                   data: []
 *                   errors: ["El campo average es obligatorio"]
 *               existingAverage:
 *                 summary: Ya existe un promedio activo
 *                 value:
 *                   success: false
 *                   message: "Ya existe un promedio para este insumo y sede, puede ser reemplazado si se desea"
 *                   data: []
 *                   errors: []
 *       500:
 *         description: Error interno al crear el promedio.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "Hubo un error al crear el promedio"
 *               data: []
 *               errors: ["Error en la base de datos"]
 */
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), demandAverageController.createOrReplaceAverageBranch1 );

/**
 * @swagger
 * /averages/replace:
 *   post:
 *     summary: Reemplazar un promedio existente
 *     description: Desactiva el promedio activo de un insumo en una sede y crea uno nuevo con los datos proporcionados.
 *     tags: [PROMEDIO DE DEMANDA]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Datos del promedio a crear
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - supply_id
 *               - branch_id
 *               - average
 *             properties:
 *               supply_id:
 *                 type: integer
 *                 example: 1
 *               branch_id:
 *                 type: integer
 *                 example: 1
 *               average:
 *                 type: number
 *                 format: float
 *                 example: 35.50
 *     responses:
 *       200:
 *         description: Promedio reemplazado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AverageSuccessResponse'
 *               example:
 *                 success: true
 *                 message: "Se reemplazo el promedio"
 *                 data:
 *                   average_id: 4
 *                   average: "35.50"
 *                   estado: true
 *                   supply_id: 1
 *                   branch_id: 1
 *                   createdAt: "2025-10-09T01:30:00.000Z"
 *                   updatedAt: "2025-10-09T01:30:00.000Z"
 *                   supply:
 *                     supply_code: "ABC-100"
 *                     supply_name: "Insumo de prueba 1"
 *                     supply_description: "Insumo ingresado en desarrollo editado como prueba"
 *                   branch:
 *                     branch_name: "Distrito de prueba editada 2"
 *                 errors: []
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "Datos invalidos"
 *               data: []
 *               errors: ["El campo supply_id es obligatorio"]
 *       404:
 *         description: Promedio no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "No se encuentra el promedio"
 *               data: []
 *               errors: []
 *       500:
 *         description: Error interno al crear el promedio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchemaSchema'
 *             example:
 *               success: false
 *               message: "Hubo un error al crear el promedio"
 *               data: []
 *               errors: ["Error interno del servidor"]
 */
router.post('/replace', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), demandAverageController.deactivateAndCreateAverage);


/**
 * @swagger
 * /averages/{average_id}:
 *   delete:
 *     summary: Desactivar un promedio
 *     description: Desactiva (sin eliminar) un promedio existente en la base de datos, cambiando su estado a inactivo.
 *     tags: [PROMEDIO DE DEMANDA]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: average_id
 *         in: path
 *         required: true
 *         description: ID del promedio que se desea desactivar
 *         schema:
 *           type: integer
 *           example: 5
 *     responses:
 *       200:
 *         description: Promedio desactivado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponseSchema'
 *             example:
 *               success: true
 *               message: "Se desactivó el promedio"
 *               data: []
 *               errors: []
 *       404:
 *         description: No se encontró el promedio activo con el ID proporcionado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "No se encontró el promedio"
 *               data: []
 *               errors: []
 *       500:
 *         description: Error interno al desactivar el promedio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *             example:
 *               success: false
 *               message: "No se pudo desactivar el promedio"
 *               data: []
 *               errors: ["Error interno del servidor"]
 */
router.delete('/:average_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), demandAverageController.deactivateAverage);

module.exports = router