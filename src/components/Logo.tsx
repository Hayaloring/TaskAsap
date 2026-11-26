import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5 font-bold text-ink-900', className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
        <CheckCircle2 className="h-5 w-5" strokeWidth={2.5} />
      </div>
      {showText && <span className="text-xl tracking-tight">TaskAsap</span>}
    </Link>
  )
}
