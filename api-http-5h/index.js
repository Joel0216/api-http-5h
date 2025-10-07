const express = require('express');
const cors = require('cors');
const { randomUUID } = require('crypto');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./swagger');

const app = express();
app.use(cors());
app.use(express.json());

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "API Productos - Documentación"
}));

// Semilla en memoria
let productos = [
  { id: randomUUID(), nombre: "Lapicero", precio: 15.5, stock: 100, activo: true },
  { id: randomUUID(), nombre: "Cuaderno", precio: 45, stock: 50, activo: true },
];

// Utilidades de validación
const isBoolean = v => typeof v === 'boolean';
const isNumber = v => typeof v === 'number' && !Number.isNaN(v);
const validKeys = new Set(['nombre', 'precio', 'stock', 'activo']);

function validarProductoCompleto(body) {
  if (typeof body?.nombre !== 'string' || body.nombre.trim() === '') return 'nombre inválido';
  if (!isNumber(body?.precio) || body.precio < 0) return 'precio inválido';
  if (!isNumber(body?.stock) || body.stock < 0) return 'stock inválido';
  if (!isBoolean(body?.activo)) return 'activo inválido';
  return null;
}

function limpiarPatch(body) {
  const out = {};
  for (const k of Object.keys(body || {})) {
    if (validKeys.has(k)) out[k] = body[k];
  }
  return out;
}

