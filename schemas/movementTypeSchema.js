const Joi = require('joi')

const listMovementTypeSchema = Joi.object({
    active: Joi.string().valid('true'),
    movement_type_id: Joi.number().integer()
});

const baseMovementTypeSchema = Joi.object({
    movement_type: Joi.string().required()
})

module.exports = {listMovementTypeSchema, baseMovementTypeSchema}