import { createContext, useContext, useState } from 'react'
import { cn } from '../../lib/utils'

const TabsContext = createContext(null)

export function Tabs({ defaultValue, value: valueProp, onValueChange, className, children }) {
  const [internal, setInternal] = useState(defaultValue)
  const value = valueProp !== undefined ? valueProp : internal

  const setValue = (next) => {
    if (valueProp === undefined) {
      setInternal(next)
    }
    if (onValueChange) onValueChange(next)
  }

  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div className={cn('w-full', className)}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabsList({ className, ...props }) {
  return (
    <div
      className={cn(
        'inline-flex h-10 items-center justify-center rounded-lg bg-gray-100 p-1 text-sm font-medium',
        className
      )}
      {...props}
    />
  )
}

export function TabsTrigger({ value, className, ...props }) {
  const ctx = useContext(TabsContext)
  const isActive = ctx?.value === value
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        isActive
          ? 'bg-white text-gray-900 shadow'
          : 'text-gray-600 hover:text-gray-900',
        className
      )}
      onClick={() => ctx?.setValue(value)}
      {...props}
    />
  )
}

export function TabsContent({ value, className, ...props }) {
  const ctx = useContext(TabsContext)
  if (ctx?.value !== value) return null
  return (
    <div
      className={cn('mt-4', className)}
      {...props}
    />
  )
}

