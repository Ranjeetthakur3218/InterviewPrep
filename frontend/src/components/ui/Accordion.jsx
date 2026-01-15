import { createContext, useContext, useState } from 'react'
import { cn } from '../../lib/utils'

const AccordionContext = createContext(null)

export function Accordion({ type = 'single', defaultValue, className, children }) {
  const [openValues, setOpenValues] = useState(
    type === 'single' ? defaultValue || null : defaultValue || []
  )

  const toggleItem = (value) => {
    if (type === 'single') {
      setOpenValues((current) => (current === value ? null : value))
    } else {
      setOpenValues((current) =>
        current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
      )
    }
  }

  return (
    <AccordionContext.Provider value={{ type, openValues, toggleItem }}>
      <div className={cn('divide-y divide-gray-200 rounded-lg border border-gray-200', className)}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

export function AccordionItem({ value, className, children }) {
  return (
    <div className={cn('overflow-hidden', className)} data-value={value}>
      {children}
    </div>
  )
}

export function AccordionTrigger({ value, className, children, ...props }) {
  const ctx = useContext(AccordionContext)
  const isOpen =
    ctx?.type === 'single'
      ? ctx.openValues === value
      : Array.isArray(ctx?.openValues) && ctx.openValues.includes(value)

  return (
    <button
      type="button"
      className={cn(
        'flex w-full items-center justify-between bg-gray-50 px-4 py-3 text-left text-sm font-medium text-gray-900 hover:bg-gray-100',
        className
      )}
      onClick={() => ctx?.toggleItem(value)}
      {...props}
    >
      <span>{children}</span>
      <span className={cn('text-xs transition-transform', isOpen ? 'rotate-90' : '')}>{'>'}</span>
    </button>
  )
}

export function AccordionContent({ value, className, children, ...props }) {
  const ctx = useContext(AccordionContext)
  const isOpen =
    ctx?.type === 'single'
      ? ctx.openValues === value
      : Array.isArray(ctx?.openValues) && ctx.openValues.includes(value)

  if (!isOpen) return null

  return (
    <div
      className={cn('px-4 py-3 text-sm text-gray-700', className)}
      {...props}
    >
      {children}
    </div>
  )
}

