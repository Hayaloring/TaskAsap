import { useState, useRef, useEffect, type FormEvent } from 'react'
import { useNavigate, useSearchParams, Link, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Bell, Heart, Plus, Home, Compass, MessageSquare, User, LogOut, Menu, X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApp } from '@/context/AppContext'
import { Logo } from '@/components/Logo'
import { Avatar } from '@/components/Avatar'
import { formatRelative } from '@/lib/utils'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/publish', label: 'Publish', icon: Plus, primary: true },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/dashboard', label: 'Dashboard', icon: User },
]

const mobileNavItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/publish', label: 'Publish', icon: Plus, primary: true },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/profile', label: 'Profile', icon: User },
]

export function Header() {
  const { user, profile, signOut } = useAuth()
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useApp()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '')
  const [showNotifs, setShowNotifs] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showMobileSearch, setShowMobileSearch] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false)
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`)
      setShowMobileSearch(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/80 backdrop-blur-lg">
        <div className="container-app flex h-16 items-center gap-3 lg:gap-6">
          <Logo className="shrink-0" />

          {/* Desktop search */}
          <form onSubmit={handleSearch} className="hidden flex-1 md:block lg:max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks, skills, categories..."
                className="h-10 w-full rounded-xl border border-ink-200 bg-ink-50 pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-400 transition-all focus:border-primary-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </form>

          <div className="flex flex-1 items-center justify-end gap-1 md:flex-none">
            {/* Mobile search toggle */}
            <button
              onClick={() => setShowMobileSearch((s) => !s)}
              className="rounded-xl p-2.5 text-ink-600 transition-colors hover:bg-ink-100 md:hidden"
              aria-label="Search"
            >
              {showMobileSearch ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            {user ? (
              <>
                <Link
                  to="/favorites"
                  className="hidden rounded-xl p-2.5 text-ink-600 transition-colors hover:bg-ink-100 sm:block"
                  aria-label="Favorites"
                >
                  <Heart className="h-5 w-5" />
                </Link>

                {/* Notifications */}
                <div ref={notifRef} className="relative">
                  <button
                    onClick={() => setShowNotifs((s) => !s)}
                    className="relative rounded-xl p-2.5 text-ink-600 transition-colors hover:bg-ink-100"
                    aria-label="Notifications"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error-500 px-1 text-2xs font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  <AnimatePresence>
                    {showNotifs && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-elevated sm:w-96"
                      >
                        <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
                          <span className="font-semibold text-ink-900">Notifications</span>
                          {unreadCount > 0 && (
                            <button
                              onClick={markAllNotificationsRead}
                              className="text-sm font-medium text-primary-600 hover:text-primary-700"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="px-4 py-12 text-center text-sm text-ink-400">
                              No notifications yet
                            </div>
                          ) : (
                            notifications.map((n) => (
                              <button
                                key={n.id}
                                onClick={() => {
                                  markNotificationRead(n.id)
                                  setShowNotifs(false)
                                  if (n.type === 'new_message') navigate('/messages')
                                  else if (n.related_id) navigate(`/tasks/${n.related_id}`)
                                }}
                                className={cn(
                                  'flex w-full gap-3 border-b border-ink-50 px-4 py-3 text-left transition-colors hover:bg-ink-50',
                                  !n.read && 'bg-primary-50/40'
                                )}
                              >
                                <div className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', !n.read ? 'bg-primary-500' : 'bg-transparent')} />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                                  {n.body && <p className="text-sm text-ink-500 line-clamp-2">{n.body}</p>}
                                  <p className="mt-0.5 text-2xs text-ink-400">{formatRelative(n.created_at)}</p>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* User menu */}
                <div ref={userRef} className="relative ml-1">
                  <button
                    onClick={() => setShowUserMenu((s) => !s)}
                    className="rounded-full ring-2 ring-transparent transition-all hover:ring-ink-200"
                  >
                    <Avatar src={profile?.avatar_url} name={profile?.full_name || profile?.username || 'User'} size="sm" />
                  </button>
                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-elevated"
                      >
                        <div className="border-b border-ink-100 px-4 py-3">
                          <p className="truncate text-sm font-semibold text-ink-900">{profile?.full_name || profile?.username}</p>
                          <p className="truncate text-xs text-ink-400">@{profile?.username}</p>
                        </div>
                        <div className="py-1">
                          <Link to="/profile" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-700 transition-colors hover:bg-ink-50">
                            <User className="h-4 w-4 text-ink-400" /> My Profile
                          </Link>
                          <Link to="/dashboard" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-700 transition-colors hover:bg-ink-50">
                            <Compass className="h-4 w-4 text-ink-400" /> Dashboard
                          </Link>
                          <Link to="/favorites" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-700 transition-colors hover:bg-ink-50 sm:hidden">
                            <Heart className="h-4 w-4 text-ink-400" /> Favorites
                          </Link>
                          <button
                            onClick={() => { signOut(); setShowUserMenu(false); navigate('/') }}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-error-600 transition-colors hover:bg-error-50"
                          >
                            <LogOut className="h-4 w-4" /> Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/signin" className="btn-ghost px-3 py-2 text-sm">Sign in</Link>
                <Link to="/signup" className="btn-primary px-4 py-2 text-sm">Get started</Link>
              </div>
            )}
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden border-t border-ink-100 lg:block">
          <div className="container-app flex h-12 items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900'
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Mobile search bar */}
        <AnimatePresence>
          {showMobileSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden md:hidden"
            >
              <form onSubmit={handleSearch} className="container-app py-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    className="input h-10 pl-10"
                  />
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-ink-100 bg-white/90 backdrop-blur-lg lg:hidden safe-bottom">
        <div className="flex items-center justify-around px-2 py-1.5">
          {mobileNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-2xs font-medium transition-colors',
                  item.primary
                    ? 'flex-1'
                    : isActive
                    ? 'text-primary-600'
                    : 'text-ink-400'
                )
              }
            >
              {item.primary ? (
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm shadow-primary-600/30">
                  <item.icon className="h-5 w-5" strokeWidth={2.5} />
                </div>
              ) : (
                <>
                  <item.icon className="h-5 w-5" strokeWidth={2} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}
