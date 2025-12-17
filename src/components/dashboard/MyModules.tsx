import { BookOpen, Clock, TrendingUp } from 'lucide-react';
import type { UserModule, TrainingModule } from '../../lib/supabase';

type MyModulesProps = {
  modules: UserModule[];
  onRefresh: () => void;
};

export default function MyModules({ modules }: MyModulesProps) {
  if (modules.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Aucune formation achetée
        </h3>
        <p className="text-gray-600 mb-6">
          Commencez votre apprentissage en achetant votre première formation
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes Formations</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {modules.map(userModule => {
          const module = userModule.module as TrainingModule;
          return (
            <div
              key={userModule.id}
              className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-primary-400 to-primary-600 w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-8 h-8 text-white" />
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {module.title}
                  </h3>

                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{module.duration_hours}h</span>
                    </div>
                    <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                      {module.level}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-4">
                    {module.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      Acheté le {new Date(userModule.purchased_at).toLocaleDateString('fr-FR')}
                    </span>
                    {userModule.access_expires_at ? (
                      <span className="text-xs text-primary-600 font-medium">
                        Expire le {new Date(userModule.access_expires_at).toLocaleDateString('fr-FR')}
                      </span>
                    ) : (
                      <span className="text-xs text-green-600 font-medium">
                        Accès à vie
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-primary-50 border border-primary-200 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-2">
          Votre progression
        </h3>
        <p className="text-gray-600 text-sm">
          Vous avez accès à {modules.length} formation{modules.length > 1 ? 's' : ''}.
          Continuez à apprendre et à progresser avec votre compagnon !
        </p>
      </div>
    </div>
  );
}
