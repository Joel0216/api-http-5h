const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Productos - CRUD Completo',
      version: '1.0.0',
      description: 'API RESTful para gestionar productos con operaciones CRUD completas, validaciones y filtros.',
      contact: {
        name: 'Soporte API',
        email: 'soporte@ejemplo.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desarrollo'
      }
    ],
    tags: [
      {
        name: 'Productos',
        description: 'Operaciones CRUD para productos'
      }
    ],
    components: {
      schemas: {
        Producto: {
          type: 'object',
          required: ['nombre', 'precio', 'stock', 'activo'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'ID único generado automáticamente',
              example: '123e4567-e89b-12d3-a456-426614174000'
            },
            nombre: {
              type: 'string',
              description: 'Nombre del producto',
              example: 'Lapicero'
            },
            precio: {
              type: 'number',
              format: 'float',
              minimum: 0,
              description: 'Precio del producto (debe ser >= 0)',
              example: 15.5
            },
            stock: {
              type: 'integer',
              minimum: 0,
              description: 'Cantidad en inventario (debe ser >= 0)',
              example: 100
            },
            activo: {
              type: 'boolean',
              description: 'Estado del producto',
              example: true
            }
          }
        },
        ProductoInput: {
          type: 'object',
          required: ['nombre', 'precio', 'stock', 'activo'],
          properties: {
            nombre: {
              type: 'string',
              description: 'Nombre del producto',
              example: 'Cuaderno'
            },
            precio: {
              type: 'number',
              format: 'float',
              minimum: 0,
              description: 'Precio del producto',
              example: 45.0
            },
            stock: {
              type: 'integer',
              minimum: 0,
              description: 'Cantidad en inventario',
              example: 50
            },
            activo: {
              type: 'boolean',
              description: 'Estado del producto',
              example: true
            }
          }
        },
        ProductoPatch: {
          type: 'object',
          properties: {
            nombre: {
              type: 'string',
              description: 'Nombre del producto',
              example: 'Cuaderno Universitario'
            },
            precio: {
              type: 'number',
              format: 'float',
              minimum: 0,
              description: 'Precio del producto',
              example: 48.5
            },
            stock: {
              type: 'integer',
              minimum: 0,
              description: 'Cantidad en inventario',
              example: 45
            },
            activo: {
              type: 'boolean',
              description: 'Estado del producto',
              example: false
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Mensaje de error',
              example: 'No encontrado'
            }
          }
        }
      }
    }
  },
  apis: ['./index.js']
};

const specs = swaggerJsdoc(options);

module.exports = specs;