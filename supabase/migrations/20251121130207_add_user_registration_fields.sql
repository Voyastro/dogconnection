/*
  # Add User Registration Fields

  1. Changes to Tables
    - Add new columns to `user_profiles` table:
      - `username` (text, unique) - User's chosen identifier
      - `first_name` (text) - User's first name
      - `last_name` (text) - User's last name
      - `phone` (text) - Phone number
      - `street_address` (text) - Street address
      - `postal_code` (text) - Postal code
      - `city` (text) - City
      - `country` (text) - Country, default 'France'
      - `dog_name` (text, optional) - Dog's name
      - `dog_breed` (text, optional) - Dog's breed
      - `dog_age` (text, optional) - Dog's age
      - `learning_objectives` (text, optional) - Learning objectives
      - `challenges` (text, optional) - Challenges encountered
      - `email_verified` (boolean) - Email verification status
      - `payment_completed` (boolean) - Payment completion status
      - `verification_token` (text, optional) - Token for email verification
      - `verification_token_expires` (timestamptz, optional) - Token expiration

  2. Security
    - Maintain existing RLS policies
    - Add index on username for faster lookups
    - Add index on verification_token for email verification
*/

-- Add new columns to user_profiles
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'username'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN username text UNIQUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'first_name'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN first_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'last_name'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN last_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN phone text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'street_address'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN street_address text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'postal_code'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN postal_code text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'city'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'country'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN country text DEFAULT 'France';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'dog_name'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN dog_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'dog_breed'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN dog_breed text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'dog_age'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN dog_age text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'learning_objectives'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN learning_objectives text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'challenges'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN challenges text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'email_verified'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN email_verified boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'payment_completed'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN payment_completed boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'verification_token'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN verification_token text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'verification_token_expires'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN verification_token_expires timestamptz;
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON user_profiles(username);
CREATE INDEX IF NOT EXISTS idx_user_profiles_verification_token ON user_profiles(verification_token);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email_verified ON user_profiles(email_verified);
