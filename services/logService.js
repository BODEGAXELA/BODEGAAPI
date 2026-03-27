const { models } = require('../db');
const { logs: Log, users: User } = models;
const logger = require('../utils/logger');

/**
 * @param {Object} req
 * @param {string} action
 * @param {strin} description
 */

async function registerLog(req, action, description){
    try{
        const userId = req.user?.user_id;
        const user = req.user;
        if(!userId){
            logger.warn('Usuario no encontrado');
            return;
        }
        await Log.create({
            log_datetime: new Date(),
            log_action: action,
            log_description: description,
            user_id: userId
        });
        logger.info(`LOG REGISTRADO: ${action} (usuario: ${user.user_id})`);
    }catch(error){
        logger.error("Error al registrar el log", error);
        return
    }
};
module.exports = { registerLog };