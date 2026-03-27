const express = require('express');
const router = express.Router();
const stocksController = require('../controllers/stocksController');
const {authenticateJWT} = require('../middlewares/authMiddleware');
const {checkRole} = require('../middlewares/roleMiddleware');


/**
 * @swagger
 * /stocks:
 *   get:
 *     summary: Listar existencias en bodegas
 *     description: Obtiene el listado de existencias (stocks) filtradas opcionalmente por estado, insumo o sucursal.
 *     operationId: listStocks
 *     tags:
 *       - EXISTENCIAS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtrar solo existencias activas (true o false)
 *         example: true
 *       - in: query
 *         name: stock_id
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de existencia
 *         example: 1
 *       - in: query
 *         name: supply_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Filtrar por ID o lista de IDs de insumo
 *         example: [1, 3]
 *       - in: query
 *         name: branch_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Filtrar por ID o lista de IDs de sucursal
 *         example: [1]
 *     responses:
 *       200:
 *         description: Listado de existencias obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StockSuccessResponse'
 *       400:
 *         description: Error en la query (parámetros inválidos)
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
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), stocksController.listStocks);

module.exports = router