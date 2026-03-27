'use strict';
const { models } = require('../db');
const { logs: Log, users: User, branches: Branch } = models;
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../utils/logger');
const { userQuerySchema, branchQuerySchema } = require('../schemas/logSchema');

const listLogs = async (req, res) => {
  const response = new ApiResponse();

  const { error: usernameError, value: usernameValue } = userQuerySchema.validate(req.query);
  const { error: branchError, value: branchValue } = branchQuerySchema.validate(req.query);

  if (usernameError || branchError) {
    return res.status(400).json(
      response.errorResponse('Datos de query inválidos', { usernameError, branchError })
    );
  }

  try {
    const include = [
      {
        model: User,
        as: 'user',
        attributes: ['username','names','last_names'],
        required: true,
        where: usernameValue.user_id ? { user_id: usernameValue.user_id } : undefined,
        include: [
          {
            model: Branch,
            as: 'branch',
            attributes: ['branch_id','branch_name'],
            required: true,
            where: branchValue.branch_id ? { branch_id: branchValue.branch_id } : undefined
          }
        ]
      }
    ];

    const logs = await Log.findAll({
      include,
      order: [['log_datetime', 'DESC']]
    });

    logger.info('Logs obtenidos exitosamente');
    return res.status(200).json(response.successResponse(logs, 'Logs obtenidos exitosamente'));

  } catch (error) {
    logger.error('Error al obtener logs', error);
    return res.status(500).json(response.errorResponse('Error al obtener logs', error));
  }
};

module.exports = { listLogs };