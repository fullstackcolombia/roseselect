import { useEffect, useRef, useState } from 'react'
import MenuUI from './MenuUI'
import type { ActionItem } from './types'

type ContextMenuProps = {
  x: number
  y: number
  visible: boolean
  actions: ActionItem[]
  onClose: () => void
}

export default function ContextMenu ({
  x,
  y,
  visible,
  actions,
  onClose
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [adjustedPos, setAdjustedPos] = useState({ x, y })

  useEffect(() => {
    if (visible) {
      let newX = x
      let newY = y
      const menuWidth = 240
      const menuHeight = actions.reduce(
        (acc, action) => acc + (action.type === 'separator' ? 10 : 40),
        0
      )

      if (x + menuWidth > window.innerWidth) {
        newX = x - menuWidth
      }
      if (y + menuHeight > window.innerHeight) {
        newY = y - menuHeight
      }
      setAdjustedPos({ x: newX, y: newY < 0 ? 10 : newY })
    }
  }, [x, y, visible, actions])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose()
      }
    }
    if (visible) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [visible, onClose])

  if (!visible) return null
  return (
    <div
      ref={menuRef}
      className='fixed z-50'
      style={{ top: adjustedPos.y, left: adjustedPos.x }}
    >
      <MenuUI actions={actions} closeMenu={onClose} />
    </div>
  )
}
