import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Video } from 'lucide-react';
import { supabase, type ModuleVideo, type TrainingModule } from '../../lib/supabase';

type VideoManagementProps = {
  adminId: string;
};

export default function VideoManagement({ adminId }: VideoManagementProps) {
  const [videos, setVideos] = useState<ModuleVideo[]>([]);
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingVideo, setEditingVideo] = useState<ModuleVideo | null>(null);
  const [formData, setFormData] = useState({
    module_id: '',
    title: '',
    description: '',
    video_url: '',
    duration_minutes: 0,
    order_index: 0,
  });

  useEffect(() => {
    loadVideos();
    loadModules();
  }, []);

  const loadVideos = async () => {
    const { data } = await supabase
      .from('module_videos')
      .select('*')
      .order('module_id')
      .order('order_index');

    setVideos(data || []);
  };

  const loadModules = async () => {
    const { data } = await supabase
      .from('training_modules')
      .select('*')
      .order('title');

    setModules(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingVideo) {
        const { error } = await supabase
          .from('module_videos')
          .update(formData)
          .eq('id', editingVideo.id);

        if (error) throw error;

        await supabase.from('admin_activity_log').insert({
          admin_id: adminId,
          action: 'update_video',
          target_type: 'module_videos',
          target_id: editingVideo.id,
          details: { formData },
        });
      } else {
        const { error } = await supabase
          .from('module_videos')
          .insert(formData);

        if (error) throw error;

        await supabase.from('admin_activity_log').insert({
          admin_id: adminId,
          action: 'create_video',
          target_type: 'module_videos',
          details: { formData },
        });
      }

      setShowForm(false);
      setEditingVideo(null);
      setFormData({
        module_id: '',
        title: '',
        description: '',
        video_url: '',
        duration_minutes: 0,
        order_index: 0,
      });
      loadVideos();
    } catch (error) {
      console.error('Error saving video:', error);
      alert('Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (video: ModuleVideo) => {
    setEditingVideo(video);
    setFormData({
      module_id: video.module_id,
      title: video.title,
      description: video.description || '',
      video_url: video.video_url,
      duration_minutes: video.duration_minutes,
      order_index: video.order_index,
    });
    setShowForm(true);
  };

  const handleDelete = async (videoId: string) => {
    if (!confirm('Voulez-vous vraiment supprimer cette vidéo ?')) return;

    try {
      const { error } = await supabase
        .from('module_videos')
        .delete()
        .eq('id', videoId);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'delete_video',
        target_type: 'module_videos',
        target_id: videoId,
      });

      loadVideos();
    } catch (error) {
      console.error('Error deleting video:', error);
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestion des Vidéos</h2>
        <button
          onClick={() => {
            setEditingVideo(null);
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Ajouter une vidéo
        </button>
      </div>

      {showForm && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-4">
            {editingVideo ? 'Modifier la vidéo' : 'Nouvelle vidéo'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formation
                </label>
                <select
                  required
                  value={formData.module_id}
                  onChange={(e) => setFormData({ ...formData, module_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Sélectionnez une formation</option>
                  {modules.map(module => (
                    <option key={module.id} value={module.id}>{module.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Titre
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Introduction au module"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  placeholder="Présentation générale et objectifs"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de la vidéo
                </label>
                <input
                  type="url"
                  required
                  value={formData.video_url}
                  onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Durée (minutes)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ordre d'affichage
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.order_index}
                  onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                {editingVideo ? 'Mettre à jour' : 'Créer la vidéo'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingVideo(null);
                }}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {videos.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Aucune vidéo
            </h3>
            <p className="text-gray-600">
              Ajoutez des vidéos pour enrichir vos formations
            </p>
          </div>
        ) : (
          videos.map(video => {
            const module = modules.find(m => m.id === video.module_id);
            return (
              <div
                key={video.id}
                className="border border-gray-200 rounded-xl p-4 flex items-start justify-between"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium text-gray-900">{video.title}</span>
                    <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                      {video.duration_minutes} min
                    </span>
                    <span className="text-xs text-gray-500">
                      Ordre: {video.order_index}
                    </span>
                  </div>
                  {video.description && (
                    <p className="text-sm text-gray-600 mb-2">{video.description}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    Formation: {module?.title}
                  </p>
                  <a
                    href={video.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary-600 hover:text-primary-700"
                  >
                    {video.video_url}
                  </a>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(video)}
                    className="text-primary-600 hover:text-primary-700 p-2"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(video.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
