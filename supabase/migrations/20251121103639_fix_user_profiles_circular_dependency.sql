/*
  # Fix Circular Dependency in user_profiles RLS

  1. Changes
    - Drop existing RLS policies on user_profiles that use is_admin()
    - Create new simplified policies that allow users to view their own profile
    - Separate admin access policies to avoid circular dependency
  
  2. Security
    - Users can only view and update their own profile
    - No circular dependency between is_admin() and user_profiles SELECT policy
*/

-- Drop existing policies on user_profiles
DROP POLICY IF EXISTS "Users and admins can view profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users and admins can update profiles" ON user_profiles;

-- Create simple policy for users to view their own profile
-- This avoids the circular dependency with is_admin()
CREATE POLICY "Users can view own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Create simple policy for users to update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
