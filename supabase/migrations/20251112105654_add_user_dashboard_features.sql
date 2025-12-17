/*
  # Ajout des fonctionnalités d'espace personnel

  1. Nouvelles Tables
    - `user_profiles`
      - `id` (uuid, clé primaire)
      - `user_id` (uuid) - Référence à auth.users
      - `full_name` (text) - Nom complet
      - `email` (text) - Email
      - `created_at` (timestamptz)
    
    - `user_modules`
      - `id` (uuid, clé primaire)
      - `user_id` (uuid) - Référence à user_profiles
      - `module_id` (uuid) - Référence à training_modules
      - `order_id` (uuid) - Référence à orders
      - `purchased_at` (timestamptz)
      - `access_expires_at` (timestamptz) - Null = accès à vie
    
    - `availability_slots`
      - `id` (uuid, clé primaire)
      - `trainer_id` (uuid) - Référence à trainers
      - `date` (date) - Date du créneau
      - `start_time` (time) - Heure de début
      - `end_time` (time) - Heure de fin
      - `slot_type` (text) - Type (presentiel/visio)
      - `is_available` (boolean) - Disponible ou non
      - `created_at` (timestamptz)
    
    - `appointments`
      - `id` (uuid, clé primaire)
      - `user_id` (uuid) - Référence à user_profiles
      - `trainer_id` (uuid) - Référence à trainers
      - `slot_id` (uuid) - Référence à availability_slots
      - `module_id` (uuid) - Référence à training_modules
      - `appointment_type` (text) - Type (presentiel/visio)
      - `status` (text) - Statut (pending/confirmed/cancelled)
      - `notes` (text) - Notes utilisateur
      - `meeting_link` (text) - Lien visio si applicable
      - `created_at` (timestamptz)
    
    - `module_videos`
      - `id` (uuid, clé primaire)
      - `module_id` (uuid) - Référence à training_modules
      - `title` (text) - Titre de la vidéo
      - `description` (text) - Description
      - `video_url` (text) - URL de la vidéo
      - `duration_minutes` (integer) - Durée en minutes
      - `order_index` (integer) - Ordre d'affichage
      - `created_at` (timestamptz)
    
    - `chatbot_keywords`
      - `id` (uuid, clé primaire)
      - `keyword` (text) - Mot-clé
      - `response` (text) - Réponse du chatbot
      - `category` (text) - Catégorie
      - `is_active` (boolean) - Actif ou non
      - `created_at` (timestamptz)
    
    - `chat_conversations`
      - `id` (uuid, clé primaire)
      - `user_id` (uuid) - Référence à user_profiles
      - `message` (text) - Message de l'utilisateur
      - `response` (text) - Réponse du bot
      - `matched_keyword` (text) - Mot-clé détecté
      - `created_at` (timestamptz)

  2. Sécurité
    - Activer RLS sur toutes les nouvelles tables
    - Politiques pour que les utilisateurs ne voient que leurs propres données
    - Politiques pour les vidéos accessibles uniquement aux acheteurs
    - Politiques pour les disponibilités publiques mais rendez-vous privés
*/

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) NOT NULL,
  module_id uuid REFERENCES training_modules(id) NOT NULL,
  order_id uuid REFERENCES orders(id),
  purchased_at timestamptz DEFAULT now(),
  access_expires_at timestamptz,
  UNIQUE(user_id, module_id)
);

CREATE TABLE IF NOT EXISTS availability_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_id uuid REFERENCES trainers(id) NOT NULL,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  slot_type text NOT NULL CHECK (slot_type IN ('presentiel', 'visio')),
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) NOT NULL,
  trainer_id uuid REFERENCES trainers(id) NOT NULL,
  slot_id uuid REFERENCES availability_slots(id) NOT NULL,
  module_id uuid REFERENCES training_modules(id) NOT NULL,
  appointment_type text NOT NULL CHECK (appointment_type IN ('presentiel', 'visio')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes text,
  meeting_link text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS module_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid REFERENCES training_modules(id) NOT NULL,
  title text NOT NULL,
  description text,
  video_url text NOT NULL,
  duration_minutes integer DEFAULT 0,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chatbot_keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword text NOT NULL,
  response text NOT NULL,
  category text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) NOT NULL,
  message text NOT NULL,
  response text NOT NULL,
  matched_keyword text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE module_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own modules"
  ON user_modules FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Anyone can view available slots"
  ON availability_slots FOR SELECT
  USING (is_available = true);

