/**
 * Compass rose to select azimuth angles. Renders a placeholder until it mounts: the drawing depends
 * on trigonometry whose last decimals vary between engines, which would break hydration.
 */
import { useEffect, useRef, useState } from 'react'
import ContextMenu from './ContextMenu'
import RoseSelectorInner from './RoseSelectorInner'
import type { ThemeType, TTone } from './types.js'
import {
  colors_simplified,
  themeDetails,
  themePreviewColors
} from './constants'

const TONE_URL =
  'https://cdnjs.cloudflare.com/ajax/libs/tone/14.7.77/Tone.js'

declare global {
  interface Window {
    Tone: TTone
  }
}

export default function RoseSelector ({
  setOptions,
  initialTheme = 'light',
  initialInterval = 15
}: {
  setOptions: (value: number[]) => void
  initialTheme?: ThemeType
  initialInterval?: number
}) {
  const [theme, setTheme] = useState<ThemeType>(initialTheme)
  const [northOffset, setNorthOffset] = useState(0)
  const [azimuthInterval, setAzimuthInterval] =
    useState<number>(initialInterval)
  const [azimuths, setAzimuths] = useState<number[]>([])
  const [checkedState, setCheckedState] = useState<boolean[]>([])
  const [isToneLoaded, setIsToneLoaded] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const sounds = useRef<{
    tick: InstanceType<TTone['MembraneSynth']> | null
    click: InstanceType<TTone['MembraneSynth']> | null
    swoosh: InstanceType<TTone['MembraneSynth']> | null
    clear: InstanceType<TTone['Synth']> | null
    selectAll: InstanceType<TTone['MetalSynth']> | null
    invert: InstanceType<TTone['Synth']> | null
    theme: InstanceType<TTone['Synth']> | null
  } | null>(null)
  const [tooltip, setTooltip] = useState({ visible: false, content: '' })
  const [copyButtonText, setCopyButtonText] = useState('Copy Data')
  const themes = [
    'light',
    'dark',
    'forest',
    'ocean',
    'sunset',
    'matrix',
    'solarized'
  ]
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0 })
  const [displayOptions, setDisplayOptions] = useState({
    radarSweep: true,
    tickMarks: true,
    cardinalPoints: true
  })
  const [fontOption, setFontOption] = useState('sans')

  const currentColors =
    colors_simplified[theme as keyof typeof colors_simplified]

  useEffect(() => {
    const selectedAzimuths = azimuths.filter((_, i) => checkedState[i])
    setOptions(selectedAzimuths)
  }, [azimuths, checkedState, setOptions])

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark')
    document.documentElement.classList.add(theme)

    document.body.classList.remove('font-sans', 'font-serif', 'font-mono')
    document.body.classList.add(`font-${fontOption}`)
  }, [theme, fontOption])

  useEffect(() => {
    setIsMounted(true)
    if (window.Tone) {
      setIsToneLoaded(true)
      return
    }
    // Shared by every instance. If it cannot load, the component works without sound.
    let script = document.querySelector<HTMLScriptElement>(
      `script[src="${TONE_URL}"]`
    )
    if (!script) {
      script = document.createElement('script')
      script.src = TONE_URL
      document.head.appendChild(script)
    }
    const handleLoad = () => setIsToneLoaded(true)
    script.addEventListener('load', handleLoad)
    return () => script.removeEventListener('load', handleLoad)
  }, [])

  const initializeSounds = async () => {
    if (isToneLoaded && !sounds.current) {
      await window.Tone.start()
      // --- Professional Audio Chain: Compressor -> Volume -> Limiter -> Destination ---
      const masterCompressor = new window.Tone.Compressor({
        threshold: -24,
        ratio: 4,
        attack: 0.01,
        release: 0.2
      })
      const masterVolume = new window.Tone.Volume(-6)
      const masterLimiter = new window.Tone.Limiter(-1)
      masterCompressor.chain(
        masterVolume,
        masterLimiter,
        window.Tone.getDestination()
      )

      sounds.current = {
        // Sounds updated as per the guide
        tick: new window.Tone.MembraneSynth({
          volume: -32,
          octaves: 3,
          pitchDecay: 0.02
        }).connect(masterCompressor) as InstanceType<TTone['MembraneSynth']>,
        click: new window.Tone.MembraneSynth({
          volume: -30,
          octaves: 1.5,
          pitchDecay: 0.04
        }).connect(masterCompressor) as InstanceType<TTone['MembraneSynth']>,
        swoosh: new window.Tone.MembraneSynth({
          volume: -30,
          octaves: 1,
          pitchDecay: 0.1
        }).connect(masterCompressor) as InstanceType<TTone['MembraneSynth']>,
        clear: new window.Tone.Synth({
          volume: -10,
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.01, decay: 0.2, release: 0.2 }
        }).connect(masterCompressor) as InstanceType<TTone['Synth']>,

        // Kept original sounds for other actions, connected to the new chain
        selectAll: new window.Tone.MetalSynth({
          volume: -24,
          frequency: 100,
          envelope: { attack: 0.001, decay: 0.1, release: 0.05 },
          harmonicity: 3.1,
          modulationIndex: 16,
          resonance: 2000,
          octaves: 1.5
        }).connect(masterCompressor) as InstanceType<TTone['MetalSynth']>,
        invert: new window.Tone.Synth({
          volume: -15,
          oscillator: { type: 'sine' },
          envelope: { attack: 0.01, decay: 0.1, release: 0.1 }
        }).connect(masterCompressor) as InstanceType<TTone['Synth']>,
        theme: new window.Tone.Synth({
          volume: -18,
          oscillator: { type: 'sine' },
          envelope: { attack: 0.005, decay: 0.1, release: 0.1 }
        }).connect(masterCompressor) as InstanceType<TTone['Synth']>
      }
    }
  }

  const playSound = (soundName: string, note?: string, duration?: string) => {
    if (!isMuted && sounds.current) {
      const sound = sounds.current[soundName as keyof typeof sounds.current]
      if (sound && 'triggerAttackRelease' in sound) {
        if (soundName === 'selectAll') {
          // MetalSynth doesn't need parameters
          ;(sound as InstanceType<TTone['MetalSynth']>).triggerAttackRelease()
        } else if (note && duration) {
          // Other synths need note and duration
          ;(
            sound as
              | InstanceType<TTone['Synth']>
              | InstanceType<TTone['MembraneSynth']>
          ).triggerAttackRelease(note, duration)
        }
      }
    }
  }

  const soundPlayer = {
    tick: () => playSound('tick', 'G4', '32n'),
    click: () => playSound('click', 'G3', '8n')
  }

  const handleThemeChange = (newTheme: string) => {
    if (theme !== newTheme) {
      playSound('theme', 'C4', '16n')
      setTheme(newTheme as typeof theme)
    }
  }

  const handleMuteToggle = () => setIsMuted(prev => !prev)

  useEffect(() => {
    const newAzimuths = Array.from(
      { length: 360 / azimuthInterval },
      (_, i) => i * azimuthInterval
    )
    setAzimuths(newAzimuths)
    setCheckedState(new Array(newAzimuths.length).fill(false))
  }, [azimuthInterval, setAzimuths])

  const handleSelectQuadrant = (quadrant: 'NE' | 'SE' | 'SW' | 'NW') => {
    const ranges = {
      NE: [0, 90],
      SE: [90, 180],
      SW: [180, 270],
      NW: [270, 360]
    }
    const [startAngle, endAngle] = ranges[quadrant]
    const isAnySelected = checkedState.some(
      (isChecked, i) =>
        azimuths[i] >= startAngle && azimuths[i] < endAngle && isChecked
    )
    const shouldSelect = !isAnySelected
    const indices = azimuths
      .map((_, i) => i)
      .filter(i => azimuths[i] >= startAngle && azimuths[i] < endAngle)
    indices.forEach((index, i) => {
      setTimeout(
        () =>
          setCheckedState(prev => [
            ...prev.slice(0, index),
            shouldSelect,
            ...prev.slice(index + 1)
          ]),
        i * 25
      )
    })
    setTimeout(() => playSound('swoosh', 'G1', '8n'), 50)
  }

  const handleClearAll = () => {
    setCheckedState(new Array(azimuths.length).fill(false))
    playSound('clear', 'C4', '8n')
  }
  const handleSelectAll = () => {
    setCheckedState(new Array(azimuths.length).fill(true))
    playSound('selectAll')
  }
  const handleInvertSelection = () => {
    setCheckedState(prevState => prevState.map(c => !c))
    playSound('invert', 'G5', '16n')
  }
  const handleCopyData = () => {
    const selected = azimuths.filter((_, i) => checkedState[i]).join(', ')
    navigator.clipboard.writeText(selected).then(
      () => {
        setCopyButtonText('Copied!')
        setTimeout(() => setCopyButtonText('Copy Data'), 2000)
      },
      () => {
        setCopyButtonText('Error!')
        setTimeout(() => setCopyButtonText('Copy Data'), 2000)
      }
    )
  }

  const totalSelected = checkedState.filter(Boolean).length
  const isAnythingSelected = totalSelected > 0
  const areAllSelected =
    totalSelected === azimuths.length && azimuths.length > 0
  const selectAllTooltipText = areAllSelected
    ? 'Click to clear selection'
    : 'Click to select all'

  const handleRingClickToggle = () => {
    if (areAllSelected) {
      handleClearAll()
    } else {
      handleSelectAll()
    }
  }

  const handleContextMenu = (e: {
    preventDefault: () => void
    clientX: number
    clientY: number
  }) => {
    e.preventDefault()
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY })
  }

  const closeContextMenu = () => setContextMenu({ visible: false, x: 0, y: 0 })

  const contextMenuActions = [
    {
      label: 'Select All',
      icon: (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          width='16'
          height='16'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <path d='M22 11.08V12a10 10 0 1 1-5.93-9.14' />
          <polyline points='22 4 12 14.01 9 11.01'></polyline>
        </svg>
      ),
      onClick: handleSelectAll
    },
    {
      label: 'Invert Selection',
      icon: (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          width='16'
          height='16'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <polyline points='16 3 21 3 21 8' />
          <line x1='4' y1='20' x2='21' y2='3' />
          <polyline points='8 21 3 21 3 16' />
          <line x1='15' y1='15' x2='21' y2='21' />
          <line x1='3' y1='3' x2='9' y2='9' />
        </svg>
      ),
      onClick: handleInvertSelection
    },
    {
      label: copyButtonText,
      icon:
        copyButtonText === 'Copied!' ? (
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='16'
            height='16'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <polyline points='20 6 9 17 4 12'></polyline>
          </svg>
        ) : (
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='16'
            height='16'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <rect x='9' y='9' width='13' height='13' rx='2' ry='2'></rect>
            <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'></path>
          </svg>
        ),
      onClick: handleCopyData,
      disabled: !isAnythingSelected
    },
    {
      label: 'Clear All',
      icon: (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          width='16'
          height='16'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <path d='M3 6h18' />
          <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' />
          <line x1='10' y1='11' x2='10' y2='17' />
          <line x1='14' y1='11' x2='14' y2='17' />
        </svg>
      ),
      onClick: handleClearAll,
      disabled: !isAnythingSelected
    },
    { type: 'separator', label: '' },
    { type: 'groupHeader', label: 'Display Options' },
    {
      type: 'checkbox',
      label: 'Radar Sweep',
      checked: displayOptions.radarSweep,
      onClick: () =>
        setDisplayOptions(prev => ({ ...prev, radarSweep: !prev.radarSweep }))
    },
    { type: 'separator', label: '' },
    {
      label: 'Advanced Settings',
      icon: (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          width='16'
          height='16'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <circle cx='12' cy='12' r='3'></circle>
          <path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z'></path>
        </svg>
      ),
      submenu: [
        {
          type: 'input',
          label: 'Declination',
          icon: (
            <svg
              xmlns='http://www.w3.org/2000/svg'
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <circle cx='12' cy='12' r='10' />
              <path d='M12 2v4M12 18v4M22 12h-4M6 12H2M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M19.07 4.93l-2.83 2.83M7.76 16.24l-2.83 2.83' />
            </svg>
          ),
          value: northOffset,
          onChange: (e: { target: { value: string } }) =>
            setNorthOffset(Number(e.target.value) || 0)
        },
        {
          label: isMuted ? 'Unmute Sounds' : 'Mute Sounds',
          icon: isMuted ? (
            <svg
              xmlns='http://www.w3.org/2000/svg'
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'></polygon>
              <path d='M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07'></path>
            </svg>
          ) : (
            <svg
              xmlns='http://www.w3.org/2000/svg'
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'></polygon>
              <line x1='23' y1='9' x2='17' y2='15'></line>
              <line x1='17' y1='9' x2='23' y2='15'></line>
            </svg>
          ),
          onClick: handleMuteToggle
        },
        {
          label: 'Change Theme',
          icon: (
            <svg
              xmlns='http://www.w3.org/2000/svg'
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M12 2.69l.34.34a10 10 0 0 1 9.32 9.32l.34.34-.34.34a10 10 0 0 1-9.32 9.32l-.34.34-.34-.34a10 10 0 0 1-9.32-9.32l-.34-.34.34-.34a10 10 0 0 1 9.32-9.32Z' />
              <path d='M12 7.85v8.3' />
              <path d='M12 18.26a10 10 0 0 1-7.17-2.93' />
            </svg>
          ),
          submenu: themes.map(t => ({
            label: t.charAt(0).toUpperCase() + t.slice(1),
            icon: (
              <div
                className='w-4 h-4 rounded-full'
                style={{
                  backgroundColor:
                    themePreviewColors[t as keyof typeof themePreviewColors]
                }}
              ></div>
            ),
            onClick: () => handleThemeChange(t)
          }))
        },
        { type: 'separator', label: '' },
        { type: 'groupHeader', label: 'Font Style' },
        {
          type: 'radio',
          label: 'Sans Serif',
          checked: fontOption === 'sans',
          onClick: () => setFontOption('sans')
        },
        {
          type: 'radio',
          label: 'Serif',
          checked: fontOption === 'serif',
          onClick: () => setFontOption('serif')
        },
        {
          type: 'radio',
          label: 'Monospace',
          checked: fontOption === 'mono',
          onClick: () => setFontOption('mono')
        }
      ]
    }
  ]
  return (
    <div className='rose-selector'>
      <div
        className='w-full max-w-lg mx-auto p-6 sm:p-8 transition-colors duration-300'
        onMouseDown={initializeSounds}
      >
        <div className='h-10 mb-4 flex items-center justify-center'>
          {tooltip.visible && (
            <div className='flex items-center gap-2 dark:bg-slate-700-opacity50 text-teal-800 dark:text-teal-300 text-xs font-medium px-4 py-2 rounded-full shadow-inner tooltip-animation border border-teal-200-opacity50 dark:border-slate-600-opacity50'>
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='14'
                height='14'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='2.5'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                <path d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6v1' />
                <path d='m15 5 6 6' />
                <path d='M9 17v-4h4' />
              </svg>
              <span key={tooltip.content} className='tooltip-animation'>
                {tooltip.content}
              </span>
            </div>
          )}
        </div>

        <div
          onContextMenu={handleContextMenu}
          className='w-full max-w-xs mx-auto rounded-full p-2 dark:bg-slate-900-opacity50 transition-colors duration-300'
        >
          {isMounted ? (
            <RoseSelectorInner
              theme={theme}
              azimuths={azimuths}
              checkedState={checkedState}
              setCheckedState={setCheckedState}
              handleSelectQuadrant={handleSelectQuadrant}
              handleSelectAll={handleRingClickToggle}
              size={240}
              interval={azimuthInterval}
              soundPlayer={soundPlayer}
              setTooltip={setTooltip}
              northOffset={northOffset}
              selectAllTooltipText={selectAllTooltipText}
              contextMenuTooltipText={selectAllTooltipText}
              showRadarSweep={displayOptions.radarSweep}
            />
          ) : (
            <div
              style={{ width: 240, height: 240 }}
              className='flex items-center justify-center text-sm text-gray-400 dark:text-slate-500'
            >
              Loading Component...
            </div>
          )}
        </div>

        <div className='flex justify-center items-center mt-6 mb-4'>
          <div
            className='flex p-1 rounded-full transition-colors duration-300'
            style={{
              backgroundColor: currentColors.segmentUnselected,
              boxShadow: `inset 2px 2px 4px ${
                theme === 'dark' || theme === 'matrix'
                  ? 'rgba(0,0,0,0.5)'
                  : 'rgba(0,0,0,0.2)'
              }, inset -2px -2px 4px ${
                theme === 'dark' || theme === 'matrix'
                  ? 'rgba(255,255,255,0.15)'
                  : 'rgba(255,255,255,0.9)'
              }`
            }}
          >
            {[5, 15, 30].map(val => {
              const isActive = azimuthInterval === val
              const { highlight, shadow } =
                themeDetails[theme as keyof typeof themeDetails]

              return (
                <button
                  key={val}
                  onClick={() => {
                    if (!isActive) {
                      setAzimuthInterval(val)
                      playSound('click', 'G3', '8n')
                    }
                  }}
                  onMouseEnter={() =>
                    setTooltip({
                      visible: true,
                      content: `Set interval to ${val}°`
                    })
                  }
                  onMouseLeave={() =>
                    setTooltip({ visible: false, content: '' })
                  }
                  style={{
                    backgroundColor: isActive
                      ? currentColors.segmentSelected
                      : 'transparent',
                    color: isActive
                      ? currentColors.segmentStroke
                      : currentColors.centerText,
                    boxShadow: isActive
                      ? `2px 2px 5px ${shadow}, -2px -2px 5px ${highlight}`
                      : 'none',
                    textShadow: isActive ? `1px 1px 2px ${shadow}` : 'none'
                  }}
                  className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 ease-in-out transform focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-800 focus:ring-teal-500 ${
                    isActive
                      ? 'scale-105'
                      : 'hover:bg-black-5 dark:hover:bg-white-5'
                  }`}
                >
                  {val}°
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <ContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        visible={contextMenu.visible}
        actions={contextMenuActions}
        onClose={closeContextMenu}
      />
    </div>
  )
}
