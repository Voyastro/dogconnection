import { useEffect, useState } from 'react';
import { BookOpen, Calendar, Video, MessageCircle, LogOut } from 'lucide-react';
import { supabase, type UserModule } from '../lib/supabase';
import { signOut } from '../lib/auth';
import MyModules from './dashboard/MyModules';
import MyAppointments from './dashboard/MyAppointments';
import MyVideos from './dashboard/MyVideos';
import Chatbot from './dashboard/Chatbot';

type DashboardPageProps = {
  onLogout: () => void;
};

export default function DashboardPage({ onLogout }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState('modules');
  const [userModules, setUserModules] = useState<UserModule[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    console.log('Début chargement user data');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      console.log('User:', user);

      if (!user) {
        console.log('Pas d\'utilisateur, déconnexion');
        onLogout();
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      console.log('Profile:', { profile, profileError });

      if (profile?.role === 'admin') {
        console.log('Admin detecté, redirection refusée');
        onLogout();
        return;
      }

      setUserProfile(profile);

      if (profile) {
        const { data: modules, error: modulesError } = await supabase
          .from('user_modules')
          .select(`
            *,
            module:training_modules(*)
          `)
          .eq('user_id', profile.id);

        console.log('Modules:', { modules, modulesError });
        setUserModules(modules || []);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      console.log('Fin chargement user data');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    onLogout();
  };

  const tabs = [
    { id: 'modules', label: 'Mes Formations', icon: BookOpen },
    { id: 'appointments', label: 'Mes Rendez-vous', icon: Calendar },
    { id: 'videos', label: 'Vidéos', icon: Video },
    { id: 'chat', label: 'Assistant', icon: MessageCircle },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white pt-24 flex items-center justify-center">
        <div className="animate-pulse text-primary-600 text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mon Espace Personnel</h1>
            <p className="text-gray-600 mt-1">
              Bienvenue {userProfile?.full_name} !
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Déconnexion</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-wrap gap-2 border-b">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 font-medium transition-all border-b-2 ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          {activeTab === 'modules' && (
            <MyModules modules={userModules} onRefresh={loadUserData} />
          )}
          {activeTab === 'appointments' && (
            <MyAppointments userProfile={userProfile} userModules={userModules} />
          )}
          {activeTab === 'videos' && (
            <MyVideos userModules={userModules} />
          )}
          {activeTab === 'chat' && (
            <Chatbot userProfile={userProfile} />
          )}
        </div>
      </div>
    </div>
  );
}
