import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { TaskStatus, OfferStatus, Availability } from '@/types'

interface BadgeProps {
  children: ReactNode
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'ink' | 'accent'
  className?: string
}

const variantMap = {
  primary: 'bg-primary-50 text-primary-700',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-600',
  error: 'bg-error-50 text-error-600',
  ink: 'bg-ink-100 text-ink-600',
  accent: 'bg-accent-50 text-accent-700',
}

export function Badge({ children, variant = 'ink', className }: BadgeProps) {
  return <span className={cn('chip', variantMap[variant], className)}>{children}</span>
}

const taskStatusMap: Record<TaskStatus, { label: string; variant: BadgeProps['variant'] }> = {
  open: { label: 'Open', variant: 'success' },
  in_negotiation: { label: 'In Negotiation', variant: 'warning' },
  assigned: { label: 'Assigned', variant: 'primary' },
  in_progress: { label: 'In Progress', variant: 'primary' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'error' },
  closed: { label: 'Closed', variant: 'ink' },
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const config = taskStatusMap[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

const offerStatusMap: Record<OfferStatus, { label: string; variant: BadgeProps['variant'] }> = {
  pending: { label: 'Pending', variant: 'warning' },
  accepted: { label: 'Accepted', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
  negotiating: { label: 'Negotiating', variant: 'primary' },
  withdrawn: { label: 'Withdrawn', variant: 'ink' },
}

export function OfferStatusBadge({ status }: { status: OfferStatus }) {
  const config = offerStatusMap[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

const availabilityMap: Record<Availability, { label: string; variant: BadgeProps['variant'] }> = {
  available: { label: 'Available', variant: 'success' },
  busy: { label: 'Busy', variant: 'warning' },
  unavailable: { label: 'Unavailable', variant: 'error' },
}

export function AvailabilityBadge({ status }: { status: Availability }) {
  const config = availabilityMap[status]
  return (
    <Badge variant={config.variant}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </Badge>
  )
}
