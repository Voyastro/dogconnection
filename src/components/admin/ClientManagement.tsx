import { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, Plus, Trash2 } from 'lucide-react';
import { supabase, type UserModule, type TrainingModule, type UserProfile } from '../../lib/supabase';

type ClientManagementProps = {
  adminId: string;
};

type ClientWithModules = UserProfile & {
  modules: UserModule[];
};

export default function ClientManagement({ adminId }: ClientManagementProps) {
  const [clients, setClients] = useState<ClientWithModules[]>([]);
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [showAddAccess, setShowAddAccess] = useState(false);
  const [newAccessModuleId, setNewAccessModuleId] = useState('');

  useEffect(() => {
    loadClients();
    loadModules();
  }, []);

  const loadClients = async () => {
    const { data: profiles } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('role', 'user')
      .order('created_at', { ascending: false });

    if (profiles) {
      const clientsWithModules = await Promise.all(
        profiles.map(async (profile) => {
          const { data: modules } = await supabase
            .from('user_modules')
            .select('*, module:training_modules(*)')
            .eq('user_id', profile.id);

          return {
            ...profile,
            modules: modules || [],
          };
        })
      );

      setClients(clientsWithModules);
    }
  };

  const loadModules = async () => {
    const { data } = await supabase
      .from('training_modules')
      .select('*')
      .order('title');

    setModules(data || []);
  };

  const handleToggleActive = async (clientId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ is_active: !currentStatus })
        .eq('id', clientId);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: currentStatus ? 'deactivate_client' : 'activate_client',
        target_type: 'user_profiles',
        target_id: clientId,
      });

      loadClients();
    } catch (error) {
      console.error('Error toggling client status:', error);
      alert('Erreur lors de la modification du statut');
    }
  };

  const handleAddAccess = async () => {
    if (!selectedClient || !newAccessModuleId) return;

    try {
      const { error } = await supabase
        .from('user_modules')
        .insert({
          user_id: selectedClient,
          module_id: newAccessModuleId,
          order_id: null,
        });

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'grant_module_access',
        target_type: 'user_modules',
        details: { user_id: selectedClient, module_id: newAccessModuleId },
      });

      setShowAddAccess(false);
      setSelectedClient(null);
      setNewAccessModuleId('');
      loadClients();
    } catch (error) {
      console.error('Error adding access:', error);
      alert('Erreur lors de l\'ajout de l\'accès');
    }
  };

  const handleRemoveAccess = async (userModuleId: string) => {
    if (!confirm('Voulez-vous vraiment retirer cet accès ?')) return;

    try {
      const { error } = await supabase
        .from('user_modules')
        .delete()
        .eq('id', userModuleId);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'revoke_module_access',
        target_type: 'user_modules',
        target_id: userModuleId,
      });

      loadClients();
    } catch (error) {
      console.error('Error removing access:', error);
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestion des Clients</h2>
      </div>

      {showAddAccess && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-4">Ajouter un accès</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Formation
              </label>
              <select
                value={newAccessModuleId}
                onChange={(e) => setNewAccessModuleId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Sélectionnez une formation</option>
                {modules.map(module => (
                  <option key={module.id} value={module.id}>{module.title}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleAddAccess}
                disabled={!newAccessModuleId}
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-300"
              >
                Ajouter l'accès
              </button>
              <button
                onClick={() => {
                  setShowAddAccess(false);
                  setSelectedClient(null);
                }}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {clients.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Aucun client
            </h3>
            <p className="text-gray-600">
              Les clients apparaîtront ici après leur inscription
            </p>
          </div>
        ) : (
          clients.map(client => (
            <div
              key={client.id}
              className="border border-gray-200 rounded-xl p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{client.full_name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      client.is_active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {client.is_active ? 'Actif' : 'Inactif'}
                    </span>
                  </div>
                  <p className="text-gray-600">{client.email}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Inscrit le {new Date(client.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggleActive(client.id, client.is_active)}
                    className={`p-2 rounded-lg transition-colors ${
                      client.is_active
                        ? 'text-red-600 hover:bg-red-50'
                        : 'text-green-600 hover:bg-green-50'
                    }`}
                    title={client.is_active ? 'Désactiver' : 'Activer'}
                  >
                    {client.is_active ? <UserX className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedClient(client.id);
                      setShowAddAccess(true);
                    }}
                    className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    title="Ajouter un accès"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">
                  Formations accessibles ({client.modules.length})
                </h4>
                {client.modules.length === 0 ? (
                  <p className="text-sm text-gray-500">Aucune formation</p>
                ) : (
                  <div className="space-y-2">
                    {client.modules.map(userModule => {
                      const module = userModule.module as TrainingModule;
                      return (
                        <div
                          key={userModule.id}
                          className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                        >
                          <div>
                            <span className="text-sm font-medium text-gray-900">
                              {module?.title}
                            </span>
                            <p className="text-xs text-gray-500">
                              Ajouté le {new Date(userModule.purchased_at).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <button
                            onClick={() => handleRemoveAccess(userModule.id)}
                            className="text-red-600 hover:text-red-700 p-1"
                            title="Retirer l'accès"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
