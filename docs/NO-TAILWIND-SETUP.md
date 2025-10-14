# Guía de Instalación sin Tailwind CSS

Este documento explica cómo usar el componente RoseSelector en proyectos que no tienen Tailwind CSS configurado.

## 🚀 Instalación Rápida

1. **Instala el paquete:**
```bash
npm install @fullstackcolombia/roseselect
```

2. **Importa el componente y usa:**
```tsx
import React, { useState } from 'react';
import { RoseSelector } from '@fullstackcolombia/roseselect';

function App() {
  const [selectedAngles, setSelectedAngles] = useState<number[]>([]);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Mi Aplicación</h1>
      <RoseSelector
        setOptions={setSelectedAngles}
        initialTheme="dark"
        initialInterval={15}
      />
      <p>Ángulos seleccionados: {selectedAngles.join(', ')}°</p>
    </div>
  );
}

export default App;
```

## ✅ ¿Necesito Tailwind CSS?

**NO.** El componente incluye todos los estilos CSS necesarios pre-compilados. Los estilos se importan automáticamente cuando importas el componente.

## 🎨 Estilos Incluidos

El componente incluye:
- ✅ Todos los estilos de layout (flexbox, grid, positioning)
- ✅ Todos los estilos de spacing (margin, padding)
- ✅ Todos los estilos de colores y temas
- ✅ Todas las animaciones y transiciones
- ✅ Responsive design
- ✅ Modo oscuro
- ✅ Estados de hover, focus, disabled

## 🔧 Configuración Manual (Opcional)

Si por alguna razón necesitas importar los estilos manualmente:

```tsx
// Importación manual de estilos
import '@fullstackcolombia/roseselect/dist/roseselect.css';
import { RoseSelector } from '@fullstackcolombia/roseselect';
```

## 📦 Archivos Incluidos

Cuando instalas el paquete, obtienes:
- `index.es.js` - Módulo ES6
- `index.umd.js` - Módulo UMD para browsers
- `roseselect.css` - Estilos pre-compilados
- `index.d.ts` - Tipos TypeScript

## 🌐 Compatibilidad

- ✅ React 18+
- ✅ Proyectos con Vite
- ✅ Proyectos con Webpack
- ✅ Proyectos con Next.js
- ✅ Proyectos sin bundler (CDN)
- ✅ Proyectos con Create React App
- ✅ Proyectos TypeScript y JavaScript

## 🎯 Ejemplo Completo sin Tailwind

```tsx
import React, { useState } from 'react';
import { RoseSelector } from '@fullstackcolombia/roseselect';

const MyApp: React.FC = () => {
  const [windDirections, setWindDirections] = useState<number[]>([]);
  
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f5f5f5',
      padding: '2rem',
      fontFamily: 'Arial, sans-serif'
    }}>
      <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1>Monitor de Direcciones del Viento</h1>
      </header>
      
      <main style={{ 
        maxWidth: '600px', 
        margin: '0 auto',
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <RoseSelector
          setOptions={setWindDirections}
          initialTheme="ocean"
          initialInterval={15}
        />
        
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <h3>Direcciones Seleccionadas:</h3>
          <p style={{ 
            fontSize: '1.2rem', 
            color: '#2563eb',
            fontWeight: 'bold'
          }}>
            {windDirections.length > 0 
              ? `${windDirections.join('°, ')}°` 
              : 'Ninguna seleccionada'
            }
          </p>
        </div>
      </main>
    </div>
  );
};

export default MyApp;
```

## 💡 Notas Importantes

1. **Los estilos son automáticos** - No necesitas configurar nada adicional
2. **Sin conflictos** - Los estilos están encapsulados y no afectarán el resto de tu aplicación
3. **Optimizado** - El CSS está minificado y optimizado para producción
4. **Responsive** - Funciona en todos los tamaños de pantalla
5. **Accesible** - Incluye todos los estados necesarios para accesibilidad