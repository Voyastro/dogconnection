import { useState, useEffect } from 'react';
import { Calendar, Clock, Video as VideoIcon, MapPin, Plus, X } from 'lucide-react';
import { supabase, type Appointment, type AvailabilitySlot, type UserModule, type Trainer } from '../../lib/supabase';

type MyAppointmentsProps = {
  userProfile: any;
  userModules: UserModule[];
};

export default function MyAppointments({ userProfile, userModules }: MyAppointmentsProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [showBooking, setShowBooking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [selectedModule, setSelectedModule] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadAppointments();
    loadAvailableSlots();
  }, [userProfile]);

  const loadAppointments = async () => {
    if (!userProfile) return;

    try {
      const { data } = await supabase
        .from('appointments')
        .select(`
          *,
          slot:availability_slots(*),
          trainer:trainers(*),
          module:training_modules(*)
        `)
        .eq('user_id', userProfile.id)
        .order('created_at', { ascending: false });

      setAppointments(data || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableSlots = async () => {
    try {
      const { data } = await supabase
        .from('availability_slots')
        .select('*, trainer:trainers(*)')
        .eq('is_available', true)
        .gte('date', new Date().toISOString().split('T')[0])
        .order('date', { ascending: true })
        .order('start_time', { ascending: true })
        .limit(20);

      setAvailableSlots(data || []);
    } catch (error) {
      console.error('Error loading slots:', error);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedSlot || !selectedModule || !userProfile) return;

    try {
      const { error } = await supabase.from('appointments').insert({
        user_id: userProfile.id,
        trainer_id: selectedSlot.trainer_id,
        slot_id: selectedSlot.id,
        module_id: selectedModule,
        appointment_type: selectedSlot.slot_type,
        status: 'pending',
        notes: notes || null,
      });

      if (error) throw error;

      await supabase
        .from('availability_slots')
        .update({ is_available: false })
        .eq('id', selectedSlot.id);

      setShowBooking(false);
      setSelectedSlot(null);
      setSelectedModule('');
      setNotes('');
      loadAppointments();
      loadAvailableSlots();
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('Erreur lors de la réservation');
    }
  };

  const handleCancelAppointment = async (appointmentId: string, slotId: string) => {
    if (!confirm('Voulez-vous vraiment annuler ce rendez-vous ?')) return;

    try {
      await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', appointmentId);

      await supabase
        .from('availability_slots')
        .update({ is_available: true })
        .eq('id', slotId);

      loadAppointments();
      loadAvailableSlots();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Mes Rendez-vous</h2>
        <button
          onClick={() => setShowBooking(!showBooking)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          {showBooking ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          {showBooking ? 'Fermer' : 'Réserver'}
        </button>
      </div>

      {showBooking && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-4">Réserver un rendez-vous</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Formation concernée
              </label>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Sélectionnez une formation</option>
                {userModules.map(um => (
                  <option key={um.id} value={um.module_id}>
                    {(um.module as any)?.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Créneau disponible
              </label>
              <div className="grid gap-2 max-h-64 overflow-y-auto">
                {availableSlots.map(slot => (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot)}
                    className={`text-left p-3 rounded-lg border-2 transition-all ${
                      selectedSlot?.id === slot.id
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">
                            {new Date(slot.date).toLocaleDateString('fr-FR', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                            })}
                          </div>
                          <div className="text-gray-600">
                            {slot.start_time.substring(0, 5)} - {slot.end_time.substring(0, 5)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {slot.slot_type === 'visio' ? (
                          <VideoIcon className="w-4 h-4 text-primary-600" />
                        ) : (
                          <MapPin className="w-4 h-4 text-primary-600" />
                        )}
                        <span className="text-xs font-medium text-gray-600">
                          {slot.slot_type}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      avec {(slot.trainer as Trainer)?.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optionnel)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                rows={3}
                placeholder="Indiquez vos questions ou besoins spécifiques..."
              />
            </div>

            <button
              onClick={handleBookAppointment}
              disabled={!selectedSlot || !selectedModule}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Confirmer la réservation
            </button>
          </div>
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Aucun rendez-vous
          </h3>
          <p className="text-gray-600">
            Réservez un créneau pour échanger avec votre formateur
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map(appointment => {
            const slot = appointment.slot as AvailabilitySlot;
            const trainer = appointment.trainer as Trainer;

            return (
              <div
                key={appointment.id}
                className="border border-gray-200 rounded-xl p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        appointment.status === 'confirmed'
                          ? 'bg-green-100 text-green-700'
                          : appointment.status === 'cancelled'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-primary-100 text-primary-700'
                      }`}>
                        {appointment.status === 'confirmed' ? 'Confirmé' : appointment.status === 'cancelled' ? 'Annulé' : 'En attente'}
                      </div>
                      {appointment.appointment_type === 'visio' ? (
                        <VideoIcon className="w-4 h-4 text-primary-600" />
                      ) : (
                        <MapPin className="w-4 h-4 text-primary-600" />
                      )}
                      <span className="text-sm text-gray-600">{appointment.appointment_type}</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-900 mb-2">
                      <Calendar className="w-5 h-5 text-primary-600" />
                      <span className="font-medium">
                        {slot && new Date(slot.date).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <Clock className="w-5 h-5 text-primary-600" />
                      <span>
                        {slot && `${slot.start_time.substring(0, 5)} - ${slot.end_time.substring(0, 5)}`}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600">
                      Avec <span className="font-medium">{trainer?.name}</span>
                    </p>

                    {appointment.notes && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">{appointment.notes}</p>
                      </div>
                    )}
                  </div>

                  {appointment.status === 'pending' && (
                    <button
                      onClick={() => handleCancelAppointment(appointment.id, appointment.slot_id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
