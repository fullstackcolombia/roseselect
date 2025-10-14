import React, { useState } from 'react'
import { RoseSelector, ThemeType } from '@fullstackcolombia/roseselect'

// Ejemplo de uso básico
export function BasicUsageExample () {
  const [selectedAngles, setSelectedAngles] = useState<number[]>([])

  return (
    <div className='p-8'>
      <h2 className='text-2xl font-bold mb-4'>Ejemplo Básico</h2>
      <RoseSelector
        setOptions={setSelectedAngles}
        initialTheme='light'
        initialInterval={15}
      />
      <div className='mt-4'>
        <p>Ángulos seleccionados: {selectedAngles.join(', ')}°</p>
      </div>
    </div>
  )
}

// Ejemplo con tema dinámico
export function DynamicThemeExample () {
  const [selectedAngles, setSelectedAngles] = useState<number[]>([])
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('dark')

  const themes: ThemeType[] = [
    'light',
    'dark',
    'forest',
    'ocean',
    'sunset',
    'matrix',
    'solarized'
  ]

  return (
    <div className='p-8 min-h-screen bg-slate-900'>
      <h2 className='text-white text-2xl font-bold mb-4'>
        Selector de Tema Dinámico
      </h2>

      <div className='mb-6'>
        <label className='text-white mb-2 block'>Seleccionar tema:</label>
        <select
          value={currentTheme}
          onChange={e => setCurrentTheme(e.target.value as ThemeType)}
          className='bg-slate-700 text-white px-4 py-2 rounded'
        >
          {themes.map(theme => (
            <option key={theme} value={theme}>
              {theme.charAt(0).toUpperCase() + theme.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <RoseSelector
        setOptions={setSelectedAngles}
        initialTheme={currentTheme}
        initialInterval={30}
      />

      <div className='mt-6 text-white'>
        <p>
          Tema actual: <strong>{currentTheme}</strong>
        </p>
        <p>Ángulos seleccionados: {selectedAngles.length}</p>
      </div>
    </div>
  )
}

export default BasicUsageExample
