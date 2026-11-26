import { createContext, useContext, useEffect, useState, type ReactNode, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import type { Notification, Favorite } from '@/types'

interface AppContextValue {
  notifications: Notification[]
  unreadCount: number
  favorites: string[]
  markNotificationRead: (id: string) => Promise<void>
  markAllNotificationsRead: () => Promise<void>
  toggleFavorite: (taskId: string) => Promise<void>
  isFavorite: (taskId: string) => boolean
  refreshFavorites: () => Promise<void>
  refreshNotifications: () => Promise<void>
}

const AppContext = createContext<AppContextValue | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [favorites, setFavorites] = useState<string[]>([])

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([])
      return
    }
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30)
    setNotifications((data as Notification[]) ?? [])
  }, [user])

  const refreshFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([])
      return
    }
    const { data } = await supabase
      .from('favorites')
      .select('task_id')
      .eq('user_id', user.id)
    setFavorites((data?.map((f: Favorite) => f.task_id)) ?? [])
  }, [user])

  useEffect(() => {
    refreshNotifications()
    refreshFavorites()
  }, [refreshNotifications, refreshFavorites])

  // Realtime subscription for notifications
  useEffect(() => {
    if (!user) return
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => refreshNotifications()
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, refreshNotifications])

  const unreadCount = notifications.filter((n) => !n.read).length

  async function markNotificationRead(id: string) {
    await supabase.from('notifications').update({ read: true }).eq('id', id)
    refreshNotifications()
  }

  async function markAllNotificationsRead() {
    if (!user) return
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false)
    refreshNotifications()
  }

  async function toggleFavorite(taskId: string) {
    if (!user) return
    const isFav = favorites.includes(taskId)
    if (isFav) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('task_id', taskId)
      setFavorites((prev) => prev.filter((id) => id !== taskId))
    } else {
      await supabase.from('favorites').insert({ user_id: user.id, task_id: taskId })
      setFavorites((prev) => [...prev, taskId])
    }
  }

  function isFavorite(taskId: string) {
    return favorites.includes(taskId)
  }

  return (
    <AppContext.Provider
      value={{
        notifications,
        unreadCount,
        favorites,
        markNotificationRead,
        markAllNotificationsRead,
        toggleFavorite,
        isFavorite,
        refreshFavorites,
        refreshNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
