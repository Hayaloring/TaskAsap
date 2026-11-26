import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import * as Icons from 'lucide-react'
import {
  Search, ArrowRight, ShieldCheck, Zap, Users, Star, TrendingUp, CheckCircle2, MessageSquare, Handshake,
} from 'lucide-react'
import { fetchCategories, fetchTasks, fetchTaskers } from '@/lib/api'
import type { Category, Task, Profile } from '@/types'
import { TaskCard } from '@/components/TaskCard'
import { TaskerCard } from '@/components/TaskerCard'
import { LoadingPage } from '@/components/Spinner'
import { EmptyState } from '@/components/EmptyState'
import { useNavigate } from 'react-router-dom'
import { type FormEvent, useState as useReactState } from 'react'

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [featuredTasks, setFeaturedTasks] = useState<Task[]>([])
  const [recentTasks, setRecentTasks] = useState<Task[]>([])
  const [taskers, setTaskers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useReactState('')
  const navigate = useNavigate()

  useEffect(() => {
    async function load() {
      try {
        const [cats, featured, recent, topTaskers] = await Promise.all([
          fetchCategories(),
          fetchTasks({ featured: true, limit: 3 }),
          fetchTasks({ limit: 6 }),
          fetchTaskers(4),
        ])
        setCategories(cats)
        setFeaturedTasks(featured.length > 0 ? featured : recent.slice(0, 3))
        setRecentTasks(recent)
        setTaskers(topTaskers)
      } catch (err) {
        console.error('Homepage load error:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      navigate('/explore')
    }
  }

  if (loading) return <LoadingPage label="Loading TaskAsap..." />

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50/60 to-white">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-primary-100/40 blur-3xl" />
          <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-accent-100/40 blur-3xl" />
        </div>
        <div className="container-app py-16 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-primary-700 backdrop-blur">
              <Zap className="h-4 w-4" />
              The modern digital task marketplace
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              Your tasks. Their skills.<br />
              <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">One platform.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-500">
              TaskAsap connects you with skilled professionals who get things done.
              Publish a task, receive offers, and choose the perfect Tasker — all in one place.
            </p>

            <form onSubmit={handleSearch} className="mx-auto mt-8 max-w-xl">
              <div className="flex gap-2 rounded-2xl bg-white p-2 shadow-card">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="What do you need done?"
                    className="h-12 w-full bg-transparent pl-10 pr-4 text-base text-ink-900 placeholder:text-ink-400 focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn-primary px-6 py-3">
                  Search
                </button>
              </div>
            </form>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/explore" className="btn-primary px-6 py-3">
                Find a Tasker
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/publish" className="btn-secondary px-6 py-3">
                Publish a Task
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-app py-12 lg:py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink-900">Popular categories</h2>
              <p className="mt-1 text-ink-500">Browse tasks by category</p>
            </div>
            <Link to="/explore" className="hidden text-sm font-semibold text-primary-600 hover:text-primary-700 sm:flex sm:items-center sm:gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat, i) => {
              const Icon = (Icons as Record<string, Icons.LucideIcon>)[cat.icon] ?? Icons.LayoutGrid
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                >
                  <Link
                    to={`/explore?category=${encodeURIComponent(cat.name)}`}
                    className="card group flex flex-col items-center gap-3 p-5 text-center transition-all hover:shadow-elevated hover:border-primary-200"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-sm font-semibold text-ink-700 group-hover:text-primary-700">{cat.name}</span>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </section>
      )}

      {/* Featured tasks */}
      {featuredTasks.length > 0 && (
        <section className="bg-white py-12 lg:py-16">
          <div className="container-app">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold text-ink-900">Featured tasks</h2>
                <p className="mt-1 text-ink-500">Hand-picked tasks ready for you</p>
              </div>
              <Link to="/explore" className="hidden text-sm font-semibold text-primary-600 hover:text-primary-700 sm:flex sm:items-center sm:gap-1">
                Explore all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredTasks.map((task, i) => (
                <TaskCard key={task.id} task={task} asker={task.asker} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recommended taskers */}
      {taskers.length > 0 && (
        <section className="container-app py-12 lg:py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink-900">Recommended Taskers</h2>
              <p className="mt-1 text-ink-500">Top-rated professionals ready to help</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {taskers.map((tasker, i) => (
              <TaskerCard key={tasker.id} tasker={tasker} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Recently published */}
      {recentTasks.length > 0 && (
        <section className="bg-white py-12 lg:py-16">
          <div className="container-app">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold text-ink-900">Recently published</h2>
                <p className="mt-1 text-ink-500">Fresh tasks straight from the marketplace</p>
              </div>
              <Link to="/explore" className="hidden text-sm font-semibold text-primary-600 hover:text-primary-700 sm:flex sm:items-center sm:gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentTasks.map((task, i) => (
                <TaskCard key={task.id} task={task} asker={task.asker} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="container-app py-12 lg:py-20">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-ink-900 sm:text-3xl">How TaskAsap works</h2>
          <p className="mx-auto mt-2 max-w-xl text-ink-500">Three simple steps to get your tasks done</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Search, step: '01', title: 'Publish your task', desc: 'Describe what you need, set your budget and deadline. It takes less than a minute.' },
            { icon: Handshake, step: '02', title: 'Compare offers', desc: 'Receive offers from skilled Taskers. Compare prices, ratings, and portfolios.' },
            { icon: CheckCircle2, step: '03', title: 'Get it done', desc: 'Choose your Tasker, communicate securely, and confirm completion when satisfied.' },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card relative p-6"
            >
              <span className="absolute right-6 top-6 text-4xl font-bold text-ink-100">{item.step}</span>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-bold text-ink-900">{item.title}</h3>
              <p className="text-sm text-ink-500">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trust & safety */}
      <section className="bg-gradient-to-b from-white to-primary-50/30 py-12 lg:py-20">
        <div className="container-app">
          <div className="mb-10 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-success-50 px-4 py-1.5 text-sm font-medium text-success-700">
              <ShieldCheck className="h-4 w-4" />
              Trust & Safety
            </div>
            <h2 className="text-2xl font-bold text-ink-900 sm:text-3xl">Built on trust, powered by people</h2>
            <p className="mx-auto mt-2 max-w-xl text-ink-500">We make sure every transaction is safe and transparent</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: 'Secure platform', desc: 'Your data is protected with enterprise-grade security.' },
              { icon: Star, title: 'Verified reviews', desc: 'Real reviews from real completed tasks.' },
              { icon: Users, title: 'Skilled Taskers', desc: 'Browse profiles, portfolios, and ratings.' },
              { icon: MessageSquare, title: 'Safe messaging', desc: 'Communicate without sharing personal info.' },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.08 }}
                className="text-center"
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-card">
                  <item.icon className="h-7 w-7 text-primary-600" />
                </div>
                <h3 className="mb-1 font-semibold text-ink-900">{item.title}</h3>
                <p className="text-sm text-ink-500">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-app py-12 lg:py-20">
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-primary-600 to-primary-800 px-6 py-12 text-center text-white lg:py-16">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5" />
          <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/5" />
          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to get started?</h2>
            <p className="mx-auto mt-3 max-w-lg text-primary-100">
              Join TaskAsap today and connect with thousands of skilled Taskers.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/signup" className="btn bg-white px-6 py-3 text-primary-700 hover:bg-primary-50">
                Create free account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/explore" className="btn border border-white/30 px-6 py-3 text-white hover:bg-white/10">
                Explore tasks
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
