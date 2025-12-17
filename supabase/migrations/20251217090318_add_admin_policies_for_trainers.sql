/*
  # Add Admin Policies for Trainers Management

  1. Changes
    - Add INSERT policy for admins on trainers table
    - Add UPDATE policy for admins on trainers table
    - Add DELETE policy for admins on trainers table
  
  2. Security
    - Only users with admin role can insert, update, or delete trainers
    - Uses the is_admin() function to verify admin status
*/

-- Create INSERT policy for admins on trainers table
CREATE POLICY "Admins can insert trainers"
  ON trainers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Create UPDATE policy for admins on trainers table
CREATE POLICY "Admins can update trainers"
  ON trainers
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Create DELETE policy for admins on trainers table
CREATE POLICY "Admins can delete trainers"
  ON trainers
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );
