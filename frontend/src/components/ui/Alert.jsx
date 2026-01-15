import { cn } from '../../lib/utils'

const variantClasses = {
  default: 'bg-gray-50 text-gray-800 border-gray-200',
  success: 'bg-green-50 text-green-800 border-green-200',
  warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  destructive: 'bg-red-50 text-red-800 border-red-200',
}

export function Alert({ className, variant = 'default', ...props }) {
  return (
    <div
      className={cn(
        'w-full rounded-lg border px-3 py-2 text-sm flex items-start gap-2',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}

