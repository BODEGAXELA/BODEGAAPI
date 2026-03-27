const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const {checkRole} = require('../middlewares/roleMiddleware');
const  {authenticateTempChange}  = require('../middlewares/authTemp');
/**
 * @swagger
 * /users:
 *   get:
 *     summary: Obtener usuarios
 *     tags:
 *       - USUARIOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: activos
 *         schema:
 *           $ref: '#/components/schemas/ActivosQuerySchema'
 *         description: Filtrar solo usuarios activos
 *       - in: query
 *         name: user_id
 *         schema:
 *           $ref: '#/components/schemas/UserIdQuerySchema'
 *         description: Filtrar por ID de usuario
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida correctamente
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central','Encargado de logistica', 'Encargado de bodega']), userController.listUsers);

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Crear un usuario
 *     tags:
 *       - USUARIOS
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserSchema'
 *     responses:
 *       200:
 *         description: Usuario creado exitosamente
 */
router.post('/',authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central','Encargado de logistica','Encargado de bodega']), userController.createUser);


/**
 * @swagger
 * /users/reset-password/{username}:
 *   post:
 *     summary: Restablecer contraseña de un usuario
 *     tags:
 *       - USUARIOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/UsernameParamSchema'
 *         description: Nombre de usuario
 *     responses:
 *       200:
 *         description: Contraseña restablecida exitosamente
 */
router.post('/reset-password/:username',authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica','Encargado de bodega']), userController.resetPassword);

/**
 * @swagger
 * /users/change-password:
 *   patch:
 *     summary: Cambiar la contraseña del usuario autenticado
 *     tags:
 *       - USUARIOS
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordSchema'
 *     responses:
 *       200:
 *         description: Contraseña cambiada exitosamente
 */

router.patch('/change-password', authenticateTempChange, userController.changePassword);


/**
 * @swagger
 * /users/{user_id}:
 *   patch:
 *     summary: Actualizar un usuario
 *     tags:
 *       - USUARIOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/UserIdParamSchema'
 *         description: ID del usuario a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUserSchema'
 *     responses:
 *       200:
 *         description: Usuario actualizado exitosamente
 */
router.patch('/:user_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega']), userController.updateUser);
/**
 * @swagger
 * /users/{user_id}/activate:
 *   patch:
 *     summary: Activar un usuario desactivado
 *     tags:
 *       - USUARIOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/UserIdParamSchema'
 *         description: ID del usuario a activar
 *     responses:
 *       200:
 *         description: Usuario activado exitosamente
 */
router.patch('/:user_id/activate', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central','Encargaso de logistica', 'Encargado de bodega']),userController.activateUser);

/**
 * @swagger
 * /users/{user_id}:
 *   delete:
 *     summary: Desactivar un usuario
 *     tags:
 *       - USUARIOS
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/UserIdParamSchema'
 *         description: ID del usuario a desactivar
 *     responses:
 *       200:
 *         description: Usuario desactivado exitosamente
 */
router.delete('/:user_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central','Encargado de logistica', 'Encargado de bodega']),userController.deactivateUser);


module.exports = router;