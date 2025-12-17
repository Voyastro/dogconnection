/*
  # Mise à jour de toutes les politiques admin pour utiliser is_admin()

  ## Problème
  Certaines politiques admin utilisent encore l'ancienne vérification avec EXISTS
  qui peut créer des dépendances circulaires et ralentir les requêtes.

  ## Solution
  Remplacer toutes les politiques admin pour utiliser la fonction is_admin()
  qui utilise SECURITY DEFINER pour contourner RLS.

  ## Changements
  1. Supprimer toutes les anciennes politiques admin
  2. Recréer les politiques en utilisant is_admin()
*/

-- Supprimer les anciennes politiques admin
DROP POLICY IF EXISTS "Admins can manage trainers" ON trainers;
DROP POLICY IF EXISTS "Admins can manage training modules" ON training_modules;
DROP POLICY IF EXISTS "Admins can view all activity logs" ON admin_activity_log;
DROP POLICY IF EXISTS "Admins can create activity logs" ON admin_activity_log;
DROP POLICY IF EXISTS "Admins can manage availability slots" ON availability_slots;
DROP POLICY IF EXISTS "Admins can manage module videos" ON module_videos;
DROP POLICY IF EXISTS "Admins can manage user modules" ON user_modules;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;

-- Recréer les politiques avec is_admin()
CREATE POLICY "Admins can manage trainers"
  ON trainers FOR ALL
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage training modules"
  ON training_modules FOR ALL
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can view all activity logs"
  ON admin_activity_log FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can create activity logs"
  ON admin_activity_log FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can manage availability slots"
  ON availability_slots FOR ALL
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage module videos"
  ON module_videos FOR ALL
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage user modules"
  ON user_modules FOR ALL
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (is_admin());
