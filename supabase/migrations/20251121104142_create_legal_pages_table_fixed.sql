/*
  # Create Legal Pages Table

  1. New Tables
    - `legal_pages`
      - `id` (uuid, primary key)
      - `page_type` (text) - 'cgv' or 'privacy'
      - `title` (text)
      - `content` (text) - Full HTML/text content
      - `last_updated` (timestamptz)
      - `updated_by` (uuid) - Reference to admin user
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `legal_pages` table
    - Add policy for public read access (anyone can view legal pages)
    - Add policy for authenticated users to update

  3. Initial Data
    - Insert default CGV page
    - Insert default privacy policy page
*/

-- Create legal_pages table
CREATE TABLE IF NOT EXISTS legal_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_type text NOT NULL UNIQUE CHECK (page_type IN ('cgv', 'privacy')),
  title text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  last_updated timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE legal_pages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view legal pages" ON legal_pages;
DROP POLICY IF EXISTS "Authenticated users can update legal pages" ON legal_pages;
DROP POLICY IF EXISTS "Authenticated users can insert legal pages" ON legal_pages;

-- Public can read legal pages (no auth required)
CREATE POLICY "Anyone can view legal pages"
  ON legal_pages FOR SELECT
  USING (true);

-- Authenticated users can update legal pages
CREATE POLICY "Authenticated users can update legal pages"
  ON legal_pages FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can insert legal pages"
  ON legal_pages FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Insert default CGV content
INSERT INTO legal_pages (page_type, title, content)
VALUES (
  'cgv',
  'Conditions Générales de Vente',
  '<h2>Conditions Générales de Vente</h2>

<h3>1. Objet</h3>
<p>Les présentes conditions générales de vente régissent les relations contractuelles entre DogConnection et ses clients dans le cadre de la vente de formations d''éducation canine.</p>

<h3>2. Prix</h3>
<p>Les prix de nos formations sont indiqués en euros TTC. Nous nous réservons le droit de modifier nos tarifs à tout moment, étant entendu que le prix figurant au catalogue le jour de la commande sera le seul applicable à l''acheteur.</p>

<h3>3. Commande</h3>
<p>Toute commande implique l''acceptation sans réserve par l''acheteur des présentes conditions générales de vente.</p>

<h3>4. Paiement</h3>
<p>Le paiement s''effectue en ligne de manière sécurisée par carte bancaire via notre prestataire de paiement Stripe.</p>

<h3>5. Droit de rétractation</h3>
<p>Conformément à l''article L221-28 du Code de la consommation, vous disposez d''un délai de 14 jours pour exercer votre droit de rétractation à compter de la date d''achat.</p>

<h3>6. Accès aux formations</h3>
<p>L''accès aux formations est fourni immédiatement après validation du paiement. Les formations restent accessibles pendant la durée indiquée lors de l''achat.</p>

<h3>7. Responsabilité</h3>
<p>DogConnection s''engage à fournir des formations de qualité. Toutefois, la responsabilité de DogConnection ne saurait être engagée en cas de résultats non conformes aux attentes du client.</p>

<h3>8. Contact</h3>
<p>Pour toute question concernant nos conditions générales de vente, vous pouvez nous contacter à l''adresse : contact@dogconnection.fr</p>'
)
ON CONFLICT (page_type) DO NOTHING;

-- Insert default Privacy Policy content
INSERT INTO legal_pages (page_type, title, content)
VALUES (
  'privacy',
  'Politique de Confidentialité',
  '<h2>Politique de Confidentialité</h2>

<h3>1. Introduction</h3>
<p>DogConnection s''engage à protéger la confidentialité de vos données personnelles. Cette politique décrit comment nous collectons, utilisons et protégeons vos informations.</p>

<h3>2. Données collectées</h3>
<p>Nous collectons les données suivantes :</p>
<ul>
  <li>Nom et prénom</li>
  <li>Adresse email</li>
  <li>Informations de paiement (traitées de manière sécurisée par Stripe)</li>
  <li>Historique des formations achetées</li>
</ul>

<h3>3. Utilisation des données</h3>
<p>Vos données sont utilisées pour :</p>
<ul>
  <li>Gérer votre compte et vos accès aux formations</li>
  <li>Traiter vos commandes et paiements</li>
  <li>Vous envoyer des informations relatives à vos formations</li>
  <li>Améliorer nos services</li>
</ul>

<h3>4. Protection des données</h3>
<p>Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour protéger vos données contre tout accès non autorisé, modification, divulgation ou destruction.</p>

<h3>5. Durée de conservation</h3>
<p>Vos données sont conservées pendant la durée nécessaire aux finalités pour lesquelles elles ont été collectées, et conformément aux obligations légales.</p>

<h3>6. Vos droits</h3>
<p>Conformément au RGPD, vous disposez des droits suivants :</p>
<ul>
  <li>Droit d''accès à vos données</li>
  <li>Droit de rectification</li>
  <li>Droit à l''effacement</li>
  <li>Droit à la limitation du traitement</li>
  <li>Droit à la portabilité des données</li>
  <li>Droit d''opposition</li>
</ul>

<h3>7. Cookies</h3>
<p>Notre site utilise des cookies essentiels pour assurer son bon fonctionnement. Vous pouvez gérer vos préférences de cookies via les paramètres de votre navigateur.</p>

<h3>8. Contact</h3>
<p>Pour toute question concernant cette politique de confidentialité ou pour exercer vos droits, contactez-nous à : contact@dogconnection.fr</p>

<h3>9. Modifications</h3>
<p>Nous nous réservons le droit de modifier cette politique de confidentialité. Les modifications prendront effet dès leur publication sur cette page.</p>'
)
ON CONFLICT (page_type) DO NOTHING;
