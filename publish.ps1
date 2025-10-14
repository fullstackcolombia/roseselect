# Script para publicar el paquete RoseSelector a npm

Write-Host "🌹 Preparando publicación de RoseSelector..." -ForegroundColor Green

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: package.json no encontrado. Ejecuta este script desde el directorio raíz del proyecto." -ForegroundColor Red
    exit 1
}

# Limpiar build anterior
Write-Host "🧹 Limpiando build anterior..." -ForegroundColor Yellow
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist"
}

# Construir la librería
Write-Host "🔨 Construyendo la librería..." -ForegroundColor Yellow
npm run build:lib

# Verificar que el build fue exitoso
if (-not (Test-Path "dist")) {
    Write-Host "❌ Error: El build falló. No se encontró el directorio dist/" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Build completado exitosamente" -ForegroundColor Green
Write-Host ""
Write-Host "📦 Archivos generados:" -ForegroundColor Cyan
Get-ChildItem -Path "dist" | Format-Table Name, Length, LastWriteTime

Write-Host ""
Write-Host "🚀 Para publicar en npm, ejecuta:" -ForegroundColor Green
Write-Host "   npm publish" -ForegroundColor White
Write-Host ""
Write-Host "💡 Recuerda:" -ForegroundColor Yellow
Write-Host "   1. Incrementar la versión en package.json antes de publicar" -ForegroundColor White
Write-Host "   2. Asegurarte de estar autenticado en npm (npm login)" -ForegroundColor White
Write-Host "   3. Verificar que el nombre del paquete esté disponible" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Después de la publicación, el paquete estará disponible en:" -ForegroundColor Green
Write-Host "   https://www.npmjs.com/package/@fullstackcolombia/roseselect" -ForegroundColor Cyan