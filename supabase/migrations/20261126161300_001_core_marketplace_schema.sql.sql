/*
# TaskAsap Core Marketplace Schema

## Overview
Creates the foundational database schema for TaskAsap, a digital services marketplace
connecting Askers (who need tasks done) with Taskers (who complete them).

## New Tables
1. `profiles` — public user profiles linked to auth.users.
2. `categories` — marketplace categories.
3. `tasks` — tasks published by Askers.
4. `offers` — offers submitted by Taskers on tasks.
5. `offer_messages` — negotiation thread within an offer.
6. `conversations` — 1:1 message threads between two users.
7. `messages` — individual messages within a conversation.
8. `favorites` — saved tasks by a user.
9. `follows` — user follows a Tasker.
10. `notifications` — in-app notifications.
11. `reviews` — ratings and reviews after task completion.

## Security
- RLS enabled on ALL tables.
- All policies scoped to `authenticated` (app has sign-in).
- Owner columns default to `auth.uid()`.
- Profiles publicly readable; edits restricted to owner.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text,
  bio text,
  avatar_url text,
  location text,
  is_tasker boolean NOT NULL DEFAULT true,
  skills text[] NOT NULL DEFAULT '{}',
  categories text[] NOT NULL DEFAULT '{}',
  hourly_rate numeric(10,2),
  fixed_price_min numeric(10,2),
  fixed_price_max numeric(10,2),
  availability text NOT NULL DEFAULT 'available',
  portfolio jsonb NOT NULL DEFAULT '[]'::jsonb,
  completed_tasks integer NOT NULL DEFAULT 0,
  average_rating numeric(2,1) NOT NULL DEFAULT 0,
  rating_count integer NOT NULL DEFAULT 0,
  followers_count integer NOT NULL DEFAULT 0,
  following_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_public_read" ON profiles;
CREATE POLICY "profiles_public_read" ON profiles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text NOT NULL DEFAULT 'LayoutGrid',
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON categories TO authenticated;

DROP POLICY IF EXISTS "categories_read" ON categories;
CREATE POLICY "categories_read" ON categories FOR SELECT TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  budget numeric(10,2) NOT NULL,
  deadline date NOT NULL,
  required_skills text[] NOT NULL DEFAULT '{}',
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_negotiation','assigned','in_progress','completed','cancelled','closed')),
  featured boolean NOT NULL DEFAULT false,
  offers_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO authenticated;

DROP POLICY IF EXISTS "tasks_public_read" ON tasks;
CREATE POLICY "tasks_public_read" ON tasks FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "tasks_insert_own" ON tasks;
CREATE POLICY "tasks_insert_own" ON tasks FOR INSERT TO authenticated WITH CHECK (auth.uid() = asker_id);

DROP POLICY IF EXISTS "tasks_update_own" ON tasks;
CREATE POLICY "tasks_update_own" ON tasks FOR UPDATE TO authenticated USING (auth.uid() = asker_id) WITH CHECK (auth.uid() = asker_id);

DROP POLICY IF EXISTS "tasks_delete_own" ON tasks;
CREATE POLICY "tasks_delete_own" ON tasks FOR DELETE TO authenticated USING (auth.uid() = asker_id);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category);
CREATE INDEX IF NOT EXISTS idx_tasks_asker ON tasks(asker_id);
CREATE INDEX IF NOT EXISTS idx_tasks_created ON tasks(created_at DESC);

CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  tasker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  proposed_price numeric(10,2) NOT NULL,
  estimated_days integer NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','negotiating','withdrawn')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON offers TO authenticated;

DROP POLICY IF EXISTS "offers_read_participants" ON offers;
CREATE POLICY "offers_read_participants" ON offers FOR SELECT TO authenticated
USING (
  auth.uid() = tasker_id
  OR EXISTS (SELECT 1 FROM tasks WHERE tasks.id = offers.task_id AND tasks.asker_id = auth.uid())
);

DROP POLICY IF EXISTS "offers_insert_own" ON offers;
CREATE POLICY "offers_insert_own" ON offers FOR INSERT TO authenticated WITH CHECK (auth.uid() = tasker_id);

DROP POLICY IF EXISTS "offers_update_own_tasker" ON offers;
CREATE POLICY "offers_update_own_tasker" ON offers FOR UPDATE TO authenticated
USING (auth.uid() = tasker_id) WITH CHECK (auth.uid() = tasker_id);

DROP POLICY IF EXISTS "offers_update_asker_status" ON offers;
CREATE POLICY "offers_update_asker_status" ON offers FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM tasks WHERE tasks.id = offers.task_id AND tasks.asker_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM tasks WHERE tasks.id = offers.task_id AND tasks.asker_id = auth.uid()));

DROP POLICY IF EXISTS "offers_delete_own" ON offers;
CREATE POLICY "offers_delete_own" ON offers FOR DELETE TO authenticated USING (auth.uid() = tasker_id);

CREATE INDEX IF NOT EXISTS idx_offers_task ON offers(task_id);
CREATE INDEX IF NOT EXISTS idx_offers_tasker ON offers(tasker_id);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers(status);

CREATE TABLE IF NOT EXISTS offer_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  proposed_price numeric(10,2),
  proposed_days integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE offer_messages ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON offer_messages TO authenticated;

DROP POLICY IF EXISTS "offer_msgs_read_participants" ON offer_messages;
CREATE POLICY "offer_msgs_read_participants" ON offer_messages FOR SELECT TO authenticated
USING (
  auth.uid() = sender_id
  OR EXISTS (
    SELECT 1 FROM offers o
    WHERE o.id = offer_messages.offer_id
    AND (o.tasker_id = auth.uid()
         OR EXISTS (SELECT 1 FROM tasks t WHERE t.id = o.task_id AND t.asker_id = auth.uid()))
  )
);

DROP POLICY IF EXISTS "offer_msgs_insert_participants" ON offer_messages;
CREATE POLICY "offer_msgs_insert_participants" ON offer_messages FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = sender_id
  AND EXISTS (
    SELECT 1 FROM offers o
    WHERE o.id = offer_messages.offer_id
    AND (o.tasker_id = auth.uid()
         OR EXISTS (SELECT 1 FROM tasks t WHERE t.id = o.task_id AND t.asker_id = auth.uid()))
  )
);

CREATE INDEX IF NOT EXISTS idx_offer_msgs_offer ON offer_messages(offer_id);

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_a uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  participant_b uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  task_id uuid REFERENCES tasks(id) ON DELETE SET NULL,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON conversations TO authenticated;

DROP POLICY IF EXISTS "conversations_read_participants" ON conversations;
CREATE POLICY "conversations_read_participants" ON conversations FOR SELECT TO authenticated
USING (auth.uid() = participant_a OR auth.uid() = participant_b);

DROP POLICY IF EXISTS "conversations_insert_participants" ON conversations;
CREATE POLICY "conversations_insert_participants" ON conversations FOR INSERT TO authenticated
WITH CHECK (auth.uid() = participant_a OR auth.uid() = participant_b);

DROP POLICY IF EXISTS "conversations_update_participants" ON conversations;
CREATE POLICY "conversations_update_participants" ON conversations FOR UPDATE TO authenticated
USING (auth.uid() = participant_a OR auth.uid() = participant_b)
WITH CHECK (auth.uid() = participant_a OR auth.uid() = participant_b);

CREATE INDEX IF NOT EXISTS idx_conversations_participants ON conversations(participant_a, participant_b);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON messages TO authenticated;

DROP POLICY IF EXISTS "messages_read_participants" ON messages;
CREATE POLICY "messages_read_participants" ON messages FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = messages.conversation_id
    AND (c.participant_a = auth.uid() OR c.participant_b = auth.uid())
  )
);

DROP POLICY IF EXISTS "messages_insert_participants" ON messages;
CREATE POLICY "messages_insert_participants" ON messages FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = sender_id
  AND EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = messages.conversation_id
    AND (c.participant_a = auth.uid() OR c.participant_b = auth.uid())
  )
);

DROP POLICY IF EXISTS "messages_update_participants" ON messages;
CREATE POLICY "messages_update_participants" ON messages FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = messages.conversation_id
    AND (c.participant_a = auth.uid() OR c.participant_b = auth.uid())
  )
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at DESC);

CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, task_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON favorites TO authenticated;

DROP POLICY IF EXISTS "favorites_read_own" ON favorites;
CREATE POLICY "favorites_read_own" ON favorites FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_insert_own" ON favorites;
CREATE POLICY "favorites_insert_own" ON favorites FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_delete_own" ON favorites;
CREATE POLICY "favorites_delete_own" ON favorites FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);

CREATE TABLE IF NOT EXISTS follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  tasker_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(follower_id, tasker_id)
);

ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON follows TO authenticated;

DROP POLICY IF EXISTS "follows_read_own" ON follows;
CREATE POLICY "follows_read_own" ON follows FOR SELECT TO authenticated USING (auth.uid() = follower_id OR auth.uid() = tasker_id);

DROP POLICY IF EXISTS "follows_insert_own" ON follows;
CREATE POLICY "follows_insert_own" ON follows FOR INSERT TO authenticated WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS "follows_delete_own" ON follows;
CREATE POLICY "follows_delete_own" ON follows FOR DELETE TO authenticated USING (auth.uid() = follower_id);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_tasker ON follows(tasker_id);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('new_offer','offer_accepted','offer_rejected','new_message','task_status','negotiation_update','new_review','new_follow')),
  title text NOT NULL,
  body text,
  related_id uuid,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON notifications TO authenticated;

DROP POLICY IF EXISTS "notifications_read_own" ON notifications;
CREATE POLICY "notifications_read_own" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_insert_own" ON notifications;
CREATE POLICY "notifications_insert_own" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON notifications;
CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_delete_own" ON notifications;
CREATE POLICY "notifications_delete_own" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read, created_at DESC);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  reviewee_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(task_id, reviewer_id)
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON reviews TO authenticated;

DROP POLICY IF EXISTS "reviews_public_read" ON reviews;
CREATE POLICY "reviews_public_read" ON reviews FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "reviews_insert_participants" ON reviews;
CREATE POLICY "reviews_insert_participants" ON reviews FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = reviewer_id
  AND EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = reviews.task_id
    AND (t.asker_id = auth.uid() OR t.asker_id = reviews.reviewee_id)
  )
);

CREATE INDEX IF NOT EXISTS idx_reviews_reviewee ON reviews(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_task ON reviews(task_id);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON profiles;
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS tasks_set_updated_at ON tasks;
CREATE TRIGGER tasks_set_updated_at BEFORE UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS offers_set_updated_at ON offers;
CREATE TRIGGER offers_set_updated_at BEFORE UPDATE ON offers
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
