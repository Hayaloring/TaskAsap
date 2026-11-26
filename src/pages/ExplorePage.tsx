import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, TrendingUp, Clock, Sparkles } from 'lucide-react'
import { fetchTasks, fetchCategories } from '@/lib/api'
import type { Task, Category } from '@/types'
import { TaskCard } from '@/components/TaskCard'
import { LoadingPage } from '@/components/Spinner'
import { EmptyState } from '@/components/EmptyState'
import { cn } from '@/lib/utils'

const budgetRanges = [
  { label: 'Any budget', min: undefined, max: undefined },
  { label: 'Under €50', min: undefined, max: 50 },
  { label: '€50 – €200', min: 50, max: 200 },
  { label: '€200 – €500', min: 200, max: 500 },
  { label: '€500 – €1000', min: 500, max: 1000 },
  { label: '€1000+', min: 1000, max: undefined },
]

const sortOptions = [
  { label: 'Newest first', value: 'created_at', icon: Clock },
  { label: 'Highest budget', value: 'budget_desc', icon: TrendingUp },
  { label: 'Recommended', value: 'featured', icon: Sparkles },
]

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tasks, setTasks] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const search = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? 'all'
  const budgetIdx = searchParams.get('budget') ?? '0'
  const sort = searchParams.get('sort') ?? 'created_at'

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error)
  }, [])

  useEffect(() => {
    setLoading(true)
    const budget = budgetRanges[parseInt(budgetIdx)] ?? budgetRanges[0]
    fetchTasks({
      search: search || undefined,
      category: category !== 'all' ? category : undefined,
      minBudget: budget.min,
      maxBudget: budget.max,
      status: 'open',
      orderBy: sort === 'budget_desc' ? 'budget' : sort === 'featured' ? 'created_at' : 'created_at',
    })
      .then((data) => {
        if (sort === 'budget_desc') {
          data.sort((a, b) => b.budget - a.budget)
        }
        setTasks(data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [search, category, budgetIdx, sort])

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value && value !== 'all' && value !== '0') {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    setSearchParams(next)
  }

  function clearFilters() {
    setSearchParams({})
  }

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (search) count++
    if (category !== 'all') count++
    if (budgetIdx !== '0') count++
    return count
  }, [search, category, budgetIdx])

  if (loading) return <LoadingPage label="Finding tasks..." />

  return (
    <div className="container-app py-6 lg:py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900 lg:text-3xl">Explore tasks</h1>
        <p className="mt-1 text-ink-500">Discover tasks that match your skills</p>
      </div>

      {/* Search + filter bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Search by keyword..."
            className="input h-11 pl-10"
          />
        </div>
        <button
          onClick={() => setShowFilters((s) => !s)}
          className={cn(
            'btn-secondary h-11 px-4 lg:hidden',
            activeFilterCount > 0 && 'border-primary-300 text-primary-700'
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-2xs text-white">{activeFilterCount}</span>
          )}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Sidebar filters (desktop) + mobile drawer */}
        <aside className={cn('lg:block', showFilters ? 'block' : 'hidden')}>
          <div className="card p-5 lg:sticky lg:top-32">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-ink-900">Filters</h3>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-sm text-primary-600 hover:text-primary-700">
                  Clear all
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="mb-5">
              <p className="mb-2 text-sm font-semibold text-ink-700">Category</p>
              <div className="space-y-1">
                <button
                  onClick={() => updateParam('category', 'all')}
                  className={cn(
                    'block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    category === 'all' ? 'bg-primary-50 font-medium text-primary-700' : 'text-ink-600 hover:bg-ink-50'
                  )}
                >
                  All categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => updateParam('category', cat.name)}
                    className={cn(
                      'block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors',
                      category === cat.name ? 'bg-primary-50 font-medium text-primary-700' : 'text-ink-600 hover:bg-ink-50'
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div className="mb-5">
              <p className="mb-2 text-sm font-semibold text-ink-700">Budget</p>
              <div className="space-y-1">
                {budgetRanges.map((range, i) => (
                  <button
                    key={i}
                    onClick={() => updateParam('budget', String(i))}
                    className={cn(
                      'block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors',
                      parseInt(budgetIdx) === i ? 'bg-primary-50 font-medium text-primary-700' : 'text-ink-600 hover:bg-ink-50'
                    )}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div>
              <p className="mb-2 text-sm font-semibold text-ink-700">Sort by</p>
              <div className="space-y-1">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => updateParam('sort', opt.value)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                      sort === opt.value ? 'bg-primary-50 font-medium text-primary-700' : 'text-ink-600 hover:bg-ink-50'
                    )}
                  >
                    <opt.icon className="h-4 w-4" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Task grid */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-ink-500">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} found
            </p>
            <div className="hidden gap-1 lg:flex">
              {sortOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateParam('sort', opt.value)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    sort === opt.value ? 'bg-primary-50 text-primary-700' : 'text-ink-500 hover:bg-ink-100'
                  )}
                >
                  <opt.icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {tasks.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No tasks found"
              description="Try adjusting your search or filters to find more tasks"
              action={
                activeFilterCount > 0 ? (
                  <button onClick={clearFilters} className="btn-secondary mt-2 px-4 py-2 text-sm">
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {tasks.map((task, i) => (
                <TaskCard key={task.id} task={task} asker={task.asker} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
