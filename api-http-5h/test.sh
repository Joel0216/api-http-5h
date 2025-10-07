#!/bin/bash

BASE_URL="http://localhost:3000"

echo "========================================="
echo "PRUEBAS DE LA API DE PRODUCTOS"
echo "========================================="
echo ""

# 1. Listar todos los productos
echo "1. GET /productos - Listar todos"
curl -X GET $BASE_URL/productos
echo -e "\n\n"

# 2. Filtrar por precio mínimo
echo "2. GET /productos?minPrecio=20 - Filtrar por precio mínimo"
curl -X GET "$BASE_URL/productos?minPrecio=20"
echo -e "\n\n"

# 3. Filtrar por precio máximo
echo "3. GET /productos?maxPrecio=30 - Filtrar por precio máximo"
curl -X GET "$BASE_URL/productos?maxPrecio=30"
echo -e "\n\n"

# 4. Filtrar por activo
echo "4. GET /productos?activo=true - Filtrar activos"
curl -X GET "$BASE_URL/productos?activo=true"
echo -e "\n\n"

# 5. Crear un nuevo producto
echo "5. POST /productos - Crear nuevo producto"
RESPONSE=$(curl -X POST $BASE_URL/productos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Regla","precio":12.5,"stock":20,"activo":true}' \
  -s)
echo $RESPONSE
NEW_ID=$(echo $RESPONSE | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
echo -e "\nID del nuevo producto: $NEW_ID\n\n"

# 6. Obtener producto por ID
echo "6. GET /productos/:id - Obtener detalle"
curl -X GET $BASE_URL/productos/$NEW_ID
echo -e "\n\n"

# 7. Actualizar producto completo (PUT)
echo "7. PUT /productos/:id - Actualización completa"
curl -X PUT $BASE_URL/productos/$NEW_ID \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Regla metálica","precio":18,"stock":25,"activo":true}'
echo -e "\n\n"

# 8. Actualizar parcialmente (PATCH)
echo "8. PATCH /productos/:id - Actualización parcial"
curl -X PATCH $BASE_URL/productos/$NEW_ID \
  -H "Content-Type: application/json" \
  -d '{"precio":19.5}'
echo -e "\n\n"

# 9. Intentar crear con datos inválidos (error 422)
echo "9. POST con datos inválidos - Error esperado"
curl -X POST $BASE_URL/productos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"","precio":-5,"stock":10,"activo":true}'
echo -e "\n\n"

# 10. Intentar obtener producto inexistente (error 404)
echo "10. GET /productos/id-inexistente - Error esperado"
curl -X GET $BASE_URL/productos/id-inexistente
echo -e "\n\n"

# 11. Eliminar producto (DELETE)
echo "11. DELETE /productos/:id - Eliminar producto"
curl -X DELETE $BASE_URL/productos/$NEW_ID -i
echo -e "\n\n"

# 12. Verificar que fue eliminado
echo "12. Verificar eliminación - Error esperado"
curl -X GET $BASE_URL/productos/$NEW_ID
echo -e "\n\n"

# 13. PUT con ID nuevo (upsert - crear)
echo "13. PUT con ID nuevo - Crear nuevo recurso"
NEW_UUID="550e8400-e29b-41d4-a716-446655440000"
curl -X PUT $BASE_URL/productos/$NEW_UUID \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Borrador","precio":5,"stock":100,"activo":true}'
echo -e "\n\n"

echo "========================================="
echo "PRUEBAS COMPLETADAS"
echo "========================================="