import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Clock, Tag, MessageSquare } from 'lucide-react'
import type { Task } from '@/types'
import { Avatar } from '@/components/Avatar'
import { TaskStatusBadge } from '@/components/Badge'
import { Rating } from '@/components/Rating'
import { formatCurrency, formatRelative, daysUntil, truncate, cn } from '@/lib/utils'
import { useApp } from '@/context/AppContext'

interface TaskCardProps {
  task: Task
  asker?: Task['asker']
  index?: number
}

export function TaskCard({ task, asker, index = 0 }: TaskCardProps) {
  const { isFavorite, toggleFavorite, favorites } = useApp()
  const fav = isFavorite(task.id) || favorites.includes(task.id)
  const askerData = asker || task.asker
  const daysLeft = daysUntil(task.deadline)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2) }}
    >
      <Link
        to={`/tasks/${task.id}`}
        className="card group flex flex-col p-5 transition-all duration-200 hover:shadow-elevated hover:border-primary-200"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="chip-primary">{task.category}</span>
            <TaskStatusBadge status={task.status} />
          </div>
          <button
            onClick={(e) => { e.preventDefault(); toggleFavorite(task.id) }}
            className={cn(
              'rounded-lg p-1.5 transition-all',
              fav ? 'text-error-500' : 'text-ink-300 hover:text-error-500'
            )}
            aria-label="Toggle favorite"
          >
            <Heart className={cn('h-4 w-4', fav && 'fill-current')} />
          </button>
        </div>

        <h3 className="mb-2 font-bold text-ink-900 transition-colors group-hover:text-primary-700 line-clamp-2">
          {task.title}
        </h3>
        <p className="mb-4 flex-1 text-sm text-ink-500 line-clamp-2">
          {truncate(task.description, 120)}
        </p>

        {task.required_skills.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {task.required_skills.slice(0, 3).map((skill) => (
              <span key={skill} className="chip-ink text-2xs">{skill}</span>
            ))}
            {task.required_skills.length > 3 && (
              <span className="chip-ink text-2xs">+{task.required_skills.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-ink-100 pt-4">
          <div className="flex items-center gap-3">
            {askerData && (
              <div className="flex items-center gap-2">
                <Avatar src={askerData.avatar_url} name={askerData.full_name || askerData.username} size="xs" />
                <div>
                  <p className="text-xs font-medium text-ink-700 line-clamp-1">{askerData.full_name || askerData.username}</p>
                  <Rating value={askerData.average_rating} count={askerData.rating_count} showCount={false} size="sm" />
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end">
            <span className="text-lg font-bold text-primary-700">{formatCurrency(task.budget)}</span>
            <span className="text-2xs text-ink-400">budget</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-2xs text-ink-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {daysLeft > 0 ? `${daysLeft}d left` : 'Overdue'}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {task.offers_count} {task.offers_count === 1 ? 'offer' : 'offers'}
            </span>
          </div>
          <span>{formatRelative(task.created_at)}</span>
        </div>
      </Link>
    </motion.div>
  )
}
