import { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar } from 'lucide-react';
import { supabase, type AvailabilitySlot, type Trainer } from '../../lib/supabase';

type AvailabilityManagementProps = {
  adminId: string;
};

export default function AvailabilityManagement({ adminId }: AvailabilityManagementProps) {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    trainer_id: '',
    date: '',
    start_time: '09:00',
    end_time: '10:00',
    slot_type: 'visio' as 'visio' | 'presentiel',
  });

  useEffect(() => {
    loadSlots();
    loadTrainers();
  }, []);

  const loadSlots = async () => {
    const { data } = await supabase
      .from('availability_slots')
      .select('*, trainer:trainers(*)')
      .gte('date', new Date().toISOString().split('T')[0])
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    setSlots(data || []);
  };

  const loadTrainers = async () => {
    const { data } = await supabase
      .from('trainers')
      .select('*')
      .order('name');

    setTrainers(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('availability_slots')
        .insert({
          trainer_id: formData.trainer_id,
          date: formData.date,
          start_time: formData.start_time,
          end_time: formData.end_time,
          slot_type: formData.slot_type,
          is_available: true,
        });

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'create_availability_slot',
        target_type: 'availability_slots',
        details: { formData },
      });

      setShowForm(false);
      setFormData({
        trainer_id: '',
        date: '',
        start_time: '09:00',
        end_time: '10:00',
        slot_type: 'visio',
      });
      loadSlots();
    } catch (error) {
      console.error('Error creating slot:', error);
      alert('Erreur lors de la création du créneau');
    }
  };

  const handleDelete = async (slotId: string) => {
    if (!confirm('Voulez-vous vraiment supprimer ce créneau ?')) return;

    try {
      const { error } = await supabase
        .from('availability_slots')
        .delete()
        .eq('id', slotId);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'delete_availability_slot',
        target_type: 'availability_slots',
        target_id: slotId,
      });

      loadSlots();
    } catch (error) {
      console.error('Error deleting slot:', error);
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestion des Disponibilités</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Ajouter un créneau
        </button>
      </div>

      {showForm && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-4">Nouveau créneau</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formateur
                </label>
                <select
                  required
                  value={formData.trainer_id}
                  onChange={(e) => setFormData({ ...formData, trainer_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Sélectionnez un formateur</option>
                  {trainers.map(trainer => (
                    <option key={trainer.id} value={trainer.id}>{trainer.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heure de début
                </label>
                <input
                  type="time"
                  required
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heure de fin
                </label>
                <input
                  type="time"
                  required
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={formData.slot_type}
                  onChange={(e) => setFormData({ ...formData, slot_type: e.target.value as 'visio' | 'presentiel' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="visio">Visio</option>
                  <option value="presentiel">Présentiel</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                Créer le créneau
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {slots.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Aucun créneau
            </h3>
            <p className="text-gray-600">
              Ajoutez des créneaux pour permettre aux clients de réserver
            </p>
          </div>
        ) : (
          slots.map(slot => (
            <div
              key={slot.id}
              className="border border-gray-200 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-medium text-gray-900">
                    {new Date(slot.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    slot.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {slot.is_available ? 'Disponible' : 'Réservé'}
                  </span>
                  <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                    {slot.slot_type}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  {slot.start_time.substring(0, 5)} - {slot.end_time.substring(0, 5)}
                  {' • '}
                  {(slot.trainer as Trainer)?.name}
                </div>
              </div>
              <button
                onClick={() => handleDelete(slot.id)}
                className="text-red-600 hover:text-red-700 p-2"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
