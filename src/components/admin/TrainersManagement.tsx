import { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type TrainersManagementProps = {
  adminId: string;
};

type Trainer = {
  id: string;
  name: string;
  bio: string;
  specialties: string[];
  image_url: string;
  years_experience: number;
};

export default function TrainersManagement({ adminId }: TrainersManagementProps) {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    specialties: '',
    image_url: '',
    years_experience: 0
  });

  useEffect(() => {
    loadTrainers();
  }, []);

  const loadTrainers = async () => {
    try {
      const demoUser = localStorage.getItem('demo_user');

      if (demoUser) {
        setTrainers([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('trainers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setTrainers(data);
    } catch (error) {
      console.error('Error loading trainers:', error);
      setTrainers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const specialtiesArray = formData.specialties
        .split(',')
        .map(s => s.trim())
        .filter(s => s);

      const { data, error } = await supabase
        .from('trainers')
        .insert([{
          name: formData.name,
          bio: formData.bio,
          specialties: specialtiesArray,
          image_url: formData.image_url,
          years_experience: formData.years_experience
        }])
        .select()
        .single();

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'create',
        target_type: 'trainer',
        target_id: data.id,
        details: { name: formData.name }
      });

      setShowAddForm(false);
      resetForm();
      loadTrainers();
    } catch (error) {
      console.error('Error adding trainer:', error);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrainer) return;

    try {
      const specialtiesArray = formData.specialties
        .split(',')
        .map(s => s.trim())
        .filter(s => s);

      const { error } = await supabase
        .from('trainers')
        .update({
          name: formData.name,
          bio: formData.bio,
          specialties: specialtiesArray,
          image_url: formData.image_url,
          years_experience: formData.years_experience
        })
        .eq('id', editingTrainer.id);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'update',
        target_type: 'trainer',
        target_id: editingTrainer.id,
        details: { name: formData.name }
      });

      setEditingTrainer(null);
      resetForm();
      loadTrainers();
    } catch (error) {
      console.error('Error updating trainer:', error);
    }
  };

  const handleDelete = async (trainer: Trainer) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${trainer.name}" ?`)) return;

    try {
      const { error } = await supabase
        .from('trainers')
        .delete()
        .eq('id', trainer.id);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'delete',
        target_type: 'trainer',
        target_id: trainer.id,
        details: { name: trainer.name }
      });

      loadTrainers();
    } catch (error) {
      console.error('Error deleting trainer:', error);
    }
  };

  const startEdit = (trainer: Trainer) => {
    setEditingTrainer(trainer);
    setFormData({
      name: trainer.name,
      bio: trainer.bio,
      specialties: trainer.specialties.join(', '),
      image_url: trainer.image_url || '',
      years_experience: trainer.years_experience
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      bio: '',
      specialties: '',
      image_url: '',
      years_experience: 0
    });
  };

  if (loading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-green-100 p-2 rounded-lg">
            <Users className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Gestion des Formateurs</h2>
            <p className="text-gray-600">{trainers.length} formateur(s)</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Ajouter un formateur
        </button>
      </div>

      {(showAddForm || editingTrainer) && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingTrainer ? 'Modifier le formateur' : 'Nouveau formateur'}
          </h3>
          <form onSubmit={editingTrainer ? handleUpdate : handleAdd} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nom complet</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Années d'expérience</label>
                <input
                  type="number"
                  value={formData.years_experience}
                  onChange={(e) => setFormData({ ...formData, years_experience: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                  min="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Biographie</label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                rows={4}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Spécialités (séparées par des virgules)
              </label>
              <input
                type="text"
                value={formData.specialties}
                onChange={(e) => setFormData({ ...formData, specialties: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="ex: Éducation canine, Comportement, Agility"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">URL de la photo</label>
              <input
                type="url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="https://exemple.com/photo.jpg"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Save className="w-4 h-4" />
                {editingTrainer ? 'Enregistrer' : 'Créer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingTrainer(null);
                  resetForm();
                }}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <X className="w-4 h-4" />
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4">
        {trainers.map(trainer => (
          <div key={trainer.id} className="bg-white border border-gray-200 rounded-xl p-6 flex justify-between items-start">
            <div className="flex gap-4 flex-1">
              {trainer.image_url && (
                <img
                  src={trainer.image_url}
                  alt={trainer.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              )}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{trainer.name}</h3>
                <p className="text-gray-600 mt-1">{trainer.bio}</p>
                <div className="flex gap-4 mt-3 text-sm text-gray-500">
                  <span>{trainer.years_experience} ans d'expérience</span>
                  {trainer.specialties.length > 0 && (
                    <span>Spécialités: {trainer.specialties.join(', ')}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => startEdit(trainer)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleDelete(trainer)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        {trainers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Aucun formateur pour le moment
          </div>
        )}
      </div>
    </div>
  );
}
