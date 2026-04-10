const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const spec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Phantasmagoria Alumni API',
      version: '1.0.0',
      description: 'Client-agnostic API for alumni profiles, blind bidding, and featured alumnus flow.'
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'SessionToken'
        },
        apiClientToken: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-token'
        }
      }
    }
  },
  apis: ['./src/docs/swaggerPaths.js']
});

function mountSwagger(app) {
  // Keep both paths to preserve backward compatibility with existing notes.
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec));
  app.get('/api/openapi.json', (req, res) => res.json(spec));
}

module.exports = {
  mountSwagger
};
