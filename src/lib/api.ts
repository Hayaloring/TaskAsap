import { supabase } from '@/lib/supabase'
import type { Task, Profile, Category, Offer, OfferMessage, Conversation, Message, Notification, Review } from '@/types'

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('sort_order')
  if (error) throw error
  return data as Category[]
}

export async function fetchTasks(opts?: {
  category?: string
  search?: string
  minBudget?: number
  maxBudget?: number
  status?: string
  limit?: number
  orderBy?: string
  featured?: boolean
  askerId?: string
}): Promise<Task[]> {
  let query = supabase.from('tasks').select('*, asker:profiles!tasks_asker_id_fkey(*)')
  if (opts?.category && opts.category !== 'all') query = query.eq('category', opts.category)
  if (opts?.search) query = query.or(`title.ilike.%${opts.search}%,description.ilike.%${opts.search}%`)
  if (opts?.minBudget !== undefined) query = query.gte('budget', opts.minBudget)
  if (opts?.maxBudget !== undefined) query = query.lte('budget', opts.maxBudget)
  if (opts?.status) query = query.eq('status', opts.status)
  if (opts?.featured) query = query.eq('featured', true)
  if (opts?.askerId) query = query.eq('asker_id', opts.askerId)
  query = query.order(opts?.orderBy ?? 'created_at', { ascending: false })
  if (opts?.limit) query = query.limit(opts.limit)
  const { data, error } = await query
  if (error) throw error
  return data as Task[]
}

export async function fetchTaskById(id: string): Promise<Task | null> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, asker:profiles!tasks_asker_id_fkey(*)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data as Task | null
}

export async function fetchTaskers(limit = 10): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('is_tasker', true)
    .order('average_rating', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data as Profile[]
}

export async function fetchTaskerById(id: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data as Profile | null
}

export async function fetchTaskOffers(taskId: string): Promise<Offer[]> {
  const { data, error } = await supabase
    .from('offers')
    .select('*, tasker:profiles!offers_tasker_id_fkey(*)')
    .eq('task_id', taskId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Offer[]
}

export async function fetchOfferMessages(offerId: string): Promise<OfferMessage[]> {
  const { data, error } = await supabase
    .from('offer_messages')
    .select('*')
    .eq('offer_id', offerId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data as OfferMessage[]
}

export async function fetchConversations(userId: string): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from('conversations')
    .select('*, messages!inner(*)')
    .or(`participant_a.eq.${userId},participant_b.eq.${userId}`)
    .order('last_message_at', { ascending: false })
  if (error) throw error
  return data as Conversation[]
}

export async function fetchMessages(conversationId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data as Message[]
}

export async function fetchReviews(revieweeId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, reviewer:profiles!reviews_reviewer_id_fkey(*)')
    .eq('reviewee_id', revieweeId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Review[]
}

export async function createNotification(
  userId: string,
  type: Notification['type'],
  title: string,
  body: string,
  relatedId?: string
): Promise<void> {
  await supabase.from('notifications').insert({
    user_id: userId,
    type,
    title,
    body,
    related_id: relatedId ?? null,
  })
}
