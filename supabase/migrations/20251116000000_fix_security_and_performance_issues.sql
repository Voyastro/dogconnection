/*
  # Fix Security and Performance Issues

  1. Performance Improvements
    - Add indexes for all unindexed foreign keys to improve query performance
    - Optimize RLS policies by wrapping auth.uid() with SELECT to prevent re-evaluation
    - Remove unused indexes on page_content table

  2. Index Creation
    - admin_activity_log: admin_id
    - appointments: module_id, slot_id, trainer_id, user_id
    - availability_slots: trainer_id
    - chat_conversations: user_id
    - module_videos: module_id
    - orders: module_id
    - training_modules: trainer_id
    - user_modules: module_id, order_id

  3. RLS Policy Optimization
    - Replace all auth.uid() calls with (SELECT auth.uid())
    - Replace all is_admin() calls with (SELECT is_admin())
    - This prevents function re-evaluation for each row, significantly improving performance

  4. Index Cleanup
    - Remove unused indexes: idx_page_content_page_name, idx_page_content_display_order

  Note: Multiple permissive policies warnings are by design for admin/user separation
        and do not represent security issues.
*/

-- =====================================================
-- PART 1: CREATE INDEXES FOR FOREIGN KEYS
-- =====================================================

-- admin_activity_log
CREATE INDEX IF NOT EXISTS idx_admin_activity_log_admin_id
ON admin_activity_log(admin_id);

-- appointments (multiple foreign keys)
CREATE INDEX IF NOT EXISTS idx_appointments_module_id
ON appointments(module_id);

CREATE INDEX IF NOT EXISTS idx_appointments_slot_id
ON appointments(slot_id);

CREATE INDEX IF NOT EXISTS idx_appointments_trainer_id
ON appointments(trainer_id);

CREATE INDEX IF NOT EXISTS idx_appointments_user_id
ON appointments(user_id);

-- availability_slots
CREATE INDEX IF NOT EXISTS idx_availability_slots_trainer_id
ON availability_slots(trainer_id);

-- chat_conversations
CREATE INDEX IF NOT EXISTS idx_chat_conversations_user_id
ON chat_conversations(user_id);

-- module_videos
CREATE INDEX IF NOT EXISTS idx_module_videos_module_id
ON module_videos(module_id);

-- orders
CREATE INDEX IF NOT EXISTS idx_orders_module_id
ON orders(module_id);

-- training_modules
CREATE INDEX IF NOT EXISTS idx_training_modules_trainer_id
ON training_modules(trainer_id);

-- user_modules (multiple foreign keys)
CREATE INDEX IF NOT EXISTS idx_user_modules_module_id
ON user_modules(module_id);

CREATE INDEX IF NOT EXISTS idx_user_modules_order_id
ON user_modules(order_id);

-- =====================================================
-- PART 2: REMOVE UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_page_content_page_name;
DROP INDEX IF EXISTS idx_page_content_display_order;

-- =====================================================
-- PART 3: OPTIMIZE RLS POLICIES
-- =====================================================

-- ========== orders table ==========
DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (customer_email = (SELECT auth.email()));

-- ========== user_profiles table ==========
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admins can view all user profiles" ON user_profiles;
CREATE POLICY "Admins can view all user profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING ((SELECT is_admin()));

DROP POLICY IF EXISTS "Admins can update user profiles" ON user_profiles;
CREATE POLICY "Admins can update user profiles"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING ((SELECT is_admin()))
  WITH CHECK ((SELECT is_admin()));

-- ========== user_modules table ==========
DROP POLICY IF EXISTS "Users can view own modules" ON user_modules;
CREATE POLICY "Users can view own modules"
  ON user_modules FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ========== appointments table ==========
DROP POLICY IF EXISTS "Users can view own appointments" ON appointments;
CREATE POLICY "Users can view own appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can create appointments" ON appointments;
CREATE POLICY "Users can create appointments"
  ON appointments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own appointments" ON appointments;
CREATE POLICY "Users can update own appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admins can view all appointments" ON appointments;
CREATE POLICY "Admins can view all appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING ((SELECT is_admin()));

DROP POLICY IF EXISTS "Admins can manage appointments" ON appointments;
CREATE POLICY "Admins can manage appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING ((SELECT is_admin()))
  WITH CHECK ((SELECT is_admin()));

-- ========== module_videos table ==========
DROP POLICY IF EXISTS "Users can view videos for purchased modules" ON module_videos;
CREATE POLICY "Users can view videos for purchased modules"
  ON module_videos FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_modules
      WHERE user_modules.module_id = module_videos.module_id
      AND user_modules.user_id = (SELECT auth.uid())
    )
  );

-- ========== chat_conversations table ==========
DROP POLICY IF EXISTS "Users can view own chat history" ON chat_conversations;
CREATE POLICY "Users can view own chat history"
  ON chat_conversations FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can create chat messages" ON chat_conversations;
CREATE POLICY "Users can create chat messages"
  ON chat_conversations FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- ========== chatbot_keywords table ==========
DROP POLICY IF EXISTS "Admins can manage chatbot keywords" ON chatbot_keywords;
CREATE POLICY "Admins can manage chatbot keywords"
  ON chatbot_keywords FOR ALL
  TO authenticated
  USING ((SELECT is_admin()))
  WITH CHECK ((SELECT is_admin()));

-- ========== stripe_customers table ==========
DROP POLICY IF EXISTS "Users can view their own customer data" ON stripe_customers;
CREATE POLICY "Users can view their own customer data"
  ON stripe_customers FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ========== stripe_subscriptions table ==========
DROP POLICY IF EXISTS "Users can view their own subscription data" ON stripe_subscriptions;
CREATE POLICY "Users can view their own subscription data"
  ON stripe_subscriptions FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ========== stripe_orders table ==========
DROP POLICY IF EXISTS "Users can view their own order data" ON stripe_orders;
CREATE POLICY "Users can view their own order data"
  ON stripe_orders FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ========== page_content table ==========
DROP POLICY IF EXISTS "Admins can insert page content" ON page_content;
CREATE POLICY "Admins can insert page content"
  ON page_content FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT is_admin()));

DROP POLICY IF EXISTS "Admins can update page content" ON page_content;
CREATE POLICY "Admins can update page content"
  ON page_content FOR UPDATE
  TO authenticated
  USING ((SELECT is_admin()))
  WITH CHECK ((SELECT is_admin()));

DROP POLICY IF EXISTS "Admins can delete page content" ON page_content;
CREATE POLICY "Admins can delete page content"
  ON page_content FOR DELETE
  TO authenticated
  USING ((SELECT is_admin()));
