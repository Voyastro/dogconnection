import { Dog, Award, BookOpen, Users, Star, CheckCircle } from 'lucide-react';
import { usePageContent } from '../hooks/usePageContent';

type HomePageProps = {
  onNavigate: (page: string) => void;
};

export default function HomePage({ onNavigate }: HomePageProps) {
  const { get, loading } = usePageContent('home');

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-pulse text-slate-600 text-xl">Chargement...</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-white">
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-primary-100 pt-32 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="flex justify-center mb-4 sm:mb-6">
              <img src="/logo.svg" alt="DogConnection" className="h-40 w-40 sm:h-56 sm:w-56 md:h-72 md:w-72" />
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 sm:mb-6 px-2">
              {get('hero_title', 'Educateur Canin à Nantes, Vendée, Cholet & Challans')}
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-6 sm:mb-8 px-2">
              {get('hero_subtitle', 'Expert en éducation canine avec méthodes positives. Formations professionnelles pour éduquer votre chien et créer une relation harmonieuse à Nantes, Vendée, Cholet et Challans.')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => onNavigate('modules')}
                className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors shadow-lg"
              >
                {get('hero_cta_primary', 'Découvrir les Formations')}
              </button>
              <button
                onClick={() => onNavigate('trainers')}
                className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors border-2 border-primary-600"
              >
                {get('hero_cta_secondary', 'Nos Formateurs')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-2">
              {get('about_title', 'Votre Educateur Canin à Nantes et en Vendée')}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto px-2">
              DogConnection, votre partenaire en éducation canine à Nantes, Cholet, Challans et dans toute la Vendée. Méthodes positives et scientifiquement prouvées pour l'éducation de votre chien.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-gradient-to-br from-primary-50 to-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="bg-primary-100 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <Award className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{get('feature_1_title', 'Educateur Canin Certifié')}</h3>
              <p className="text-gray-600">
                {get('feature_1_desc', 'Educateur canin professionnel certifié à Nantes et Vendée, avec de nombreuses années d\'expérience en éducation et comportement canin.')}
              </p>
            </div>

            <div className="bg-gradient-to-br from-primary-100 to-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="bg-primary-100 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{get('feature_2_title', 'Education Canine Positive')}</h3>
              <p className="text-gray-600">
                {get('feature_2_desc', 'Formations d\'éducation canine à Nantes, Cholet et Challans basées sur le renforcement positif et le respect du bien-être de votre chien.')}
              </p>
            </div>

            <div className="bg-gradient-to-br from-primary-50 to-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="bg-primary-100 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{get('feature_3_title', 'Secteur Nantes & Vendée')}</h3>
              <p className="text-gray-600">
                {get('feature_3_desc', 'Interventions d\'éducation canine dans toute la région : Nantes, Vendée, Cholet, Challans et alentours. Séances individuelles et collectives.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-2">
              Ce Que Disent Nos Élèves
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              { name: 'Marie L.', text: 'Une formation exceptionnelle qui a transformé ma relation avec mon chien. Les techniques sont claires et efficaces.', rating: 5 },
              { name: 'Thomas B.', text: 'Les formateurs sont passionnés et pédagogues. J\'ai appris énormément et mon chien est maintenant beaucoup plus équilibré.', rating: 5 },
              { name: 'Julie M.', text: 'Le module sur l\'anxiété a été une révélation. Mon chien réactif a fait des progrès incroyables en quelques semaines.', rating: 5 }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm">
                <div className="flex mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-primary-500 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4 italic">"{testimonial.text}"</p>
                <p className="font-semibold text-gray-900">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-primary-600 to-primary-600 rounded-2xl p-12 text-center text-white shadow-xl">
            <h2 className="text-3xl font-bold mb-4">Prêt à Commencer ?</h2>
            <p className="text-lg mb-8 text-primary-50">
              Rejoignez des centaines de propriétaires qui ont déjà transformé leur relation avec leur chien.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <CheckCircle className="w-6 h-6" />
              <span className="font-medium">Formations accessibles immédiatement</span>
            </div>
            <button
              onClick={() => onNavigate('modules')}
              className="mt-8 bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors shadow-lg"
            >
              Voir les Formations
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex gap-4">
              <button
                onClick={() => onNavigate('admin-login')}
                className="text-gray-400 hover:text-white text-sm transition-colors underline hover:no-underline"
              >
                Connexion Admin
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
