const Joi = require('joi');

const detailRequestSchema = Joi.object({
    requested_quantity: Joi.number().integer().required(),
    authorized_quantity: Joi.number().integer().required(),
    supply_id: Joi.number().integer().required()
});

const detailSendRequestSchema = Joi.object({
    requested_quantity: Joi.number().integer().required(),
    supply_id: Joi.number().integer().required()
});

const baseRequestSchema = Joi.object({
    requisition_no : Joi.string().max(150).required(),
    issue_date : Joi.string()
        .required(),
    delivery_date: Joi.string()
        .allow(null),
    status: Joi.string().valid('Enviada','Revisada','Autorizada','Lista para recoger','Completada','Cancelada'),
    branch_receiver_id: Joi.number().integer().required(),
    details: Joi.array().items(detailRequestSchema).required()
});

const sendRequestSchema = Joi.object({
    requisition_no : Joi.string().max(150).required(),
    issue_date : Joi.string()
        .required(),
    delivery_date: Joi.string()
        .optional(),
    status: Joi.string().valid('Enviada','Revisada','Autorizada','Lista para recoger','Completada','Cancelada'),  
    details: Joi.array().items(detailSendRequestSchema).required()
});

const detailAuhtorizeSchema= Joi.object({
    request_detail_id: Joi.number().integer(),
    authorized_quantity: Joi.number().integer()
});
const authorizeSchema = Joi.object({
    details: Joi.array().items(detailAuhtorizeSchema).required()
});

const listRequestSchema = Joi.object({
    request_id: Joi.number().integer().optional(),
    status: Joi.string().valid('Enviada','Revisada','Autorizada','Lista para recoger','Completada','Cancelada'), 
    branch_sender_id: Joi.number().integer().optional(),
    branch_receiver_id: Joi.number().integer().optional(),
    startDate: Joi.string().optional(),
    endDate: Joi.string().optional(),
    bodega_central: Joi.string().valid('true').optional(),
    issue_date: Joi.string().valid('true').optional(),
    receipt_date: Joi.string().valid('true').optional(),
    delivery_date: Joi.string().valid('true').optional()
});


module.exports = {baseRequestSchema,detailRequestSchema, sendRequestSchema, authorizeSchema, listRequestSchema};