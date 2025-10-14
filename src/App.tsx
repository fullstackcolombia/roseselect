import { useState } from 'react'
import RoseSelector from './components/RoseSelector'

function App () {
  const [options, setOptions] = useState<number[]>([])
  return (
    <>
      <div className='bg-gray-100 dark:bg-slate-900 h-screen w-screen flex flex-col items-center justify-center p-4 transition-colors duration-300'>
        <RoseSelector
          setOptions={setOptions}
          initialTheme='light'
          initialInterval={30}
        />
        <pre className='max-w-6xl w-4xl mx-auto border border-gray-300 dark:border-slate-700 rounded-lg p-4 mt-6 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 shadow-md overflow-x-auto'>
          {JSON.stringify({ options }, null, 2)}
        </pre>
      </div>
    </>
  )
}

export default App
