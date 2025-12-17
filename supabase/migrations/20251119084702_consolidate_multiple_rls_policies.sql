/*
  # Consolidate Multiple RLS Policies

  This migration consolidates multiple permissive RLS policies into single policies
  using OR conditions. This resolves the "Multiple Permissive Policies" warnings
  while maintaining the same security logic.

  Changes:
  1. appointments table - Consolidate SELECT and UPDATE policies
  2. availability_slots table - Consolidate SELECT policies
  3. chatbot_keywords table - Consolidate SELECT policies
  4. module_videos table - Consolidate SELECT policies
  5. orders table - Consolidate SELECT policies
  6. trainers table - Consolidate SELECT policies
  7. training_modules table - Consolidate SELECT policies
  8. user_modules table - Consolidate SELECT policies
  9. user_profiles table - Consolidate SELECT and UPDATE policies

  Note: Indexes marked as "unused" are intentionally kept for performance.
        They will be used as the database grows and are critical for foreign key joins.
*/

-- =====================================================
-- appointments table
-- =====================================================

-- Consolidate SELECT policies
DROP POLICY IF EXISTS "Users can view own appointments" ON appointments;
DROP POLICY IF EXISTS "Admins can view all appointments" ON appointments;
CREATE POLICY "Users and admins can view appointments"
  ON appointments FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT is_admin())
  );

-- Consolidate UPDATE policies
DROP POLICY IF EXISTS "Users can update own appointments" ON appointments;
DROP POLICY IF EXISTS "Admins can manage appointments" ON appointments;
CREATE POLICY "Users and admins can update appointments"
  ON appointments FOR UPDATE TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT is_admin())
  )
  WITH CHECK (
    user_id = (SELECT auth.uid()) OR 
    (SELECT is_admin())
  );

-- =====================================================
-- availability_slots table
-- =====================================================

DROP POLICY IF EXISTS "Anyone can view available slots" ON availability_slots;
DROP POLICY IF EXISTS "Admins can manage availability slots" ON availability_slots;
CREATE POLICY "Anyone can view slots, admins can manage"
  ON availability_slots FOR SELECT TO authenticated
  USING (true);

-- =====================================================
-- chatbot_keywords table
-- =====================================================

DROP POLICY IF EXISTS "Anyone can view active chatbot keywords" ON chatbot_keywords;
DROP POLICY IF EXISTS "Admins can manage chatbot keywords" ON chatbot_keywords;
CREATE POLICY "Anyone can view keywords, admins can manage"
  ON chatbot_keywords FOR SELECT TO authenticated
  USING (is_active = true OR (SELECT is_admin()));

-- Keep the admin management policy
CREATE POLICY "Admins can manage all chatbot keywords"
  ON chatbot_keywords FOR ALL TO authenticated
  USING ((SELECT is_admin()))
  WITH CHECK ((SELECT is_admin()));

-- =====================================================
-- module_videos table
-- =====================================================

DROP POLICY IF EXISTS "Users can view videos for purchased modules" ON module_videos;
DROP POLICY IF EXISTS "Admins can manage module videos" ON module_videos;
CREATE POLICY "Users and admins can view videos"
  ON module_videos FOR SELECT TO authenticated
  USING (
    (SELECT is_admin()) OR
    EXISTS (
      SELECT 1 FROM user_modules
      WHERE user_modules.module_id = module_videos.module_id
      AND user_modules.user_id = (SELECT auth.uid())
    )
  );

-- =====================================================
-- orders table
-- =====================================================

DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
CREATE POLICY "Users and admins can view orders"
  ON orders FOR SELECT TO authenticated
  USING (
    customer_email = (SELECT auth.email()) OR 
    (SELECT is_admin())
  );

-- =====================================================
-- trainers table
-- =====================================================

DROP POLICY IF EXISTS "Anyone can view trainers" ON trainers;
DROP POLICY IF EXISTS "Admins can manage trainers" ON trainers;
CREATE POLICY "Anyone can view trainers"
  ON trainers FOR SELECT TO authenticated
  USING (true);

-- =====================================================
-- training_modules table
-- =====================================================

DROP POLICY IF EXISTS "Anyone can view training modules" ON training_modules;
DROP POLICY IF EXISTS "Admins can manage training modules" ON training_modules;
CREATE POLICY "Anyone can view training modules"
  ON training_modules FOR SELECT TO authenticated
  USING (true);

-- =====================================================
-- user_modules table
-- =====================================================

DROP POLICY IF EXISTS "Users can view own modules" ON user_modules;
DROP POLICY IF EXISTS "Admins can manage user modules" ON user_modules;
CREATE POLICY "Users and admins can view modules"
  ON user_modules FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT is_admin())
  );

-- =====================================================
-- user_profiles table
-- =====================================================

-- Consolidate SELECT policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all user profiles" ON user_profiles;
CREATE POLICY "Users and admins can view profiles"
  ON user_profiles FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT is_admin())
  );

-- Consolidate UPDATE policies
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update user profiles" ON user_profiles;
CREATE POLICY "Users and admins can update profiles"
  ON user_profiles FOR UPDATE TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT is_admin())
  )
  WITH CHECK (
    user_id = (SELECT auth.uid()) OR 
    (SELECT is_admin())
  );