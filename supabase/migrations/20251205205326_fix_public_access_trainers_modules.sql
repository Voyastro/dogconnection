/*
  # Permettre l'accès public aux formateurs et formations
  
  1. Modifications
    - Supprime les anciennes policies restrictives
    - Crée de nouvelles policies permettant l'accès public (anon + authenticated)
    - Les visiteurs NON connectés peuvent maintenant voir les formations et formateurs
    
  2. Sécurité
    - SELECT public pour trainers et training_modules (lecture seule)
    - Seuls les admins peuvent modifier (policies existantes conservées)
*/

-- Supprimer les anciennes policies restrictives
DROP POLICY IF EXISTS "Anyone can view trainers" ON trainers;
DROP POLICY IF EXISTS "Anyone can view training modules" ON training_modules;

-- Créer les nouvelles policies avec accès public
CREATE POLICY "Public can view trainers"
  ON trainers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public can view training modules"
  ON training_modules FOR SELECT
  TO anon, authenticated
  USING (true);
