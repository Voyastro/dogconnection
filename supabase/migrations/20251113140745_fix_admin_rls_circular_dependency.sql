/*
  # Correction de la dépendance circulaire dans les politiques RLS

  ## Problème
  Les politiques RLS pour vérifier si un utilisateur est admin créent une dépendance circulaire:
  - Pour lire user_profiles, on vérifie si l'utilisateur est admin
  - Pour savoir si l'utilisateur est admin, on doit lire user_profiles
  
  ## Solution
  Créer une fonction `is_admin()` qui utilise SECURITY DEFINER pour contourner RLS
  et permettre la vérification du rôle admin sans dépendance circulaire.
  
  ## Changements
  1. Créer la fonction `is_admin()` avec SECURITY DEFINER
  2. Supprimer les politiques admin existantes qui créent la boucle
  3. Recréer les politiques en utilisant la fonction `is_admin()`
*/

-- Créer une fonction sécurisée pour vérifier si l'utilisateur est admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM user_profiles
    WHERE user_id = auth.uid()
    AND role = 'admin'
  );
END;
$$;

-- Supprimer les anciennes politiques qui créent la dépendance circulaire
DROP POLICY IF EXISTS "Admins can view all user profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update user profiles" ON user_profiles;

-- Recréer les politiques en utilisant la fonction is_admin()
CREATE POLICY "Admins can view all user profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    is_admin() OR auth.uid() = user_id
  );

CREATE POLICY "Admins can update user profiles"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (
    is_admin() OR auth.uid() = user_id
  )
  WITH CHECK (
    is_admin() OR auth.uid() = user_id
  );
