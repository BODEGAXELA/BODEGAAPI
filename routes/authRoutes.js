const express = require('express');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const { authenticateRefresh } = require('../middlewares/refreshMiddleware');
const { authenticateLogout } = require('../middlewares/logoutMiddleware');
const authController = require('../controllers/authController');

const router = express.Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Iniciar sesión de usuario
 *     tags:
 *       - AUTH
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginSchema'
 *     responses:
 *       200:
 *         description: Login exitoso
 *       400:
 *         description: Validación de datos fallida
 *       401:
 *         description: Usuario o contraseña inválidos
 *       500:
 *         description: Error del servidor
 */
router.post('/login', authController.login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refrescar tokens
 *     tags:
 *       - AUTH
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshSchema'
 *     responses:
 *       200:
 *         description: Tokens actualizados
 *       401:
 *         description: Refresh token requerido
 *       403:
 *         description: Refresh token inválido o expirado
 *       500:
 *         description: Error del servidor
 */
router.post('/refresh', authenticateRefresh, authController.refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Cerrar sesión del usuario
 *     tags:
 *       - AUTH
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshSchema'
 *     responses:
 *       200:
 *         description: Logout exitoso
 *       400:
 *         description: Token requerido
 *       500:
 *         description: Error del servidor
 */
router.post('/logout', authenticateLogout, authController.logout);

router.get('/me', authenticateJWT, authController.getMe);

module.exports = router;