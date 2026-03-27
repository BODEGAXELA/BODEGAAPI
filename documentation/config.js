const config = require('../config/config');
const userSchemas = require('./modules/userSwagger');
const roleSchemas = require('./modules/roleSwagger');
const authSchemas = require('./modules/authSwagger');
const branchSchemas = require('./modules/branchSwagger');
const responseSchemas = require('./modules/responsesSwagger');
const branchTypeSchema = require('./modules/branchTypeSwagger');
const supplyTypeSchema = require('./modules/suppliesSwagger');
const divisionSchema = require('./modules/divisionSwagger');
const averageSchema = require('./modules/averageSwagger');
const stockSchema = require('./modules/stockSwagger')
const logSchemas = require('./modules/logSwagger');
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Bodegas DDRISS',
      version: '1.0.0',
      description: 'Documentación de la API de usuarios y roles del sistema.',
    },
    servers: [
      {
        url: `${config.protocol}://${config.host}:${config.port}/${config.apiPrefix}`,
      },
    ],
    components: {
      schemas: {
        ...authSchemas,
        ...roleSchemas,
        ...userSchemas,
        ...branchSchemas,
        ...responseSchemas,
        ...branchTypeSchema,
        ...supplyTypeSchema,
        ...divisionSchema,
        ...averageSchema,
        ...stockSchema,
        ...logSchemas
      },
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./routes/*.js'],
};

module.exports = require('swagger-jsdoc')(swaggerOptions);