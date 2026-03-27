const Joi = require('joi')

const listStocksAverageSchema = Joi.object({
    active: Joi.boolean().truthy('true').falsy('false'),
    stock_id: Joi.number().integer(),
    supply_id: Joi.alternatives().try(
        Joi.number().integer(),
        Joi.array().items(Joi.number().integer())
    ),
    branch_id: Joi.alternatives().try(
        Joi.number().integer(),
        Joi.array().items(Joi.number().integer)
    )
})

module.exports = {listStocksAverageSchema}