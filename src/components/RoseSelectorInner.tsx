import { useEffect, useRef, useState } from 'react'
import {
  center,
  centerRadius,
  colors,
  radius,
  ranges,
  segmentInnerRadius,
  size
} from './constants'
import type {
  Coordinates,
  QuadrantType,
  SegmentProps,
  ThemeType,
  TTooltip
} from './types'

type RoseSelectorInnerProps = {
  checkedState: boolean[]
  setCheckedState: React.Dispatch<React.SetStateAction<boolean[]>>
  azimuths: number[]
  handleSelectQuadrant: (quadrant: QuadrantType) => void
  handleSelectAll: () => void
  size: number
  interval: number
  soundPlayer: { tick: () => void; click: () => void }
  setTooltip: React.Dispatch<React.SetStateAction<TTooltip>>
  northOffset: number
  theme: ThemeType
  selectAllTooltipText: string
  contextMenuTooltipText: string | null
  showRadarSweep: boolean
}

export default function RoseSelectorInner ({
  checkedState = [],
  setCheckedState = () => {},
  azimuths = [],
  handleSelectQuadrant = () => {},
  handleSelectAll = () => {},
  interval = 15,
  soundPlayer,
  setTooltip,
  northOffset = 0,
  theme = 'light',
  selectAllTooltipText = 'Click to select all',
  contextMenuTooltipText = 'Right-click for more options',
  showRadarSweep = true
}: RoseSelectorInnerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [hoveredAzimuth, setHoveredAzimuth] = useState<number | null>(null)
  // This variable is used for visual feedback when hovering over quadrants
  const [isHoveringQuadrant, setIsHoveringQuadrant] = useState(false)
  const [isHoveringSelectAll, setIsHoveringSelectAll] = useState(false)
  const lastHoveredAzimuth = useRef<number | null>(null)
  const currentColors = colors[theme]

  // --- State for central text animation ---
  const [textKey, setTextKey] = useState(0)
  const totalSelected = checkedState.filter(Boolean).length

  useEffect(() => {
    setTextKey(prevKey => prevKey + 1)
  }, [totalSelected])

  const getSVGCoordinates = (
    event: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent
  ): Coordinates | null => {
    if (!svgRef.current) return null
    const rect = svgRef.current.getBoundingClientRect()
    const clientX =
      'clientX' in event ? event.clientX : event.touches?.[0]?.clientX
    const clientY =
      'clientY' in event ? event.clientY : event.touches?.[0]?.clientY
    if (clientX === undefined || clientY === undefined) return null
    const scaleX = size / rect.width
    const scaleY = size / rect.height
    const svgX = (clientX - rect.left) * scaleX
    const svgY = (clientY - rect.top) * scaleY
    return { x: svgX, y: svgY }
  }

  const getAngleFromCoords = (coords: Coordinates): number => {
    const x = coords.x - center
    const y = coords.y - center
    const mathRad = Math.atan2(-y, x)
    const mathDeg = mathRad * (180 / Math.PI)
    return (450 - mathDeg) % 360
  }

  const updateSegments = (angle: number, isToggle: boolean): void => {
    const logicalAngle = (angle - northOffset + 360) % 360
    const index = Math.floor(logicalAngle / interval)

    if (index >= 0 && index < azimuths.length) {
      const newCheckedState = [...checkedState]
      const previousState = newCheckedState[index]
      if (isToggle) {
        newCheckedState[index] = !newCheckedState[index]
      } else if (!newCheckedState[index]) {
        newCheckedState[index] = true
      }
      if (newCheckedState[index] !== previousState) {
        soundPlayer.click()
      }
      setCheckedState(newCheckedState)
    }
  }

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    if ('button' in e && e.button !== 0) return // Ignore right-clicks for selection
    if (e.target instanceof Element) {
      if (e.target.closest('.interval-menu-item')) return
      if (e.target.tagName === 'path' && e.target.closest('.quadrant-group'))
        return
    }
    const coords = getSVGCoordinates(e)
    if (!coords) return
    const x = coords.x - center
    const y = coords.y - center
    const distanceFromCenter = Math.sqrt(x * x + y * y)
    if (distanceFromCenter < segmentInnerRadius) return
    setIsDragging(true)
    updateSegments(getAngleFromCoords(coords), true)
  }

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    const coords = getSVGCoordinates(e)
    if (!coords) return

    const x = coords.x - center
    const y = coords.y - center
    const distanceFromCenter = Math.sqrt(x * x + y * y)

    const isOverSegmentArea =
      distanceFromCenter > segmentInnerRadius && distanceFromCenter <= radius
    const isOverQuadrantArea =
      distanceFromCenter > radius && distanceFromCenter <= radius + 25
    const isOverSelectAllRing =
      distanceFromCenter > centerRadius &&
      distanceFromCenter <= segmentInnerRadius

    let newTooltip = { visible: false, content: '' }
    setHoveredAzimuth(null)
    setIsHoveringQuadrant(false)

    if (isOverSegmentArea) {
      const rawAngle = getAngleFromCoords(coords)
      const logicalAngle = (rawAngle - northOffset + 360) % 360
      const index = Math.floor(logicalAngle / interval)
      const currentAzimuth = azimuths[index]

      if (currentAzimuth !== undefined) {
        setHoveredAzimuth(currentAzimuth)
        const actionText = checkedState[index] ? 'Deselect' : 'Select'
        newTooltip = {
          visible: true,
          content: `Click to ${actionText} ${currentAzimuth}°`
        }

        if (lastHoveredAzimuth.current !== currentAzimuth) {
          soundPlayer.tick()
          lastHoveredAzimuth.current = currentAzimuth
        }
      }
      if (isDragging) {
        updateSegments(rawAngle, false)
      }
    } else if (isOverQuadrantArea) {
      const rawAngle = getAngleFromCoords(coords)
      const logicalAngle = (rawAngle - northOffset + 360) % 360
      let quadrantName = 'Northwest'
      if (logicalAngle >= 0 && logicalAngle < 90) quadrantName = 'Northeast'
      else if (logicalAngle >= 90 && logicalAngle < 180)
        quadrantName = 'Southeast'
      else if (logicalAngle >= 180 && logicalAngle < 270)
        quadrantName = 'Southwest'

      const [startAngle, endAngle] = ranges[quadrantName]
      const isAnySelectedInQuadrant = checkedState.some((isChecked, i) => {
        const azimuth = azimuths[i]
        return isChecked && azimuth >= startAngle && azimuth < endAngle
      })
      const actionText = isAnySelectedInQuadrant ? 'Deselect' : 'Select'
      newTooltip = {
        visible: true,
        content: `Click to ${actionText} ${quadrantName} Quadrant`
      }

      setIsHoveringQuadrant(true)
      lastHoveredAzimuth.current = null
    } else if (isOverSelectAllRing) {
      newTooltip = { visible: true, content: selectAllTooltipText }
      lastHoveredAzimuth.current = null
    } else {
      lastHoveredAzimuth.current = null
      newTooltip = { visible: true, content: contextMenuTooltipText ?? '' }
    }
    setTooltip(newTooltip)
  }

  const handleMouseUp = () => setIsDragging(false)
  const handleMouseLeave = () => {
    setIsDragging(false)
    setHoveredAzimuth(null)
    setIsHoveringQuadrant(false)
    lastHoveredAzimuth.current = null
    setTooltip({ visible: false, content: '' })
  }

  useEffect(() => {
    const mouseUpHandler = () => setIsDragging(false)
    window.addEventListener('mouseup', mouseUpHandler)
    window.addEventListener('touchend', mouseUpHandler)
    return () => {
      window.removeEventListener('mouseup', mouseUpHandler)
      window.removeEventListener('touchend', mouseUpHandler)
    }
  }, [])

  const Segment: React.FC<SegmentProps> = ({ index, azimuth }) => {
    const innerRadius = segmentInnerRadius
    const startAngle = index * interval - 90
    const endAngle = (index + 1) * interval - 90

    const startOuter = {
      x: center + radius * Math.cos((startAngle * Math.PI) / 180),
      y: center + radius * Math.sin((startAngle * Math.PI) / 180)
    }
    const endOuter = {
      x: center + radius * Math.cos((endAngle * Math.PI) / 180),
      y: center + radius * Math.sin((endAngle * Math.PI) / 180)
    }
    const startInner = {
      x: center + innerRadius * Math.cos((startAngle * Math.PI) / 180),
      y: center + innerRadius * Math.sin((startAngle * Math.PI) / 180)
    }
    const endInner = {
      x: center + innerRadius * Math.cos((endAngle * Math.PI) / 180),
      y: center + innerRadius * Math.sin((endAngle * Math.PI) / 180)
    }

    const largeArcFlag = interval > 180 ? 1 : 0
    const d = `M ${startOuter.x} ${startOuter.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endOuter.x} ${endOuter.y} L ${endInner.x} ${endInner.y} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${startInner.x} ${startInner.y} Z`

    const isHovered = hoveredAzimuth === azimuth
    const fill = isHovered
      ? currentColors.segmentHover
      : checkedState[index]
      ? currentColors.segmentSelected
      : currentColors.segmentUnselected

    return (
      <path
        d={d}
        fill={fill}
        stroke={currentColors.segmentStroke}
        strokeWidth={2}
        className='transition-all duration-100'
      />
    )
  }

  const scannerArc = (r: number, start: number, end: number): string => {
    const startPoint = {
      x: center + r * Math.cos((start * Math.PI) / 180),
      y: center + r * Math.sin((start * Math.PI) / 180)
    }
    const endPoint = {
      x: center + r * Math.cos((end * Math.PI) / 180),
      y: center + r * Math.sin((end * Math.PI) / 180)
    }
    return `M ${center},${center} L ${startPoint.x},${startPoint.y} A ${r},${r} 0 0,1 ${endPoint.x},${endPoint.y} Z`
  }
  const scannerPathD = scannerArc(radius + 25, -90, 0)
  return (
    <svg
      ref={svgRef}
      width='100%'
      height='100%'
      viewBox={`0 0 ${size} ${size}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleMouseDown}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
      className='select-none touch-none'
    >
      <defs>
        <linearGradient id='skyGradient' gradientTransform='rotate(45)'>
          <stop offset='0%' stopColor={currentColors.skyGradientStart} />
          <stop offset='50%' stopColor={currentColors.skyGradientMid} />
          <stop offset='100%' stopColor={currentColors.skyGradientStart} />
          <animateTransform
            attributeName='gradientTransform'
            type='rotate'
            from='45 .5 .5'
            to='405 .5 .5'
            dur='20s'
            repeatCount='indefinite'
          />
        </linearGradient>
        <radialGradient
          id='centerGradient'
          cx='50%'
          cy='50%'
          r='50%'
          fx='50%'
          fy='50%'
        >
          <stop offset='0%' stopColor={currentColors.centerGradientStart} />
          <stop offset='85%' stopColor={currentColors.centerGradientMid} />
          <stop offset='100%' stopColor={currentColors.centerGradientEnd} />
        </radialGradient>
        <radialGradient id='scannerGradient' cx='50%' cy='50%' r='50%'>
          <stop offset='20%' stopColor='#14b8a6' stopOpacity='0.2' />
          <stop offset='100%' stopColor='#14b8a6' stopOpacity='0' />
        </radialGradient>
        <style>
          {`
                        @keyframes radar-sweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                        .radar-sweep-animation { animation: radar-sweep 10s linear infinite; transform-origin: center; }
                        @keyframes pulse-glow { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
                        .quadrant-group:hover path { animation: pulse-glow 1.8s infinite ease-in-out; }
                        @keyframes text-pop { 0% { transform: scale(0.8); opacity: 0.5; } 80% { transform: scale(1.05); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
                        .text-pop-animation { animation: text-pop 0.3s ease-out; transform-origin: center; }
                        @keyframes tooltip-fade-in { from { opacity: 0; transform: translateY(5px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
                        .tooltip-animation { animation: tooltip-fade-in 0.15s ease-out; transform-origin: bottom; }
                        @keyframes context-menu-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
                        .context-menu-animation { animation: context-menu-in 0.1s ease-out; transform-origin: top left; }
                    `}
        </style>
      </defs>

      <circle
        cx={center}
        cy={center}
        r={radius + 25}
        fill='url(#skyGradient)'
      />
      {showRadarSweep && (
        <g className='radar-sweep-animation pointer-events-none'>
          <path d={scannerPathD} fill='url(#scannerGradient)' />
        </g>
      )}

      <g
        transform={`rotate(${northOffset} ${center} ${center})`}
        style={{ transition: 'transform 0.5s ease-out' }}
      >
        {[
          { quadrant: 'NE' as QuadrantType, start: 0, end: 90 },
          { quadrant: 'SE' as QuadrantType, start: 90, end: 180 },
          { quadrant: 'SW' as QuadrantType, start: 180, end: 270 },
          { quadrant: 'NW' as QuadrantType, start: 270, end: 360 }
        ].map(({ quadrant, start, end }) => {
          const outerRadius = radius + 25
          const d = `M ${center},${center} L ${
            center + outerRadius * Math.cos(((start - 90) * Math.PI) / 180)
          },${
            center + outerRadius * Math.sin(((start - 90) * Math.PI) / 180)
          } A ${outerRadius},${outerRadius} 0 0,1 ${
            center + outerRadius * Math.cos(((end - 90) * Math.PI) / 180)
          },${center + outerRadius * Math.sin(((end - 90) * Math.PI) / 180)} Z`
          return (
            <g
              key={quadrant}
              onClick={() => handleSelectQuadrant(quadrant)}
              className='cursor-pointer group quadrant-group'
            >
              <path
                d={d}
                className='fill-transparent group-hover:fill-teal-500/20 transition-colors duration-200'
              />
            </g>
          )
        })}

        <g className='pointer-events-none opacity-40'>
          <line
            x1={center}
            y1='0'
            x2={center}
            y2={size}
            stroke={currentColors.tick}
            strokeWidth='0.5'
          />
          <line
            x1='0'
            y1={center}
            x2={size}
            y2={center}
            stroke={currentColors.tick}
            strokeWidth='0.5'
          />
        </g>

        {/* --- Outer Ring Bezel --- */}
        <circle
          cx={center}
          cy={center}
          r={radius + 0.5}
          fill='none'
          stroke={theme === 'light' ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.4)'}
          strokeWidth='1'
        />
        <circle
          cx={center}
          cy={center}
          r={radius - 0.5}
          fill='none'
          stroke={
            theme === 'light'
              ? 'rgba(255,255,255,0.7)'
              : 'rgba(255,255,255,0.2)'
          }
          strokeWidth='1'
        />

        <g
          className={`transition-opacity duration-300 pointer-events-none ${
            isDragging ? 'opacity-20' : 'opacity-60'
          }`}
        >
          {Array.from({ length: 360 / 5 }).map((_, index) => {
            const angle = index * 5 - 90
            const isMajorTick = (index * 5) % 30 === 0
            const tickStartRadius = segmentInnerRadius
            const tickEndRadius = isMajorTick
              ? radius - 6
              : (index * 5) % 15 === 0
              ? radius - 9
              : radius - 11
            const start = {
              x: center + tickStartRadius * Math.cos((angle * Math.PI) / 180),
              y: center + tickStartRadius * Math.sin((angle * Math.PI) / 180)
            }
            const end = {
              x: center + tickEndRadius * Math.cos((angle * Math.PI) / 180),
              y: center + tickEndRadius * Math.sin((angle * Math.PI) / 180)
            }
            return (
              <line
                key={`tick-${index}`}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke={currentColors.tick}
                strokeWidth={isMajorTick ? 1 : 0.5}
              />
            )
          })}
        </g>

        {azimuths.map((azimuth, index) => (
          <Segment
            key={`${azimuth}-${interval}`}
            index={index}
            azimuth={azimuth}
          />
        ))}

        <g
          className={`transition-opacity duration-300 ${
            isDragging ? 'opacity-50' : 'opacity-100'
          }`}
        >
          {['N', 'E', 'S', 'W'].map((dir, i) => {
            const angle = i * 90 - 90
            const textX =
              center + (radius + 45) * Math.cos((angle * Math.PI) / 180)
            const textY =
              center + (radius + 45) * Math.sin((angle * Math.PI) / 180)
            return (
              <text
                key={dir}
                x={textX}
                y={textY}
                dy='.35em'
                textAnchor='middle'
                fontSize='11'
                fill={currentColors.cardinalText}
                fontWeight='bold'
                className='pointer-events-none'
                transform={`rotate(${-northOffset} ${textX} ${textY})`}
              >
                {dir}
              </text>
            )
          })}
          {azimuths.map((azimuth, index) => {
            if (azimuth % 30 !== 0) return null
            const angle = index * interval - 90
            const textX =
              center + (radius + 12) * Math.cos((angle * Math.PI) / 180)
            const textY =
              center + (radius + 12) * Math.sin((angle * Math.PI) / 180)
            return (
              <g key={`label-${azimuth}`} className='pointer-events-none'>
                <text
                  x={textX}
                  y={textY}
                  dy='0.35em'
                  textAnchor='middle'
                  fontSize='9'
                  fill={currentColors.degreeText}
                  transform={`rotate(${-northOffset} ${textX} ${textY})`}
                >
                  {azimuth}°
                </text>
              </g>
            )
          })}
        </g>
      </g>

      {/* --- Select All Ring (with hover effect) --- */}
      <circle
        cx={center}
        cy={center}
        r={segmentInnerRadius}
        fill={
          isHoveringSelectAll
            ? currentColors.segmentHover
            : currentColors.segmentUnselected
        }
        stroke={currentColors.centerBezelStroke}
        strokeWidth='1'
        onClick={handleSelectAll}
        onMouseEnter={() => setIsHoveringSelectAll(true)}
        onMouseLeave={() => setIsHoveringSelectAll(false)}
        className='cursor-pointer transition-colors duration-200'
      />

      <circle
        cx={center}
        cy={center}
        r={centerRadius}
        fill='url(#centerGradient)'
        stroke={currentColors.centerBezelStroke}
        strokeWidth='1'
        className='pointer-events-none'
      />
      <circle
        cx={center}
        cy={center}
        r={centerRadius}
        fill='none'
        stroke={theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'}
        strokeWidth='2'
        className='pointer-events-none'
      />
      <circle
        cx={center}
        cy={center}
        r={centerRadius + 2}
        fill='none'
        stroke={currentColors.centerBezelBody}
        strokeWidth='4'
        className='pointer-events-none'
      />
      <circle
        cx={center}
        cy={center}
        r={centerRadius - 0.5}
        fill='none'
        stroke={theme === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.4)'}
        strokeWidth='1'
        className='pointer-events-none'
      />

      <g className='center-text-group'>
        <text
          key={textKey}
          x={center}
          y={center}
          textAnchor='middle'
          dy='.35em'
          fontSize={centerRadius * 1.1}
          fontWeight='600'
          fill={currentColors.centerText}
          className='pointer-events-none text-pop-animation'
          opacity={isHoveringQuadrant ? 0.8 : 1}
        >
          {totalSelected}
        </text>
      </g>
    </svg>
  )
}
