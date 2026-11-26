import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Heart, MessageSquare, Clock, Tag, Paperclip, CheckCircle2, Send,
  AlertCircle, Handshake, X,
} from 'lucide-react'
import { fetchTaskById, fetchTaskOffers, fetchTasks, fetchTaskerById } from '@/lib/api'
import { createNotification } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useApp } from '@/context/AppContext'
import type { Task, Offer, Profile } from '@/types'
import { Avatar } from '@/components/Avatar'
import { Rating } from '@/components/Rating'
import { TaskStatusBadge, OfferStatusBadge } from '@/components/Badge'
import { Modal } from '@/components/Modal'
import { LoadingPage } from '@/components/Spinner'
import { EmptyState } from '@/components/EmptyState'
import { TaskCard } from '@/components/TaskCard'
import { formatCurrency, formatDate, formatRelative, daysUntil, calculateCommission, cn } from '@/lib/utils'

export function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { isFavorite, toggleFavorite } = useApp()
  const [task, setTask] = useState<Task | null>(null)
  const [offers, setOffers] = useState<Offer[]>([])
  const [relatedTasks, setRelatedTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [offerForm, setOfferForm] = useState({ price: '', days: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [offerError, setOfferError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    Promise.all([
      fetchTaskById(id),
      fetchTaskOffers(id),
      fetchTasks({ category: undefined, limit: 3 }),
    ])
      .then(([t, o, related]) => {
        setTask(t)
        setOffers(o)
        const filtered = (related as Task[]).filter((r) => r.id !== id)
        setRelatedTasks(filtered)
        if (t) setOfferForm((prev) => ({ ...prev, price: String(t.budget) }))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingPage label="Loading task..." />
  if (!task) {
    return (
      <div className="container-app py-16">
        <EmptyState icon={AlertCircle} title="Task not found" description="This task may have been removed" action={<Link to="/explore" className="btn-primary mt-2 px-4 py-2 text-sm">Browse tasks</Link>} />
      </div>
    )
  }

  const fav = isFavorite(task.id)
  const isOwner = user?.id === task.asker_id
  const hasOffered = offers.some((o) => o.tasker_id === user?.id)
  const daysLeft = daysUntil(task.deadline)
  const commission = calculateCommission(task.budget)

  async function handleSubmitOffer(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !profile) return
    setOfferError(null)
    const price = parseFloat(offerForm.price)
    const days = parseInt(offerForm.days)
    if (!price || price <= 0) { setOfferError('Please enter a valid price'); return }
    if (!days || days <= 0) { setOfferError('Please enter a valid delivery time'); return }
    if (!offerForm.message.trim()) { setOfferError('Please add a message'); return }
    setSubmitting(true)
    const { data, error } = await supabase
      .from('offers')
      .insert({
        task_id: task!.id,
        tasker_id: user.id,
        proposed_price: price,
        estimated_days: days,
        message: offerForm.message.trim(),
      })
      .select()
      .single()
    if (error) {
      setOfferError(error.message)
      setSubmitting(false)
      return
    }
    // Update offers count
    await supabase.from('tasks').update({ offers_count: task!.offers_count + 1 }).eq('id', task!.id)
    // Notify the asker
    await createNotification(task!.asker_id, 'new_offer', 'New offer received', `${profile.full_name || profile.username} offered ${formatCurrency(price)} for your task`, task!.id)
    setSubmitting(false)
    setShowOfferModal(false)
    setOfferForm({ price: '', days: '', message: '' })
    // Refresh offers
    fetchTaskOffers(task!.id).then(setOffers)
  }

  async function handleAcceptOffer(offerId: string, taskerId: string) {
    // Accept the offer
    await supabase.from('offers').update({ status: 'accepted' }).eq('id', offerId)
    // Reject all other offers
    await supabase.from('offers').update({ status: 'rejected' }).neq('id', offerId).eq('task_id', task!.id)
    // Update task status
    await supabase.from('tasks').update({ status: 'assigned' }).eq('id', task!.id)
    // Notify the tasker
    await createNotification(taskerId, 'offer_accepted', 'Your offer was accepted!', `${profile?.full_name || profile?.username} accepted your offer for "${task!.title}"`, task!.id)
    // Refresh
    fetchTaskOffers(task!.id).then(setOffers)
    fetchTaskById(task!.id).then(setTask)
  }

  async function handleRejectOffer(offerId: string, taskerId: string) {
    await supabase.from('offers').update({ status: 'rejected' }).eq('id', offerId)
    await createNotification(taskerId, 'offer_rejected', 'Your offer was declined', `Your offer for "${task!.title}" was declined`, task!.id)
    fetchTaskOffers(task!.id).then(setOffers)
  }

  async function handleContact() {
    if (!user || !task?.asker) return
    // Find or create conversation
    const { data: existing } = await supabase
      .from('conversations')
      .select('*')
      .or(`and(participant_a.eq.${user.id},participant_b.eq.${task.asker_id}),and(participant_a.eq.${task.asker_id},participant_b.eq.${user.id})`)
      .maybeSingle()
    if (existing) {
      navigate(`/messages/${existing.id}`)
    } else {
      const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({ participant_a: user.id, participant_b: task.asker_id, task_id: task.id })
        .select()
        .single()
      if (!error && newConv) navigate(`/messages/${newConv.id}`)
    }
  }

  return (
    <div className="container-app py-6 lg:py-10">
      <Link to="/explore" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-ink-900">
        <ArrowLeft className="h-4 w-4" /> Back to explore
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Main content */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="card p-6">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="chip-primary">{task.category}</span>
                <TaskStatusBadge status={task.status} />
                {task.featured && <span className="chip bg-warning-50 text-warning-600">Featured</span>}
              </div>
              <h1 className="mb-3 text-2xl font-bold text-ink-900 lg:text-3xl">{task.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-ink-500">
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> Published {formatRelative(task.created_at)}</span>
                <span className="flex items-center gap-1.5"><Tag className="h-4 w-4" /> {task.category}</span>
                <span className="flex items-center gap-1.5"><MessageSquare className="h-4 w-4" /> {task.offers_count} offers</span>
              </div>
            </div>
          </motion.div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="mb-3 text-lg font-bold text-ink-900">Task description</h2>
            <p className="whitespace-pre-wrap text-ink-700">{task.description}</p>
            {task.required_skills.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold text-ink-700">Required skills</p>
                <div className="flex flex-wrap gap-2">
                  {task.required_skills.map((skill) => (
                    <span key={skill} className="chip-primary">{skill}</span>
                  ))}
                </div>
              </div>
            )}
            {task.attachments && task.attachments.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold text-ink-700">Attachments</p>
                <div className="space-y-2">
                  {(task.attachments as { name: string; url: string }[]).map((att, i) => (
                    <a key={i} href={att.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-ink-200 px-4 py-3 text-sm text-ink-700 transition-colors hover:bg-ink-50">
                      <Paperclip className="h-4 w-4 text-ink-400" />
                      {att.name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Commission breakdown */}
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-bold text-ink-900">Payment breakdown</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Tasker compensation</span>
                <span className="font-semibold text-ink-900">{formatCurrency(task.budget)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Asker pays (incl. 10% commission)</span>
                <span className="font-semibold text-ink-900">{formatCurrency(commission.askerPays)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Tasker receives (after 5% commission)</span>
                <span className="font-semibold text-success-600">{formatCurrency(commission.taskerReceives)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-ink-100 pt-3">
                <span className="text-sm font-medium text-ink-700">TaskAsap commission (15%)</span>
                <span className="font-bold text-primary-700">{formatCurrency(commission.totalCommission)}</span>
              </div>
            </div>
          </div>

          {/* Offers */}
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-900">Offers ({offers.length})</h2>
            </div>
            {offers.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-400">No offers yet. Be the first to submit one!</p>
            ) : (
              <div className="space-y-3">
                {offers.map((offer) => (
                  <div key={offer.id} className="rounded-2xl border border-ink-100 p-4">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {offer.tasker && <Avatar src={offer.tasker.avatar_url} name={offer.tasker.full_name || offer.tasker.username} size="md" />}
                        <div>
                          <Link to={`/taskers/${offer.tasker_id}`} className="font-semibold text-ink-900 hover:text-primary-700">
                            {offer.tasker?.full_name || offer.tasker?.username}
                          </Link>
                          {offer.tasker && <Rating value={offer.tasker.average_rating} count={offer.tasker.rating_count} size="sm" />}
                        </div>
                      </div>
                      <OfferStatusBadge status={offer.status} />
                    </div>
                    <p className="mb-3 text-sm text-ink-600">{offer.message}</p>
                    <div className="flex items-center justify-between border-t border-ink-50 pt-3">
                      <div className="flex gap-4 text-sm">
                        <span className="text-ink-500">Price: <span className="font-semibold text-ink-900">{formatCurrency(offer.proposed_price)}</span></span>
                        <span className="text-ink-500">Delivery: <span className="font-semibold text-ink-900">{offer.estimated_days} days</span></span>
                      </div>
                      {isOwner && offer.status === 'pending' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleRejectOffer(offer.id, offer.tasker_id)} className="btn-secondary px-3 py-1.5 text-sm">Decline</button>
                          <button onClick={() => handleAcceptOffer(offer.id, offer.tasker_id)} className="btn-primary px-3 py-1.5 text-sm">Accept</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          {/* Budget & deadline card */}
          <div className="card sticky top-32 p-6">
            <div className="mb-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Budget</span>
                <span className="text-xl font-bold text-primary-700">{formatCurrency(task.budget)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Deadline</span>
                <div className="text-right">
                  <p className="font-semibold text-ink-900">{formatDate(task.deadline)}</p>
                  <p className={cn('text-2xs', daysLeft > 3 ? 'text-ink-400' : daysLeft > 0 ? 'text-warning-600' : 'text-error-600')}>
                    {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {!isOwner && (
                <>
                  <button
                    onClick={() => user ? setShowOfferModal(true) : navigate('/signin')}
                    disabled={hasOffered}
                    className="btn-primary w-full py-3"
                  >
                    <Send className="h-4 w-4" />
                    {hasOffered ? 'Offer submitted' : 'Submit an Offer'}
                  </button>
                  <button onClick={() => user ? handleContact() : navigate('/signin')} className="btn-secondary w-full py-3">
                    <MessageSquare className="h-4 w-4" />
                    Contact Asker
                  </button>
                </>
              )}
              <button
                onClick={() => user ? toggleFavorite(task.id) : navigate('/signin')}
                className={cn('btn-secondary w-full py-3', fav && 'border-error-200 text-error-600')}
              >
                <Heart className={cn('h-4 w-4', fav && 'fill-current')} />
                {fav ? 'Saved' : 'Add to Favorites'}
              </button>
            </div>
          </div>

          {/* Asker profile */}
          {task.asker && (
            <div className="card p-6">
              <p className="mb-3 text-sm font-semibold text-ink-700">Posted by</p>
              <Link to={`/taskers/${task.asker_id}`} className="flex items-center gap-3 transition-opacity hover:opacity-80">
                <Avatar src={task.asker.avatar_url} name={task.asker.full_name || task.asker.username} size="lg" />
                <div>
                  <p className="font-semibold text-ink-900">{task.asker.full_name || task.asker.username}</p>
                  <p className="text-sm text-ink-500">@{task.asker.username}</p>
                  <Rating value={task.asker.average_rating} count={task.asker.rating_count} size="sm" />
                </div>
              </Link>
              <div className="mt-4 flex gap-4 border-t border-ink-100 pt-4 text-sm">
                <div>
                  <p className="font-semibold text-ink-900">{task.asker.completed_tasks}</p>
                  <p className="text-2xs text-ink-400">Tasks posted</p>
                </div>
                <div>
                  <p className="font-semibold text-ink-900">{formatRelative(task.asker.created_at)}</p>
                  <p className="text-2xs text-ink-400">Member since</p>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Related tasks */}
      {relatedTasks.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-ink-900">Related tasks</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTasks.map((t, i) => (
              <TaskCard key={t.id} task={t} asker={t.asker} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Offer modal */}
      <Modal open={showOfferModal} onClose={() => setShowOfferModal(false)} title="Submit an offer">
        <form onSubmit={handleSubmitOffer} className="p-6 space-y-4">
          {offerError && (
            <div className="flex items-center gap-2 rounded-xl bg-error-50 px-4 py-3 text-sm text-error-700">
              <AlertCircle className="h-4 w-4 shrink-0" /> {offerError}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Your price (€)</label>
              <input type="number" required min="1" step="0.01" value={offerForm.price} onChange={(e) => setOfferForm({ ...offerForm, price: e.target.value })} className="input" placeholder="100" />
            </div>
            <div>
              <label className="label">Delivery (days)</label>
              <input type="number" required min="1" value={offerForm.days} onChange={(e) => setOfferForm({ ...offerForm, days: e.target.value })} className="input" placeholder="5" />
            </div>
          </div>
          <div>
            <label className="label">Message to the Asker</label>
            <textarea required rows={4} value={offerForm.message} onChange={(e) => setOfferForm({ ...offerForm, message: e.target.value })} className="input resize-none" placeholder="Explain why you're the right person for this task..." />
          </div>
          <div className="rounded-xl bg-ink-50 p-4 text-sm">
            <p className="font-semibold text-ink-700">Commission breakdown</p>
            <div className="mt-2 space-y-1 text-ink-500">
              <p>Asker pays: <span className="font-medium text-ink-700">{formatCurrency(calculateCommission(parseFloat(offerForm.price) || 0).askerPays)}</span></p>
              <p>You receive: <span className="font-medium text-success-600">{formatCurrency(calculateCommission(parseFloat(offerForm.price) || 0).taskerReceives)}</span></p>
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowOfferModal(false)} className="btn-secondary flex-1 py-3">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 py-3">{submitting ? 'Sending...' : 'Submit offer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
