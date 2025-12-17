import { useEffect, useState } from 'react';
import { Clock, TrendingUp, User, CreditCard } from 'lucide-react';
import { supabase, type TrainingModule, type Trainer } from '../lib/supabase';
import { mockModules, mockTrainers } from '../lib/mockData';
import { usePageContent } from '../hooks/usePageContent';

type ModulesPageProps = {
  onCheckout: (module: TrainingModule) => void;
};

export default function ModulesPage({ onCheckout }: ModulesPageProps) {
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'level' | 'price_asc' | 'price_desc' | 'date'>('date');
  const { get, loading: contentLoading } = usePageContent('modules');

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    console.log('Début chargement modules');
    let timeoutReached = false;
    const timeoutId = setTimeout(() => {
      timeoutReached = true;
      console.warn('Timeout: Utilisation des données de démonstration');
      setModules(mockModules);
      setError('Mode démonstration: Impossible de se connecter à la base de données');
      setLoading(false);
    }, 5000);

    try {
      // Charger d'abord les modules
      console.log('Requête vers training_modules...');
      const { data: modulesData, error: modulesError } = await supabase
        .from('training_modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (timeoutReached) return;

      console.log('Résultat modules:', { modulesData, modulesError });
      if (modulesError) throw modulesError;

      // Ensuite charger les trainers séparément
      console.log('Requête vers trainers...');
      const { data: trainersData, error: trainersError } = await supabase
        .from('trainers')
        .select('*');

      if (timeoutReached) return;

      console.log('Résultat trainers:', { trainersData, trainersError });
      if (trainersError) throw trainersError;

      // Joindre les données
      const trainersMap = new Map(trainersData?.map(t => [t.id, t]) || []);
      const modulesWithTrainers = modulesData?.map(m => ({
        ...m,
        trainer: trainersMap.get(m.trainer_id)
      })) || [];

      setModules(modulesWithTrainers);
      setError(null);
      clearTimeout(timeoutId);
    } catch (err: any) {
      if (timeoutReached) return;
      console.error('Error loading modules:', err);
      console.log('Utilisation des données de démonstration');
      setModules(mockModules);
      setError('Mode démonstration: ' + (err.message || 'Erreur de connexion'));
      clearTimeout(timeoutId);
    } finally {
      if (!timeoutReached) {
        console.log('Fin chargement modules');
        setLoading(false);
      }
    }
  };

  const filteredModules = selectedLevel === 'all'
    ? modules
    : modules.filter(m => m.level === selectedLevel);

  const sortedModules = [...filteredModules].sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return parseFloat(a.price) - parseFloat(b.price);
      case 'price_desc':
        return parseFloat(b.price) - parseFloat(a.price);
      case 'level':
        const levelOrder = { 'débutant': 1, 'intermédiaire': 2, 'avancé': 3 };
        return levelOrder[a.level as keyof typeof levelOrder] - levelOrder[b.level as keyof typeof levelOrder];
      case 'date':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'débutant': return 'bg-green-100 text-green-700';
      case 'intermédiaire': return 'bg-primary-100 text-primary-700';
      case 'avancé': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading || contentLoading) {
    return (
      <div className="min-h-screen bg-white pt-24 flex items-center justify-center">
        <div className="animate-pulse text-primary-600 text-xl">Chargement...</div>
      </div>
    );
  }

  if (error && modules.length === 0) {
    return (
      <div className="min-h-screen bg-white pt-24 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Erreur de chargement</div>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadModules}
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
      {error && modules.length > 0 && (
        <div className="max-w-7xl mx-auto mb-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-amber-600 text-sm">
                <strong>Mode démonstration :</strong> Données de test affichées
              </div>
            </div>
            <button
              onClick={loadModules}
              className="text-sm text-amber-700 hover:text-amber-900 underline"
            >
              Réessayer la connexion
            </button>
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {get('hero_title', 'Nos Formations')}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            {get('hero_subtitle', 'Choisissez la formation qui correspond à vos besoins et à votre niveau.')}
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {['all', 'débutant', 'intermédiaire', 'avancé'].map(level => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  selectedLevel === level
                    ? 'bg-primary-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50 shadow'
                }`}
              >
                {level === 'all' ? 'Tous les niveaux' : level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex justify-center items-center gap-3">
            <span className="text-gray-700 font-medium">Trier par :</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
            >
              <option value="date">Plus récentes</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
              <option value="level">Niveau</option>
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sortedModules.map(module => (
            <div
              key={module.id}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden flex flex-col"
            >
              <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-1000 flex items-center justify-center relative">
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${getLevelColor(module.level)}`}>
                    {module.level.toUpperCase()}
                  </span>
                </div>
                <TrendingUp className="w-20 h-20 text-white opacity-80" />
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-gray-900 mb-3">{module.title}</h3>

                <p className="text-gray-600 mb-4 flex-1">{module.description}</p>

                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock className="w-4 h-4 text-primary-600" />
                    <span>{module.duration_hours} heures de formation</span>
                  </div>
                  {module.trainer && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <User className="w-4 h-4 text-primary-600" />
                      <span>{(module.trainer as Trainer).name}</span>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4 mt-auto">
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <span className="text-3xl font-bold text-gray-900">
                        {module.price}€
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onCheckout(module)}
                    className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    Acheter Maintenant
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {sortedModules.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Aucune formation trouvée pour ce niveau.</p>
          </div>
        )}

        <div className="mt-16 bg-white rounded-xl p-8 max-w-3xl mx-auto shadow-lg">
          <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
            Pourquoi Investir dans une Formation ?
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex gap-3">
              <div className="text-primary-600 text-xl">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Accès à vie</h4>
                <p className="text-gray-600 text-sm">Revisitez les contenus quand vous voulez</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-primary-600 text-xl">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Certificat</h4>
                <p className="text-gray-600 text-sm">Recevez un certificat de fin de formation</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-primary-600 text-xl">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Support dédié</h4>
                <p className="text-gray-600 text-sm">Posez vos questions aux formateurs</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-primary-600 text-xl">✓</div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Mises à jour</h4>
                <p className="text-gray-600 text-sm">Contenus régulièrement enrichis</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
