const { models, sequelize } = require('../db');
const logger = require('../utils/logger');
const Token = models.tokens;
const { Op } = require('sequelize');

async function deleteExpiredRefreshTokens(dateNow = new Date()) {
  const transaction = await sequelize.transaction();
  try {
    const deleted = await Token.destroy({
      where: {
        expiration: { [Op.lte]: dateNow }
      },
      transaction
    });
    await transaction.commit();
    logger.info(`Se eliminaron ${deleted} refresh tokens expirados`);
    return deleted;
  } catch (err) {
    if (!transaction.finished) await transaction.rollback();
    logger.error('Error al eliminar refresh tokens expirados', err);
    throw err;
  }
}

module.exports = { deleteExpiredRefreshTokens };
