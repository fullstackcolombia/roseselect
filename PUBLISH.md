# 📋 Guía de Publicación - RoseSelector

## 🚀 Pasos para publicar en npm

### 1. Preparación previa

1. **Verificar cuenta npm**: Asegúrate de tener una cuenta en [npmjs.com](https://www.npmjs.com)
2. **Login en npm**: Ejecuta `npm login` y autentica tu cuenta
3. **Verificar disponibilidad**: Confirma que el nombre `@fullstackcolombia/roseselect` esté disponible

### 2. Preparar el proyecto

1. **Actualizar versión**: 
   ```bash
   npm version patch   # Para bug fixes
   npm version minor   # Para nuevas características
   npm version major   # Para cambios importantes
   ```

2. **Construir la librería**:
   ```bash
   npm run build:lib
   ```

3. **Verificar archivos generados**:
   - Revisa el directorio `dist/` 
   - Confirma que existen los archivos `.js`, `.d.ts` y source maps

### 3. Publicar

```bash
npm publish
```

### 4. Verificación post-publicación

1. **Verificar en npm**: Visita https://www.npmjs.com/package/@fullstackcolombia/roseselect
2. **Probar instalación**:
   ```bash
   npm install @fullstackcolombia/roseselect
   ```

## 🔧 Scripts útiles

- `npm run build:lib` - Construye la librería para producción
- `npm run dev` - Desarrollo local con hot reload
- `npm run lint` - Verifica código con ESLint

## 📁 Estructura de archivos publicados

```
dist/
├── index.es.js         # Módulo ES
├── index.cjs           # Módulo CommonJS
├── index.umd.js        # Módulo UMD
├── roseselect.css      # Estilos
├── index.d.ts          # Tipos TypeScript
├── components/         # Tipos de componentes
└── *.map              # Source maps
```

## 🌐 Enlaces importantes

- **Repositorio**: https://github.com/fullstackcolombia/roseselect
- **npm package**: https://www.npmjs.com/package/@fullstackcolombia/roseselect
- **Documentación**: Ver README.md
- **Website**: https://fullstackcolombia.com

## 🔄 Versionado

Seguimos [Semantic Versioning](https://semver.org/):

- **MAJOR**: Cambios incompatibles en la API
- **MINOR**: Nueva funcionalidad compatible
- **PATCH**: Bug fixes compatibles

Ejemplo: `1.2.3` → MAJOR.MINOR.PATCH