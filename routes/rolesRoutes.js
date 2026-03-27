const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');

/**
 * @swagger
 * /roles:
 *   get:
 *     summary: Obtener roles
 *     tags:
 *       - ROLES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: activos
 *         schema:
 *           type: string
 *           enum: ["true"]
 *         description: Filtrar solo roles activos
 *       - in: query
 *         name: role_id
 *         schema:
 *           type: integer
 *           example: 1
 *         description: Filtrar por ID de rol
 *     responses:
 *       200:
 *         description: Lista de roles obtenida correctamente
 */
router.get('/', roleController.listRoles);

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Crear un rol
 *     tags:
 *       - ROLES
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRoleSchema'
 *     responses:
 *       200:
 *         description: Rol creado exitosamente
 */
router.post('/', roleController.createRole);

/**
 * @swagger
 * /roles/{role_id}:
 *   patch:
 *     summary: Actualizar un rol
 *     tags:
 *       - ROLES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/RoleIdParamSchema'
 *         description: ID del rol a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRoleSchema'
 *     responses:
 *       200:
 *         description: Rol actualizado exitosamente
 */
router.patch('/:role_id', roleController.updateRole);

/**
 * @swagger
 * /roles/{role_id}:
 *   delete:
 *     summary: Desactivar un rol
 *     tags:
 *       - ROLES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/RoleIdParamSchema'
 *         description: ID del rol a desactivar
 *     responses:
 *       200:
 *         description: Rol desactivado exitosamente
 */
router.delete('/:role_id', roleController.deactivateRole);
/**
 * @swagger
 * /roles/{role_id}/activate:
 *   patch:
 *     summary: Activar un rol desactivado
 *     tags:
 *       - ROLES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role_id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/RoleIdParamSchema'
 *         description: ID del rol a activar
 *     responses:
 *       200:
 *         description: Rol activado exitosamente
 *       404:
 *         description: Rol no encontrado
 */
router.patch('/:role_id/activate', roleController.activateRole);

module.exports = router;