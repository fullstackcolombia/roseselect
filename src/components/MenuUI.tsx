import { useState } from 'react'
import type { Action, ActionInput, ActionItem } from './types'

type MenuUIProps = {
  actions: Array<ActionItem | Action>
  isSubmenu?: boolean
  closeMenu?: () => void
}
const SCREEN_MARGIN = 8

/** Moves a submenu up when it would end below the screen, where it could not be reached. */
const keepOnScreen = (submenu: HTMLDivElement | null) => {
  if (!submenu) return
  submenu.style.marginTop = ''
  const { top } = submenu.getBoundingClientRect()
  // offsetHeight ignores the scale of the opening animation.
  const overflow = top + submenu.offsetHeight + SCREEN_MARGIN - window.innerHeight
  if (overflow > 0) {
    const margin = parseFloat(getComputedStyle(submenu).marginTop) || 0
    submenu.style.marginTop = `${margin - Math.min(overflow, top)}px`
  }
}

export default function MenuUI ({
  actions,
  isSubmenu = false,
  closeMenu = () => {}
}: MenuUIProps) {
  const [activeSubmenuIndex, setActiveSubmenuIndex] = useState<number | null>(
    null
  )
  const handleActionClick = (action: Action | ActionItem) => {
    if ('onClick' in action && action.onClick) {
      action.onClick()
    }
    if (!('submenu' in action) || !action.submenu) {
      closeMenu()
    }
  }
  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-lg shadow-2xl dark:shadow-black-opacity50 p-2 min-w-240px z-50 border border-gray-200 dark:border-slate-700 ${
        !isSubmenu ? 'context-menu-animation' : ''
      }`}
      onMouseLeave={() => setActiveSubmenuIndex(null)}
    >
      <ul className='space-y-1'>
        {actions.map((action, index) => {
          if (action.type === 'separator') {
            return (
              <hr
                key={index}
                className='my-1 border-gray-200 dark:border-slate-700'
              />
            )
          }
          if (action.type === 'groupHeader') {
            return (
              <li
                key={index}
                className='px-3 pt-2 pb-1 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider'
              >
                {action.label}
              </li>
            )
          }
          if (action.type === 'input') {
            const inputAction = action as ActionInput
            return (
              <li key={index} className='px-3 py-1point5'>
                <div className='flex items-center justify-between gap-3'>
                  <div className='flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-slate-200'>
                    {inputAction.icon}
                    <label htmlFor={`context-input-${index}`}>
                      {inputAction.label}
                    </label>
                  </div>
                  <input
                    id={`context-input-${index}`}
                    type='number'
                    value={inputAction.value}
                    onChange={inputAction.onChange}
                    onClick={e => e.stopPropagation()}
                    onKeyDown={e => e.stopPropagation()}
                    className='w-20 p-1 text-right bg-gray-100 dark:bg-slate-900-opacity50 rounded-md text-sm text-gray-800 dark:text-slate-100 border border-gray-300 dark:border-slate-600 focus:ring-2 focus:ring-teal-400 focus:outline-none'
                  />
                </div>
              </li>
            )
          }

          const commonProps = {
            onClick: () => handleActionClick(action),
            disabled: 'disabled' in action ? action.disabled : false,
            className:
              'w-full flex items-center justify-between gap-3 px-3 py-2 text-sm font-medium text-left text-gray-700 dark:text-slate-200 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700-opacity50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent dark:disabled:hover:bg-transparent transition-colors'
          }

          let iconContent
          if (action.type === 'checkbox') {
            iconContent = (
              <div className='w-4 h-4 mr-3 flex items-center justify-center'>
                {'checked' in action && action.checked && (
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='16'
                    height='16'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='3'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  >
                    <polyline points='20 6 9 17 4 12'></polyline>
                  </svg>
                )}
              </div>
            )
          } else if (action.type === 'radio') {
            iconContent = (
              <div className='w-4 h-4 mr-3 flex items-center justify-center'>
                {'checked' in action && action.checked && (
                  <div className='w-2 h-2 bg-gray-700 dark:bg-slate-200 rounded-full'></div>
                )}
              </div>
            )
          } else {
            iconContent = 'icon' in action ? action.icon : null
          }

          return (
            <li
              key={index}
              className='relative'
              onMouseEnter={() =>
                'submenu' in action &&
                action.submenu &&
                setActiveSubmenuIndex(index)
              }
            >
              <button {...commonProps}>
                <div className='flex items-center gap-3'>
                  {iconContent}
                  <span>{'label' in action ? action.label : ''}</span>
                </div>
                {'submenu' in action && action.submenu && (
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
                    className='text-gray-400 dark:text-slate-500'
                  >
                    <polyline points='9 18 15 12 9 6'></polyline>
                  </svg>
                )}
              </button>
              {activeSubmenuIndex === index &&
                'submenu' in action &&
                action.submenu && (
                  <div
                    ref={keepOnScreen}
                    className='absolute left-full top-0 -mt-3 ml-1 context-menu-animation'
                  >
                    <MenuUI
                      actions={action.submenu}
                      isSubmenu={true}
                      closeMenu={closeMenu}
                    />
                  </div>
                )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
