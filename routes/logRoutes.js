const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const { usernameQuerySchema, branchNameQuerySchema } = require('../schemas/logSchema');

/**
 * @swagger
 * /logs:
 *   get:
 *     summary: Obtener registros de logs del sistema
 *     description: Retorna todos los logs registrados, con opción de filtrar por usuario o sede.
 *     tags:
 *       - LOGS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: username
 *         schema:
 *           $ref: '#/components/schemas/usernameQuerySchema'
 *         description: Filtrar logs por nombre de usuario
 *       - in: query
 *         name: branch_name
 *         schema:
 *           $ref: '#/components/schemas/branchNameQuerySchema'
 *         description: Filtrar logs por nombre de la sede o bodega
 *     responses:
 *       200:
 *         description: Lista de logs obtenida correctamente
 *       400:
 *         description: Error en los parámetros de consulta
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticateJWT, logController.listLogs);

module.exports = router;