export type TaskStatus = 'open' | 'in_negotiation' | 'assigned' | 'in_progress' | 'completed' | 'cancelled' | 'closed'
export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'negotiating' | 'withdrawn'
export type NotificationType = 'new_offer' | 'offer_accepted' | 'offer_rejected' | 'new_message' | 'task_status' | 'negotiation_update' | 'new_review' | 'new_follow'
export type Availability = 'available' | 'busy' | 'unavailable'

export interface Profile {
  id: string
  username: string
  full_name: string | null
  bio: string | null
  avatar_url: string | null
  location: string | null
  is_tasker: boolean
  skills: string[]
  categories: string[]
  hourly_rate: number | null
  fixed_price_min: number | null
  fixed_price_max: number | null
  availability: Availability
  portfolio: PortfolioItem[]
  completed_tasks: number
  average_rating: number
  rating_count: number
  followers_count: number
  following_count: number
  created_at: string
  updated_at: string
}

export interface PortfolioItem {
  id: string
  title: string
  description: string
  image_url: string
  link?: string
}

export interface Category {
  id: string
  name: string
  slug: string
  icon: string
  description: string | null
  sort_order: number
}

export interface Task {
  id: string
  asker_id: string
  title: string
  description: string
  category: string
  budget: number
  deadline: string
  required_skills: string[]
  attachments: Attachment[]
  status: TaskStatus
  featured: boolean
  offers_count: number
  created_at: string
  updated_at: string
  asker?: Profile
}

export interface Attachment {
  name: string
  url: string
  size: number
}

export interface Offer {
  id: string
  task_id: string
  tasker_id: string
  proposed_price: number
  estimated_days: number
  message: string
  status: OfferStatus
  created_at: string
  updated_at: string
  tasker?: Profile
  task?: Task
}

export interface OfferMessage {
  id: string
  offer_id: string
  sender_id: string
  message: string
  proposed_price: number | null
  proposed_days: number | null
  created_at: string
}

export interface Conversation {
  id: string
  participant_a: string
  participant_b: string
  task_id: string | null
  last_message_at: string
  created_at: string
  otherUser?: Profile
  lastMessage?: Message
  unreadCount?: number
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  read_at: string | null
  created_at: string
}

export interface Favorite {
  id: string
  user_id: string
  task_id: string
  created_at: string
  task?: Task
}

export interface Follow {
  id: string
  follower_id: string
  tasker_id: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  body: string | null
  related_id: string | null
  read: boolean
  created_at: string
}

export interface Review {
  id: string
  task_id: string
  reviewer_id: string
  reviewee_id: string
  rating: number
  comment: string | null
  created_at: string
  reviewer?: Profile
}
