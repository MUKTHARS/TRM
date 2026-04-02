import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Titan Forge Metals API',
      version: '1.0.0',
      description: 'API documentation for Titan Forge Metals Trading Platform',
    },
    servers: [
      {
        url: '/api/v1',
        description: 'Main API server',
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

const swaggerSpec = swaggerJSDoc(options);

export { swaggerUi, swaggerSpec };
