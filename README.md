# DogConnection - Educateur Canin Nantes & Vendée

## Vue d'ensemble

DogConnection est une plateforme web complète dédiée à la formation professionnelle en éducation canine. Elle permet aux propriétaires de chiens et aux professionnels de suivre des formations de qualité auprès d'éducateurs certifiés, avec un système de paiement sécurisé intégré.

## Fonctionnalités Principales

### 1. Landing Page (Accueil)
- Section héro attrayante avec présentation de la plateforme
- Trois piliers clés : formateurs certifiés, méthodes positives, communauté active
- Témoignages clients avec évaluations 5 étoiles
- Appels à l'action clairs pour accéder aux formations et formateurs
- Design professionnel avec gradient ambre/orange

### 2. Page Formateurs
- Présentation de 3 éducateurs canins expérimentés :
  - Sophie Martin (8 ans d'expérience) - Spécialisée en comportement et anxiété
  - Marc Dubois (12 ans d'expérience) - Expert en agility et sports canins
  - Laura Petit (6 ans d'expérience) - Comportementaliste et communication canine
- Affichage des spécialités de chaque formateur
- Interface responsive avec cartes visuelles

### 3. Page Formations
- Catalogue de 6 modules de formation :
  - Les Fondamentaux de l'Éducation Canine (149€ - Débutant)
  - Gestion de l'Anxiété et du Stress (299€ - Intermédiaire)
  - Agility et Sports Canins (249€ - Intermédiaire)
  - Éducation du Chiot (189€ - Débutant)
  - Rééducation Comportementale Avancée (449€ - Avancé)
  - Obéissance de Compétition (349€ - Avancé)
- Filtre par niveau de difficulté
- Affichage détaillé : titre, description, durée, formateur, prix
- Boutons d'achat pour chaque module

### 4. Système de Paiement Sécurisé
- Modal de paiement fonctionnel et intuitif
- Formulaire complet : nom, email, données de carte
- Formatage automatique des entrées (numéro de carte, date d'expiration)
- Message de sécurité rassurant avec icône cadenas
- Enregistrement des commandes dans la base de données
- Page de confirmation de succès avec instructions suivantes

### 5. Navigation Responsive
- Barre de navigation fixe avec logo CaninÉdu
- Navigation fluide entre les pages (Accueil, Formateurs, Formations)
- Design responsive pour mobile et desktop
- Indicateur visuel de la page actuelle

## Architecture Technique

### Frontend
- **Framework** : React 18 avec TypeScript
- **Build** : Vite 5
- **Styling** : Tailwind CSS avec palette personnalisée (ambre/orange)
- **Icônes** : Lucide React
- **Gestion d'état** : React Hooks (useState)

### Backend & Base de Données
- **Base de données** : Supabase (PostgreSQL)
- **Authentification** : Supabase Auth
- **Client** : @supabase/supabase-js

### Sécurité
- Row Level Security (RLS) activé sur toutes les tables
- Politiques de sécurité appropriées pour chaque table
- Données de paiement sécurisées et enregistrées

## Structure de la Base de Données

### Table `trainers`
- `id` (uuid) - Identifiant unique
- `name` (text) - Nom du formateur
- `bio` (text) - Biographie
- `specialties` (text[]) - Tableau de spécialités
- `image_url` (text) - Photo du formateur
- `years_experience` (integer) - Années d'expérience
- `created_at` (timestamptz) - Date de création

### Table `training_modules`
- `id` (uuid) - Identifiant unique
- `title` (text) - Titre du module
- `description` (text) - Description courte
- `detailed_content` (text) - Contenu détaillé
- `price` (decimal) - Prix en euros
- `duration_hours` (integer) - Durée en heures
- `level` (text) - Niveau (débutant/intermédiaire/avancé)
- `image_url` (text) - Image du module
- `trainer_id` (uuid) - Référence au formateur
- `created_at` (timestamptz) - Date de création

### Table `orders`
- `id` (uuid) - Identifiant unique
- `customer_email` (text) - Email du client
- `customer_name` (text) - Nom du client
- `module_id` (uuid) - Référence au module acheté
- `amount` (decimal) - Montant payé
- `status` (text) - Statut (pending/completed/failed)
- `stripe_payment_id` (text) - Identifiant du paiement
- `created_at` (timestamptz) - Date de création

## Composants React

### `Navbar.tsx`
Barre de navigation fixe avec logo DogConnection et liens de navigation vers les différentes pages.

### `HomePage.tsx`
Landing page avec hero section, avantages de la plateforme, témoignages et appels à l'action.

### `TrainersPage.tsx`
Page présentant les formateurs avec leurs profils, expérience et spécialités. Charge les données depuis Supabase.

### `ModulesPage.tsx`
Catalogue des formations avec filtrage par niveau, affichage des détails et boutton d'achat. Charge les modules et les formateurs associés.

### `CheckoutModal.tsx`
Modal de paiement sécurisé avec formulaire complet et validation des données.

### `SuccessModal.tsx`
Confirmation de paiement avec instructions pour accéder à la formation.

### `App.tsx`
Composant principal gérant la navigation entre les pages et la gestion du panier d'achat.

## Données Initiales

La plateforme est préremplie avec :
- 3 formateurs certifiés avec biographies détaillées
- 6 modules de formation couvrant différents niveaux et spécialités
- Des descriptions riches et des prix réalistes

## Design & UX

- **Palette de couleurs** : Ambre et orange pour un thème chaleureux et professionnel
- **Typography** : Hiérarchie claire avec polices adaptées
- **Spacing** : Système de spacing cohérent (8px)
- **Responsive** : Design mobile-first avec breakpoints pour tous les appareils
- **Animations** : Transitions fluides et micro-interactions subtiles
- **Accessibilité** : Contraste suffisant et navigation claire

## Prochaines Étapes

Pour utiliser la plateforme en production :

1. Configurer une vraie intégration Stripe pour les paiements
2. Ajouter un système d'authentification utilisateur pour l'accès aux formations
3. Créer une section "Mes Formations" pour les utilisateurs
4. Ajouter des commentaires et notes pour évaluer les formations
5. Implémenter un système d'email pour les confirmations de paiement
6. Ajouter des pages d'FAQ et conditions générales
7. Intégrer un système de support client/chatbot

## Installation & Développement

```bash
npm install
npm run dev
```

## Build pour Production

```bash
npm run build
```

---

**Créé avec React, TypeScript, Tailwind CSS et Supabase**
