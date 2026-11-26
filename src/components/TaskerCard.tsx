import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, CheckCircle2 } from 'lucide-react'
import type { Profile } from '@/types'
import { Avatar } from '@/components/Avatar'
import { Rating } from '@/components/Rating'
import { AvailabilityBadge } from '@/components/Badge'
import { formatCurrency } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'

interface TaskerCardProps {
  tasker: Profile
  index?: number
}

export function TaskerCard({ tasker, index = 0 }: TaskerCardProps) {
  const { user } = useAuth()
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2) }}
    >
      <Link
        to={`/taskers/${tasker.id}`}
        className="card group flex flex-col p-5 transition-all duration-200 hover:shadow-elevated hover:border-primary-200"
      >
        <div className="mb-4 flex items-start gap-3">
          <Avatar src={tasker.avatar_url} name={tasker.full_name || tasker.username} size="lg" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-bold text-ink-900 transition-colors group-hover:text-primary-700">
              {tasker.full_name || tasker.username}
            </h3>
            <p className="truncate text-sm text-ink-500">@{tasker.username}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <Rating value={tasker.average_rating} count={tasker.rating_count} size="sm" />
            </div>
          </div>
          <AvailabilityBadge status={tasker.availability} />
        </div>

        {tasker.bio && <p className="mb-4 text-sm text-ink-500 line-clamp-2">{tasker.bio}</p>}

        {tasker.skills.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {tasker.skills.slice(0, 4).map((skill) => (
              <span key={skill} className="chip-ink text-2xs">{skill}</span>
            ))}
            {tasker.skills.length > 4 && (
              <span className="chip-ink text-2xs">+{tasker.skills.length - 4}</span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-ink-100 pt-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 text-ink-600">
              <CheckCircle2 className="h-4 w-4 text-success-500" />
              <span className="font-semibold">{tasker.completed_tasks}</span>
              <span className="text-ink-400">done</span>
            </div>
            <div className="flex items-center gap-1 text-ink-600">
              <Heart className="h-4 w-4 text-error-500" />
              <span className="font-semibold">{tasker.followers_count}</span>
            </div>
          </div>
          {tasker.hourly_rate && (
            <div className="flex flex-col items-end">
              <span className="font-bold text-primary-700">{formatCurrency(tasker.hourly_rate)}/hr</span>
              <span className="text-2xs text-ink-400">starting at</span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  )
}