/**
 * @swagger
 * /productos:
 *   get:
 *     summary: Obtener lista de productos
 *     tags: [Productos]
 *     description: Retorna todos los productos. Opcionalmente puede filtrar por precio mínimo, máximo y estado activo.
 *     parameters:
 *       - in: query
 *         name: minPrecio
 *         schema:
 *           type: number
 *         description: Precio mínimo para filtrar
 *         example: 10
 *       - in: query
 *         name: maxPrecio
 *         schema:
 *           type: number
 *         description: Precio máximo para filtrar
 *         example: 50
 *       - in: query
 *         name: activo
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo (true/false)
 *         example: true
 *     responses:
 *       200:
 *         description: Lista de productos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Producto'
 *       400:
 *         description: Parámetros de filtro inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.get('/productos', (req, res) => {
  let out = [...productos];
  const { minPrecio, maxPrecio, activo } = req.query;

  if (minPrecio !== undefined) {
    const n = Number(minPrecio);
    if (Number.isNaN(n)) return res.status(400).json({ error: 'minPrecio debe ser numérico' });
    out = out.filter(p => p.precio >= n);
  }
  if (maxPrecio !== undefined) {
    const n = Number(maxPrecio);
    if (Number.isNaN(n)) return res.status(400).json({ error: 'maxPrecio debe ser numérico' });
    out = out.filter(p => p.precio <= n);
  }
  if (activo !== undefined) {
    if (!['true', 'false'].includes(String(activo))) {
      return res.status(400).json({ error: 'activo debe ser true o false' });
    }
    const b = String(activo) === 'true';
    out = out.filter(p => p.activo === b);
  }
  res.json(out);
});

/**
 * @swagger
 * /productos/{id}:
 *   get:
 *     summary: Obtener producto por ID
 *     tags: [Productos]
 *     description: Retorna un producto específico por su ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del producto
 *         example: 123e4567-e89b-12d3-a456-426614174000
 *     responses:
 *       200:
 *         description: Producto encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.get('/productos/:id', (req, res) => {
  const prod = productos.find(p => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: 'No encontrado' });
  res.json(prod);
});

/**
 * @swagger
 * /productos:
 *   post:
 *     summary: Crear un nuevo producto
 *     tags: [Productos]
 *     description: Crea un nuevo producto. El ID se genera automáticamente. Esta operación NO es idempotente.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductoInput'
 *     responses:
 *       201:
 *         description: Producto creado exitosamente
 *         headers:
 *           Location:
 *             schema:
 *               type: string
 *             description: URL del nuevo recurso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       422:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.post('/productos', (req, res) => {
  const err = validarProductoCompleto(req.body);
  if (err) return res.status(422).json({ error: err });

  const nuevo = {
    id: randomUUID(),
    nombre: req.body.nombre.trim(),
    precio: req.body.precio,
    stock: req.body.stock,
    activo: req.body.activo
  };

  productos.push(nuevo);
  res.status(201)
    .set('Location', `/productos/${nuevo.id}`)
    .json(nuevo);
});

/**
 * @swagger
 * /productos/{id}:
 *   put:
 *     summary: Actualizar o crear producto (upsert)
 *     tags: [Productos]
 *     description: Reemplaza completamente un producto existente o lo crea si no existe. Esta operación ES idempotente.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del producto
 *         example: 123e4567-e89b-12d3-a456-426614174000
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductoInput'
 *     responses:
 *       200:
 *         description: Producto actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       201:
 *         description: Producto creado
 *         headers:
 *           Location:
 *             schema:
 *               type: string
 *             description: URL del nuevo recurso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       422:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.put('/productos/:id', (req, res) => {
  const err = validarProductoCompleto(req.body);
  if (err) return res.status(422).json({ error: err });

  const idx = productos.findIndex(p => p.id === req.params.id);
  const reemplazo = {
    id: req.params.id,
    nombre: req.body.nombre.trim(),
    precio: req.body.precio,
    stock: req.body.stock,
    activo: req.body.activo
  };

  if (idx === -1) {
    productos.push(reemplazo);
    return res.status(201)
      .set('Location', `/productos/${reemplazo.id}`)
      .json(reemplazo);
  } else {
    productos[idx] = reemplazo;
    return res.json(reemplazo);
  }
});

/**
 * @swagger
 * /productos/{id}:
 *   patch:
 *     summary: Actualizar parcialmente un producto
 *     tags: [Productos]
 *     description: Actualiza solo los campos especificados del producto. Solo se permiten las claves válidas (nombre, precio, stock, activo).
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del producto
 *         example: 123e4567-e89b-12d3-a456-426614174000
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductoPatch'
 *     responses:
 *       200:
 *         description: Producto actualizado parcialmente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.patch('/productos/:id', (req, res) => {
  const idx = productos.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'No encontrado' });

  const cambios = limpiarPatch(req.body);
  if ('nombre' in cambios) {
    if (typeof cambios.nombre !== 'string' || cambios.nombre.trim() === '') {
      return res.status(422).json({ error: 'nombre inválido' });
    }
    cambios.nombre = cambios.nombre.trim();
  }
  if ('precio' in cambios && (!isNumber(cambios.precio) || cambios.precio < 0)) {
    return res.status(422).json({ error: 'precio inválido' });
  }
  if ('stock' in cambios && (!isNumber(cambios.stock) || cambios.stock < 0)) {
    return res.status(422).json({ error: 'stock inválido' });
  }
  if ('activo' in cambios && !isBoolean(cambios.activo)) {
    return res.status(422).json({ error: 'activo inválido' });
  }

  productos[idx] = { ...productos[idx], ...cambios };
  res.json(productos[idx]);
});

/**
 * @swagger
 * /productos/{id}:
 *   delete:
 *     summary: Eliminar un producto
 *     tags: [Productos]
 *     description: Elimina un producto por su ID. Esta operación ES idempotente.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del producto
 *         example: 123e4567-e89b-12d3-a456-426614174000
 *     responses:
 *       204:
 *         description: Producto eliminado exitosamente
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.delete('/productos/:id', (req, res) => {
  const lenBefore = productos.length;
  productos = productos.filter(p => p.id !== req.params.id);
  if (productos.length === lenBefore) return res.status(404).json({ error: 'No encontrado' });
  return res.status(204).send();
});

// Manejador de 404 genérico
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejador de errores
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
  console.log(`📚 Documentación Swagger disponible en http://localhost:${PORT}/api-docs`);
});