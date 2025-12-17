/*
  # Schéma de la plateforme de formation canine

  1. Nouvelles Tables
    - `trainers`
      - `id` (uuid, clé primaire)
      - `name` (text) - Nom du formateur
      - `bio` (text) - Biographie
      - `specialties` (text[]) - Spécialités
      - `image_url` (text) - URL de la photo
      - `years_experience` (integer) - Années d'expérience
      - `created_at` (timestamptz)
    
    - `training_modules`
      - `id` (uuid, clé primaire)
      - `title` (text) - Titre du module
      - `description` (text) - Description
      - `detailed_content` (text) - Contenu détaillé
      - `price` (decimal) - Prix en euros
      - `duration_hours` (integer) - Durée en heures
      - `level` (text) - Niveau (débutant, intermédiaire, avancé)
      - `image_url` (text) - Image du module
      - `trainer_id` (uuid) - Référence au formateur
      - `created_at` (timestamptz)
    
    - `orders`
      - `id` (uuid, clé primaire)
      - `customer_email` (text) - Email du client
      - `customer_name` (text) - Nom du client
      - `module_id` (uuid) - Référence au module
      - `amount` (decimal) - Montant payé
      - `status` (text) - Statut de la commande
      - `stripe_payment_id` (text) - ID du paiement Stripe
      - `created_at` (timestamptz)

  2. Sécurité
    - Activer RLS sur toutes les tables
    - Politiques de lecture publique pour trainers et training_modules
    - Politiques restrictives pour orders
*/

CREATE TABLE IF NOT EXISTS trainers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  bio text NOT NULL,
  specialties text[] DEFAULT '{}',
  image_url text,
  years_experience integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS training_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  detailed_content text NOT NULL,
  price decimal(10,2) NOT NULL,
  duration_hours integer NOT NULL,
  level text NOT NULL CHECK (level IN ('débutant', 'intermédiaire', 'avancé')),
  image_url text,
  trainer_id uuid REFERENCES trainers(id),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_email text NOT NULL,
  customer_name text NOT NULL,
  module_id uuid REFERENCES training_modules(id) NOT NULL,
  amount decimal(10,2) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  stripe_payment_id text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view trainers"
  ON trainers FOR SELECT
  USING (true);

CREATE POLICY "Anyone can view training modules"
  ON training_modules FOR SELECT
  USING (true);

CREATE POLICY "Users can create orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  USING (customer_email = current_setting('request.jwt.claims', true)::json->>'email');

INSERT INTO trainers (name, bio, specialties, years_experience) VALUES
  ('Sophie Martin', 'Éducatrice canine certifiée avec une passion pour le renforcement positif. Spécialisée dans la rééducation comportementale des chiens anxieux et réactifs.', ARRAY['Comportement', 'Anxiété', 'Socialisation'], 8),
  ('Marc Dubois', 'Expert en sports canins et obéissance. Champion national d''agility, Marc combine compétition de haut niveau et formation accessible à tous.', ARRAY['Agility', 'Obéissance', 'Sports canins'], 12),
  ('Laura Petit', 'Comportementaliste spécialisée dans la communication canine. Formée aux méthodes douces et à la théorie de l''apprentissage animal.', ARRAY['Communication', 'Éducation positive', 'Chiots'], 6);

INSERT INTO training_modules (title, description, detailed_content, price, duration_hours, level, trainer_id) VALUES
  (
    'Les Fondamentaux de l''Éducation Canine',
    'Apprenez les bases essentielles pour établir une relation harmonieuse avec votre chien dès le départ.',
    'Ce module couvre tous les aspects fondamentaux : compréhension du langage canin, ordres de base (assis, couché, rappel), gestion de la laisse, propreté, et socialisation. Parfait pour les nouveaux propriétaires.',
    149.00,
    10,
    'débutant',
    (SELECT id FROM trainers WHERE name = 'Laura Petit')
  ),
  (
    'Gestion de l''Anxiété et du Stress',
    'Techniques avancées pour aider les chiens anxieux à retrouver confiance et sérénité.',
    'Module spécialisé abordant l''identification des signes de stress, les protocoles de désensibilisation, la contre-conditionnement, et la création d''un environnement sécurisant. Inclut des études de cas réels.',
    299.00,
    15,
    'intermédiaire',
    (SELECT id FROM trainers WHERE name = 'Sophie Martin')
  ),
  (
    'Agility et Sports Canins',
    'Initiez-vous aux sports canins et découvrez l''agility pour renforcer votre complicité.',
    'Formation complète à l''agility : techniques de parcours, entraînement progressif, préparation physique du chien, et compétition. Convient à tous les niveaux sportifs.',
    249.00,
    12,
    'intermédiaire',
    (SELECT id FROM trainers WHERE name = 'Marc Dubois')
  ),
  (
    'Éducation du Chiot (0-6 mois)',
    'Programme complet pour démarrer sur de bonnes bases avec votre chiot.',
    'Tout ce qu''il faut savoir pour les premiers mois : socialisation précoce, prévention des comportements indésirables, apprentissage de la propreté, mordillements, et création de routines positives.',
    189.00,
    8,
    'débutant',
    (SELECT id FROM trainers WHERE name = 'Laura Petit')
  ),
  (
    'Rééducation Comportementale Avancée',
    'Solutions professionnelles pour les problèmes comportementaux complexes.',
    'Module expert pour traiter agressivité, réactivité, anxiété de séparation sévère, et phobies. Approche scientifique basée sur les dernières recherches en comportement animal.',
    449.00,
    20,
    'avancé',
    (SELECT id FROM trainers WHERE name = 'Sophie Martin')
  ),
  (
    'Obéissance de Compétition',
    'Préparez votre chien aux concours d''obéissance avec des techniques de champion.',
    'Formation intensive aux exercices de compétition : marche au pied précise, positions à distance, rappels, sauts, et rapport d''objets. Préparation mentale et physique incluse.',
    349.00,
    18,
    'avancé',
    (SELECT id FROM trainers WHERE name = 'Marc Dubois')
  );
