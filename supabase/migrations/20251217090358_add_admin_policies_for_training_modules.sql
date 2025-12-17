/*
  # Add Admin Policies for Training Modules Management

  1. Changes
    - Add INSERT policy for admins on training_modules table
    - Add UPDATE policy for admins on training_modules table
    - Add DELETE policy for admins on training_modules table
  
  2. Security
    - Only users with admin role can insert, update, or delete training modules
    - Uses direct check against user_profiles table to verify admin status
*/

-- Create INSERT policy for admins on training_modules table
CREATE POLICY "Admins can insert training modules"
  ON training_modules
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Create UPDATE policy for admins on training_modules table
CREATE POLICY "Admins can update training modules"
  ON training_modules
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

-- Create DELETE policy for admins on training_modules table
CREATE POLICY "Admins can delete training modules"
  ON training_modules
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );
