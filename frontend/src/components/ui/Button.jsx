import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

const variantClasses = {
  default:
    'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-[0_0_20px_rgba(129,140,248,0.25)] hover:shadow-[0_0_30px_rgba(168,85,247,0.35)] border border-white/10',
  outline:
    'border border-white/15 bg-white/5 text-slate-50 hover:bg-white/10',
  ghost: 'bg-transparent text-slate-300 hover:bg-white/5',
  secondary:
    'bg-slate-800/70 text-slate-50 hover:bg-slate-800 border border-white/10',
  destructive: 'bg-red-600 text-white hover:bg-red-700',
}

const sizeClasses = {
  default: 'h-10 px-4 py-2 text-sm',
  sm: 'h-8 px-3 text-xs',
  lg: 'h-11 px-6 text-sm',
  icon: 'h-9 w-9',
}

export const Button = forwardRef(function Button(
  { className, variant = 'default', size = 'default', disabled, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-60 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        'relative overflow-hidden',
        className
      )}
      disabled={disabled}
      {...props}
    />
  )
})

