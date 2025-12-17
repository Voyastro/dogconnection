import { useState, useEffect } from 'react';
import { BookOpen, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type ModulesManagementProps = {
  adminId: string;
};

type Module = {
  id: string;
  title: string;
  description: string;
  detailed_content: string;
  price: number;
  duration_hours: number;
  level: 'débutant' | 'intermédiaire' | 'avancé';
  image_url: string;
  trainer_id: string;
  trainer_name?: string;
};

type Trainer = {
  id: string;
  name: string;
};

export default function ModulesManagement({ adminId }: ModulesManagementProps) {
  const [modules, setModules] = useState<Module[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    detailed_content: '',
    price: 0,
    duration_hours: 0,
    level: 'débutant' as 'débutant' | 'intermédiaire' | 'avancé',
    image_url: '',
    trainer_id: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const demoUser = localStorage.getItem('demo_user');

      if (demoUser) {
        setModules([]);
        setTrainers([]);
        setLoading(false);
        return;
      }

      const [modulesRes, trainersRes] = await Promise.all([
        supabase
          .from('training_modules')
          .select(`
            *,
            trainers(name)
          `)
          .order('created_at', { ascending: false }),
        supabase
          .from('trainers')
          .select('id, name')
          .order('name')
      ]);

      if (modulesRes.data) {
        const formattedModules = modulesRes.data.map(m => ({
          ...m,
          trainer_name: m.trainers?.name || 'Non assigné'
        }));
        setModules(formattedModules);
      }

      if (trainersRes.data) {
        setTrainers(trainersRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setModules([]);
      setTrainers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data, error } = await supabase
        .from('training_modules')
        .insert([formData])
        .select()
        .single();

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'create',
        target_type: 'training_module',
        target_id: data.id,
        details: { title: formData.title }
      });

      setShowAddForm(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error adding module:', error);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingModule) return;

    try {
      const { error } = await supabase
        .from('training_modules')
        .update(formData)
        .eq('id', editingModule.id);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'update',
        target_type: 'training_module',
        target_id: editingModule.id,
        details: { title: formData.title }
      });

      setEditingModule(null);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error updating module:', error);
    }
  };

  const handleDelete = async (module: Module) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${module.title}" ?`)) return;

    try {
      const { error } = await supabase
        .from('training_modules')
        .delete()
        .eq('id', module.id);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'delete',
        target_type: 'training_module',
        target_id: module.id,
        details: { title: module.title }
      });

      loadData();
    } catch (error) {
      console.error('Error deleting module:', error);
    }
  };

  const startEdit = (module: Module) => {
    setEditingModule(module);
    setFormData({
      title: module.title,
      description: module.description,
      detailed_content: module.detailed_content,
      price: module.price,
      duration_hours: module.duration_hours,
      level: module.level,
      image_url: module.image_url || '',
      trainer_id: module.trainer_id || ''
    });
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      detailed_content: '',
      price: 0,
      duration_hours: 0,
      level: 'débutant',
      image_url: '',
      trainer_id: ''
    });
  };

  if (loading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <BookOpen className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Gestion des Formations</h2>
            <p className="text-gray-600">{modules.length} formation(s)</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Ajouter une formation
        </button>
      </div>

      {(showAddForm || editingModule) && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingModule ? 'Modifier la formation' : 'Nouvelle formation'}
          </h3>
          <form onSubmit={editingModule ? handleUpdate : handleAdd} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Titre</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Formateur</label>
                <select
                  value={formData.trainer_id}
                  onChange={(e) => setFormData({ ...formData, trainer_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Aucun formateur</option>
                  {trainers.map(trainer => (
                    <option key={trainer.id} value={trainer.id}>{trainer.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description courte</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={2}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contenu détaillé</label>
              <textarea
                value={formData.detailed_content}
                onChange={(e) => setFormData({ ...formData, detailed_content: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prix (€)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Durée (heures)</label>
                <input
                  type="number"
                  value={formData.duration_hours}
                  onChange={(e) => setFormData({ ...formData, duration_hours: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Niveau</label>
                <select
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="débutant">Débutant</option>
                  <option value="intermédiaire">Intermédiaire</option>
                  <option value="avancé">Avancé</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">URL de l'image</label>
              <input
                type="url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="https://exemple.com/image.jpg"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Save className="w-4 h-4" />
                {editingModule ? 'Enregistrer' : 'Créer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingModule(null);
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
        {modules.map(module => (
          <div key={module.id} className="bg-white border border-gray-200 rounded-xl p-6 flex justify-between items-start">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{module.title}</h3>
              <p className="text-gray-600 mt-1">{module.description}</p>
              <div className="flex gap-4 mt-3 text-sm text-gray-500">
                <span>Prix: {module.price}€</span>
                <span>Durée: {module.duration_hours}h</span>
                <span>Niveau: {module.level}</span>
                <span>Formateur: {module.trainer_name}</span>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => startEdit(module)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleDelete(module)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        {modules.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Aucune formation pour le moment
          </div>
        )}
      </div>
    </div>
  );
}