CREATE POLICY "Users can view own appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can create appointments"
  ON appointments FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can update own appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid()))
  WITH CHECK (user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can view videos for purchased modules"
  ON module_videos FOR SELECT
  TO authenticated
  USING (
    module_id IN (
      SELECT module_id FROM user_modules 
      WHERE user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "Anyone can view active chatbot keywords"
  ON chatbot_keywords FOR SELECT
  USING (is_active = true);

CREATE POLICY "Users can view own chat history"
  ON chat_conversations FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can create chat messages"
  ON chat_conversations FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM user_profiles WHERE user_id = auth.uid()));

INSERT INTO chatbot_keywords (keyword, response, category, is_active) VALUES
  ('bonjour', 'Bonjour ! Je suis votre assistant virtuel CaninÉdu. Comment puis-je vous aider aujourd''hui ?', 'salutation', true),
  ('horaires', 'Pour consulter les créneaux disponibles, rendez-vous dans la section "Rendez-vous" de votre espace personnel. Vous y trouverez toutes les disponibilités pour des sessions en présentiel ou en visio.', 'rdv', true),
  ('rendez-vous', 'Vous pouvez réserver un rendez-vous directement depuis votre espace personnel en cliquant sur "Mes Rendez-vous". Choisissez le type (présentiel ou visio) et le créneau qui vous convient.', 'rdv', true),
  ('video', 'Les vidéos de votre formation sont accessibles dans la section "Mes Formations" de votre espace personnel. Elles sont organisées par module et disponibles à vie.', 'videos', true),
  ('formation', 'Vos formations sont accessibles dans "Mes Formations". Vous y trouverez toutes les vidéos, ressources et exercices de chaque module acheté.', 'formations', true),
  ('probleme', 'Je comprends que vous rencontriez un problème. Pour une assistance personnalisée, vous pouvez réserver un rendez-vous avec votre formateur ou nous contacter à contact@caninedu.fr', 'support', true),
  ('aide', 'Je suis là pour vous aider ! Vous pouvez me poser des questions sur vos formations, prendre rendez-vous, ou accéder à vos vidéos. Que souhaitez-vous faire ?', 'support', true),
  ('prix', 'Les prix de nos formations varient de 149€ à 449€ selon le niveau et la durée. Consultez la page "Formations" pour voir le détail de chaque module.', 'prix', true),
  ('paiement', 'Votre paiement a été traité de manière sécurisée. Vous devriez avoir reçu une confirmation par email. Si ce n''est pas le cas, contactez-nous à contact@caninedu.fr', 'paiement', true),
  ('annulation', 'Pour annuler un rendez-vous, rendez-vous dans "Mes Rendez-vous" et cliquez sur le rendez-vous concerné. L''annulation est possible jusqu''à 24h avant.', 'rdv', true);

INSERT INTO module_videos (module_id, title, description, video_url, duration_minutes, order_index)
SELECT 
  id,
  'Introduction au module',
  'Présentation générale et objectifs du module',
  'https://example.com/video-intro',
  15,
  1
FROM training_modules
LIMIT 1;

INSERT INTO availability_slots (trainer_id, date, start_time, end_time, slot_type, is_available)
SELECT 
  id,
  CURRENT_DATE + (generate_series(1, 14)),
  '09:00',
  '10:00',
  CASE WHEN random() > 0.5 THEN 'visio' ELSE 'presentiel' END,
  true
FROM trainers;

INSERT INTO availability_slots (trainer_id, date, start_time, end_time, slot_type, is_available)
SELECT 
  id,
  CURRENT_DATE + (generate_series(1, 14)),
  '14:00',
  '15:00',
  CASE WHEN random() > 0.5 THEN 'visio' ELSE 'presentiel' END,
  true
FROM trainers;
