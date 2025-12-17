import type { Trainer, TrainingModule } from './supabase';

export const mockTrainers: Trainer[] = [
  {
    id: '1',
    name: 'Sophie Martin',
    bio: 'Éducatrice canine certifiée avec 12 ans d\'expérience. Spécialisée dans les méthodes positives et le renforcement comportemental.',
    specialties: ['Obéissance', 'Comportement', 'Agility'],
    image_url: null,
    years_experience: 12,
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Marc Dubois',
    bio: 'Expert en rééducation comportementale. Formé aux dernières techniques de dressage et de socialisation canine.',
    specialties: ['Rééducation', 'Socialisation', 'Problèmes comportementaux'],
    image_url: null,
    years_experience: 8,
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Laura Petit',
    bio: 'Comportementaliste spécialisée dans la communication canine. Formée aux méthodes douces et à la théorie de l\'apprentissage animal.',
    specialties: ['Communication', 'Éducation positive', 'Chiots'],
    image_url: null,
    years_experience: 6,
    created_at: new Date().toISOString(),
  },
];

export const mockModules: TrainingModule[] = [
  {
    id: '1',
    title: 'Les Fondamentaux de l\'Éducation Canine',
    description: 'Apprenez les bases essentielles pour établir une relation harmonieuse avec votre chien dès le départ.',
    detailed_content: 'Ce module couvre tous les aspects fondamentaux : compréhension du langage canin, ordres de base (assis, couché, rappel), gestion de la laisse, propreté, et socialisation. Parfait pour les nouveaux propriétaires.',
    price: '149.00',
    duration_hours: 10,
    level: 'débutant',
    image_url: null,
    trainer_id: '3',
    created_at: new Date().toISOString(),
    trainer: mockTrainers[2],
  },
  {
    id: '2',
    title: 'Obéissance Avancée',
    description: 'Perfectionnez les compétences de votre chien avec des techniques d\'obéissance de niveau professionnel.',
    detailed_content: 'Techniques avancées incluant le rappel en distraction, les positions complexes, le travail à distance, et la préparation aux compétitions.',
    price: '249.00',
    duration_hours: 15,
    level: 'avancé',
    image_url: null,
    trainer_id: '1',
    created_at: new Date().toISOString(),
    trainer: mockTrainers[0],
  },
  {
    id: '3',
    title: 'Résolution des Problèmes Comportementaux',
    description: 'Apprenez à identifier et corriger les comportements indésirables de votre chien de manière positive.',
    detailed_content: 'Traitement des aboiements excessifs, destruction, anxiété de séparation, agressivité, peurs et phobies avec des méthodes éprouvées.',
    price: '199.00',
    duration_hours: 12,
    level: 'intermédiaire',
    image_url: null,
    trainer_id: '2',
    created_at: new Date().toISOString(),
    trainer: mockTrainers[1],
  },
];

export const mockPageContent = [
  {
    id: 'home_hero_title',
    page_name: 'home',
    section_key: 'hero_title',
    content_type: 'text',
    content_value: 'Éducation Canine Professionnelle',
    display_order: 10,
    description: 'Titre principal de la bannière'
  },
  {
    id: 'home_hero_subtitle',
    page_name: 'home',
    section_key: 'hero_subtitle',
    content_type: 'text',
    content_value: 'Formations en ligne et accompagnement personnalisé pour une relation harmonieuse avec votre chien',
    display_order: 20,
    description: 'Sous-titre de la bannière'
  },
  {
    id: 'home_hero_cta_primary',
    page_name: 'home',
    section_key: 'hero_cta_primary',
    content_type: 'text',
    content_value: 'Découvrir nos formations',
    display_order: 30,
    description: 'Texte du bouton principal'
  },
  {
    id: 'home_hero_cta_secondary',
    page_name: 'home',
    section_key: 'hero_cta_secondary',
    content_type: 'text',
    content_value: 'Nos formateurs',
    display_order: 40,
    description: 'Texte du bouton secondaire'
  },
  {
    id: 'home_about_title',
    page_name: 'home',
    section_key: 'about_title',
    content_type: 'text',
    content_value: 'Pourquoi choisir DogConnection ?',
    display_order: 50,
    description: 'Titre de la section "À propos"'
  },
  {
    id: 'home_feature_1_title',
    page_name: 'home',
    section_key: 'feature_1_title',
    content_type: 'text',
    content_value: 'Formations Certifiées',
    display_order: 60,
    description: 'Titre de la première fonctionnalité'
  },
  {
    id: 'home_feature_1_desc',
    page_name: 'home',
    section_key: 'feature_1_desc',
    content_type: 'text',
    content_value: 'Des modules développés par des éducateurs canins professionnels certifiés',
    display_order: 70,
    description: 'Description de la première fonctionnalité'
  },
  {
    id: 'home_feature_2_title',
    page_name: 'home',
    section_key: 'feature_2_title',
    content_type: 'text',
    content_value: 'Suivi Personnalisé',
    display_order: 80,
    description: 'Titre de la deuxième fonctionnalité'
  },
  {
    id: 'home_feature_2_desc',
    page_name: 'home',
    section_key: 'feature_2_desc',
    content_type: 'text',
    content_value: 'Bénéficiez d\'un accompagnement individualisé tout au long de votre parcours',
    display_order: 90,
    description: 'Description de la deuxième fonctionnalité'
  },
  {
    id: 'home_feature_3_title',
    page_name: 'home',
    section_key: 'feature_3_title',
    content_type: 'text',
    content_value: 'Flexibilité Totale',
    display_order: 100,
    description: 'Titre de la troisième fonctionnalité'
  },
  {
    id: 'home_feature_3_desc',
    page_name: 'home',
    section_key: 'feature_3_desc',
    content_type: 'text',
    content_value: 'Apprenez à votre rythme, où vous voulez, quand vous voulez',
    display_order: 110,
    description: 'Description de la troisième fonctionnalité'
  },
  {
    id: 'trainers_hero_title',
    page_name: 'trainers',
    section_key: 'hero_title',
    content_type: 'text',
    content_value: 'Nos Formateurs Experts',
    display_order: 10,
    description: 'Titre principal de la page formateurs'
  },
  {
    id: 'trainers_hero_subtitle',
    page_name: 'trainers',
    section_key: 'hero_subtitle',
    content_type: 'text',
    content_value: 'Une équipe passionnée et certifiée pour vous accompagner',
    display_order: 20,
    description: 'Sous-titre de la page formateurs'
  },
  {
    id: 'modules_hero_title',
    page_name: 'modules',
    section_key: 'hero_title',
    content_type: 'text',
    content_value: 'Nos Formations',
    display_order: 10,
    description: 'Titre principal de la page formations'
  },
  {
    id: 'modules_hero_subtitle',
    page_name: 'modules',
    section_key: 'hero_subtitle',
    content_type: 'text',
    content_value: 'Des programmes complets pour tous les niveaux',
    display_order: 20,
    description: 'Sous-titre de la page formations'
  }
];
