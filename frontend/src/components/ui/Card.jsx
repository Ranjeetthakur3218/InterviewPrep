import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

export const Card = forwardRef(function Card({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-white/10 bg-slate-900/70 shadow-[0_0_40px_rgba(15,23,42,0.9)] backdrop-blur-xl',
        className
      )}
      {...props}
    />
  )
})

export function CardHeader({ className, ...props }) {
  return <div className={cn('p-4 pb-0', className)} {...props} />
}

export function CardTitle({ className, ...props }) {
  return <h3 className={cn('text-lg font-semibold leading-none tracking-tight', className)} {...props} />
}

export function CardContent({ className, ...props }) {
  return <div className={cn('p-4 pt-2', className)} {...props} />
}

export function CardFooter({ className, ...props }) {
  return <div className={cn('p-4 pt-0', className)} {...props} />
}
