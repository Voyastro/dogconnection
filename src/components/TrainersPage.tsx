import { useEffect, useState } from 'react';
import { Award, Mail, Star } from 'lucide-react';
import { supabase, type Trainer } from '../lib/supabase';
import { mockTrainers } from '../lib/mockData';
import { usePageContent } from '../hooks/usePageContent';

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { get, loading: contentLoading } = usePageContent('trainers');

  useEffect(() => {
    loadTrainers();
  }, []);

  const loadTrainers = async () => {
    console.log('Début chargement trainers');
    let timeoutReached = false;
    const timeoutId = setTimeout(() => {
      timeoutReached = true;
      console.warn('Timeout: Utilisation des données de démonstration');
      setTrainers(mockTrainers);
      setError('Mode démonstration: Impossible de se connecter à la base de données');
      setLoading(false);
    }, 5000);

    try {
      const { data, error } = await supabase
        .from('trainers')
        .select('*')
        .order('years_experience', { ascending: false });

      if (timeoutReached) return;

      console.log('Résultat trainers:', { data, error });
      if (error) throw error;
      setTrainers(data || []);
      setError(null);
      clearTimeout(timeoutId);
    } catch (err: any) {
      if (timeoutReached) return;
      console.error('Error loading trainers:', err);
      console.log('Utilisation des données de démonstration');
      setTrainers(mockTrainers);
      setError('Mode démonstration: ' + (err.message || 'Erreur de connexion'));
      clearTimeout(timeoutId);
    } finally {
      if (!timeoutReached) {
        console.log('Fin chargement trainers');
        setLoading(false);
      }
    }
  };

  if (loading || contentLoading) {
    return (
      <div className="min-h-screen bg-white pt-24 flex items-center justify-center">
        <div className="animate-pulse text-primary-600 text-xl">Chargement...</div>
      </div>
    );
  }

  if (error && trainers.length === 0) {
    return (
      <div className="min-h-screen bg-white pt-24 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Erreur de chargement</div>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadTrainers}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 pt-32 sm:pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {get('hero_title', 'Nos Formateurs Experts')}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {get('hero_subtitle', 'Découvrez nos éducateurs canins certifiés, passionnés et dévoués à votre réussite.')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {trainers.map(trainer => (
            <div
              key={trainer.id}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden"
            >
              <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-1000 flex items-center justify-center">
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center">
                  <span className="text-5xl font-bold text-primary-600">
                    {trainer.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{trainer.name}</h3>

                <div className="flex items-center gap-2 text-primary-600 mb-4">
                  <Award className="w-5 h-5" />
                  <span className="font-semibold">{trainer.years_experience} ans d'expérience</span>
                </div>

                <p className="text-gray-600 mb-4 leading-relaxed">{trainer.bio}</p>

                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Spécialités :</h4>
                  <div className="flex flex-wrap gap-2">
                    {trainer.specialties.map((specialty, index) => (
                      <span
                        key={index}
                        className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-primary-500 mt-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                  <span className="text-gray-600 text-sm ml-2">(5.0)</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-white rounded-xl p-8 max-w-2xl mx-auto shadow-lg">
            <Mail className="w-12 h-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Besoin de Conseils ?
            </h3>
            <p className="text-gray-600 mb-4">
              Nos formateurs sont à votre écoute pour vous aider à choisir la formation la plus adaptée à vos besoins.
            </p>
            <a
              href="mailto:contact@caninedu.fr"
              className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Nous Contacter
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
