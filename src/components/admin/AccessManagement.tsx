import { useState, useEffect } from 'react';
import { Shield, Plus, Trash2, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type AccessManagementProps = {
  adminId: string;
};

type User = {
  id: string;
  full_name: string;
  email: string;
};

type Module = {
  id: string;
  title: string;
};

type UserModule = {
  id: string;
  user_id: string;
  module_id: string;
  purchased_at: string;
  access_expires_at: string | null;
  user_name: string;
  module_title: string;
};

export default function AccessManagement({ adminId }: AccessManagementProps) {
  const [userModules, setUserModules] = useState<UserModule[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [expirationDate, setExpirationDate] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const demoUser = localStorage.getItem('demo_user');

      if (demoUser) {
        setUserModules([]);
        setUsers([]);
        setModules([]);
        setLoading(false);
        return;
      }

      const [userModulesRes, usersRes, modulesRes] = await Promise.all([
        supabase
          .from('user_modules')
          .select(`
            *,
            user:user_profiles(full_name),
            module:training_modules(title)
          `)
          .order('purchased_at', { ascending: false }),
        supabase
          .from('user_profiles')
          .select('id, full_name, email')
          .eq('role', 'user')
          .order('full_name'),
        supabase
          .from('training_modules')
          .select('id, title')
          .order('title')
      ]);

      if (userModulesRes.data) {
        const formatted = userModulesRes.data.map(um => ({
          ...um,
          user_name: um.user?.full_name || 'Utilisateur inconnu',
          module_title: um.module?.title || 'Module supprimé'
        }));
        setUserModules(formatted);
      }

      if (usersRes.data) setUsers(usersRes.data);
      if (modulesRes.data) setModules(modulesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      setUserModules([]);
      setUsers([]);
      setModules([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccess = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data, error } = await supabase
        .from('user_modules')
        .insert([{
          user_id: selectedUser,
          module_id: selectedModule,
          access_expires_at: expirationDate || null
        }])
        .select()
        .single();

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'grant_access',
        target_type: 'user_module',
        target_id: data.id,
        details: { user_id: selectedUser, module_id: selectedModule }
      });

      setSelectedUser('');
      setSelectedModule('');
      setExpirationDate('');
      loadData();
    } catch (error) {
      console.error('Error adding access:', error);
      alert('Erreur: cet utilisateur a peut-être déjà accès à ce module');
    }
  };

  const handleRemoveAccess = async (userModule: UserModule) => {
    if (!confirm(`Retirer l'accès de "${userModule.user_name}" au module "${userModule.module_title}" ?`)) return;

    try {
      const { error } = await supabase
        .from('user_modules')
        .delete()
        .eq('id', userModule.id);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'revoke_access',
        target_type: 'user_module',
        target_id: userModule.id,
        details: { user_id: userModule.user_id, module_id: userModule.module_id }
      });

      loadData();
    } catch (error) {
      console.error('Error removing access:', error);
    }
  };

  const filteredUserModules = userModules.filter(um =>
    um.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    um.module_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-indigo-100 p-2 rounded-lg">
          <Shield className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Accès Modules</h2>
          <p className="text-gray-600">Attribuez ou retirez des accès aux formations</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Donner un accès</h3>
        <form onSubmit={handleAddAccess} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Utilisateur</label>
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value="">Sélectionner un utilisateur</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.full_name} ({user.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Formation</label>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value="">Sélectionner une formation</option>
                {modules.map(module => (
                  <option key={module.id} value={module.id}>
                    {module.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date d'expiration (optionnel)
            </label>
            <input
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" />
            Donner l'accès
          </button>
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Accès existants ({filteredUserModules.length})
          </h3>
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredUserModules.map(um => (
            <div
              key={um.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <div>
                <p className="font-medium text-gray-900">{um.user_name}</p>
                <p className="text-sm text-gray-600">Module: {um.module_title}</p>
                <div className="flex gap-3 mt-1 text-xs text-gray-500">
                  <span>Acheté: {new Date(um.purchased_at).toLocaleDateString('fr-FR')}</span>
                  {um.access_expires_at && (
                    <span>Expire: {new Date(um.access_expires_at).toLocaleDateString('fr-FR')}</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleRemoveAccess(um)}
                className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Retirer
              </button>
            </div>
          ))}

          {filteredUserModules.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'Aucun résultat' : 'Aucun accès pour le moment'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
