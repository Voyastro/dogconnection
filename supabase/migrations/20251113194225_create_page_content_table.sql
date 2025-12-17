/*
  # Création de la table pour le contenu éditable des pages

  1. Nouvelle Table
    - `page_content`
      - `id` (uuid, clé primaire)
      - `page_name` (text) - Nom de la page (home, trainers, modules, etc.)
      - `section_key` (text) - Clé identifiant la section (hero_title, hero_subtitle, etc.)
      - `content_type` (text) - Type de contenu (text, html, image_url)
      - `content_value` (text) - Valeur du contenu
      - `display_order` (integer) - Ordre d'affichage dans l'interface admin
      - `description` (text) - Description pour l'admin
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Sécurité
    - Activer RLS sur `page_content`
    - Tout le monde peut lire le contenu
    - Seuls les admins peuvent modifier le contenu
  
  3. Données Initiales
    - Insérer le contenu par défaut de toutes les pages
*/

CREATE TABLE IF NOT EXISTS page_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_name text NOT NULL,
  section_key text NOT NULL,
  content_type text NOT NULL DEFAULT 'text',
  content_value text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(page_name, section_key)
);

ALTER TABLE page_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view page content"
  ON page_content
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can insert page content"
  ON page_content
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update page content"
  ON page_content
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

CREATE POLICY "Admins can delete page content"
  ON page_content
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Insérer le contenu par défaut de la page d'accueil
INSERT INTO page_content (page_name, section_key, content_type, content_value, display_order, description) VALUES
  ('home', 'hero_title', 'text', 'Éducation Canine Professionnelle', 10, 'Titre principal de la bannière'),
  ('home', 'hero_subtitle', 'text', 'Formations en ligne et accompagnement personnalisé pour une relation harmonieuse avec votre chien', 20, 'Sous-titre de la bannière'),
  ('home', 'hero_cta_primary', 'text', 'Découvrir nos formations', 30, 'Texte du bouton principal'),
  ('home', 'hero_cta_secondary', 'text', 'Nos formateurs', 40, 'Texte du bouton secondaire'),
  ('home', 'about_title', 'text', 'Pourquoi choisir CaninÉdu ?', 50, 'Titre de la section "À propos"'),
  ('home', 'feature_1_title', 'text', 'Formations Certifiées', 60, 'Titre de la première fonctionnalité'),
  ('home', 'feature_1_desc', 'text', 'Des modules développés par des éducateurs canins professionnels certifiés', 70, 'Description de la première fonctionnalité'),
  ('home', 'feature_2_title', 'text', 'Suivi Personnalisé', 80, 'Titre de la deuxième fonctionnalité'),
  ('home', 'feature_2_desc', 'text', 'Bénéficiez d''un accompagnement individualisé tout au long de votre parcours', 90, 'Description de la deuxième fonctionnalité'),
  ('home', 'feature_3_title', 'text', 'Flexibilité Totale', 100, 'Titre de la troisième fonctionnalité'),
  ('home', 'feature_3_desc', 'text', 'Apprenez à votre rythme, où vous voulez, quand vous voulez', 110, 'Description de la troisième fonctionnalité')
ON CONFLICT (page_name, section_key) DO NOTHING;

-- Contenu de la page des formateurs
INSERT INTO page_content (page_name, section_key, content_type, content_value, display_order, description) VALUES
  ('trainers', 'hero_title', 'text', 'Nos Formateurs Experts', 10, 'Titre principal de la page formateurs'),
  ('trainers', 'hero_subtitle', 'text', 'Une équipe passionnée et certifiée pour vous accompagner', 20, 'Sous-titre de la page formateurs')
ON CONFLICT (page_name, section_key) DO NOTHING;

-- Contenu de la page des modules
INSERT INTO page_content (page_name, section_key, content_type, content_value, display_order, description) VALUES
  ('modules', 'hero_title', 'text', 'Nos Formations', 10, 'Titre principal de la page formations'),
  ('modules', 'hero_subtitle', 'text', 'Des programmes complets pour tous les niveaux', 20, 'Sous-titre de la page formations')
ON CONFLICT (page_name, section_key) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_page_content_page_name ON page_content(page_name);
CREATE INDEX IF NOT EXISTS idx_page_content_display_order ON page_content(display_order);