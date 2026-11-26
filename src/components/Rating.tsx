import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RatingProps {
  value: number
  count?: number
  size?: 'sm' | 'md' | 'lg'
  showCount?: boolean
  className?: string
}

const sizeMap = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
}

export function Rating({ value, count, size = 'sm', showCount = true, className }: RatingProps) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <Star className={cn('fill-warning-500 text-warning-500', sizeMap[size])} />
      <span className={cn('font-semibold text-ink-700', size === 'sm' ? 'text-sm' : 'text-base')}>
        {value > 0 ? value.toFixed(1) : 'New'}
      </span>
      {showCount && count !== undefined && count > 0 && (
        <span className="text-ink-400 text-sm">({count})</span>
      )}
    </div>
  )
}
