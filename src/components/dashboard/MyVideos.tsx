import { useEffect, useState } from 'react';
import { Video, Play, Clock } from 'lucide-react';
import { supabase, type UserModule, type ModuleVideo, type TrainingModule } from '../../lib/supabase';

type MyVideosProps = {
  userModules: UserModule[];
};

export default function MyVideos({ userModules }: MyVideosProps) {
  const [videos, setVideos] = useState<ModuleVideo[]>([]);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userModules.length > 0 && !selectedModuleId) {
      setSelectedModuleId(userModules[0].module_id);
    }
  }, [userModules]);

  useEffect(() => {
    if (selectedModuleId) {
      loadVideos();
    }
  }, [selectedModuleId]);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('module_videos')
        .select('*')
        .eq('module_id', selectedModuleId)
        .order('order_index', { ascending: true });

      setVideos(data || []);
    } catch (error) {
      console.error('Error loading videos:', error);
    } finally {
      setLoading(false);
    }
  };

  if (userModules.length === 0) {
    return (
      <div className="text-center py-12">
        <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Aucune vidéo disponible
        </h3>
        <p className="text-gray-600">
          Achetez une formation pour accéder aux vidéos
        </p>
      </div>
    );
  }

  const selectedModule = userModules.find(m => m.module_id === selectedModuleId);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes Vidéos</h2>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sélectionnez une formation
        </label>
        <select
          value={selectedModuleId}
          onChange={(e) => setSelectedModuleId(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        >
          {userModules.map(um => (
            <option key={um.id} value={um.module_id}>
              {(um.module as TrainingModule)?.title}
            </option>
          ))}
        </select>
      </div>

      {selectedModule && (
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {(selectedModule.module as TrainingModule)?.title}
          </h3>
          <p className="text-gray-600">
            {(selectedModule.module as TrainingModule)?.description}
          </p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">
          <div className="animate-pulse text-primary-600">Chargement des vidéos...</div>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Pas encore de vidéos
          </h3>
          <p className="text-gray-600">
            Les vidéos de cette formation seront bientôt disponibles
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {videos.map((video, index) => (
            <div
              key={video.id}
              className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-primary-400 to-primary-1000 w-20 h-20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Play className="w-10 h-10 text-white" />
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-sm font-medium text-gray-500">
                        Vidéo {index + 1}
                      </span>
                      <h3 className="text-lg font-bold text-gray-900">
                        {video.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{video.duration_minutes} min</span>
                    </div>
                  </div>

                  {video.description && (
                    <p className="text-gray-600 text-sm mb-4">
                      {video.description}
                    </p>
                  )}

                  <a
                    href={video.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                  >
                    <Play className="w-4 h-4" />
                    Regarder la vidéo
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 bg-primary-50 border border-primary-200 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-2">
          Accès à vie
        </h3>
        <p className="text-gray-600 text-sm">
          Toutes vos vidéos sont accessibles à vie. Vous pouvez les regarder autant de fois que vous le souhaitez, à votre rythme.
        </p>
      </div>
    </div>
  );
}
