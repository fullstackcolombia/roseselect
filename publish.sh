#!/bin/bash

# Script para publicar el paquete RoseSelector a npm

echo "🌹 Preparando publicación de RoseSelector..."

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json no encontrado. Ejecuta este script desde el directorio raíz del proyecto."
    exit 1
fi

# Limpiar build anterior
echo "🧹 Limpiando build anterior..."
rm -rf dist/

# Construir la librería
echo "🔨 Construyendo la librería..."
npm run build:lib

# Verificar que el build fue exitoso
if [ ! -d "dist" ]; then
    echo "❌ Error: El build falló. No se encontró el directorio dist/"
    exit 1
fi

echo "✅ Build completado exitosamente"
echo ""
echo "📦 Archivos generados:"
ls -la dist/

echo ""
echo "🚀 Para publicar en npm, ejecuta:"
echo "   npm publish"
echo ""
echo "💡 Recuerda:"
echo "   1. Incrementar la versión en package.json antes de publicar"
echo "   2. Asegurarte de estar autenticado en npm (npm login)"
echo "   3. Verificar que el nombre del paquete esté disponible"
echo ""
echo "🌐 Después de la publicación, el paquete estará disponible en:"
echo "   https://www.npmjs.com/package/@fullstackcolombia/roseselect"