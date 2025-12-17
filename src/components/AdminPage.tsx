import { useEffect, useState } from 'react';
import { Calendar, Video, Users, CreditCard, MessageSquare, Settings, LogOut, Shield, BookOpen, UserCog, Key, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { signOut } from '../lib/auth';
import AvailabilityManagement from './admin/AvailabilityManagement';
import VideoManagement from './admin/VideoManagement';
import ClientManagement from './admin/ClientManagement';
import PaymentManagement from './admin/PaymentManagement';
import ChatbotManagement from './admin/ChatbotManagement';
import ModulesManagement from './admin/ModulesManagement';
import TrainersManagement from './admin/TrainersManagement';
import AccessManagement from './admin/AccessManagement';
import AdminSettings from './admin/AdminSettings';
import ContentManagement from './admin/ContentManagement';
import LegalPagesManagement from './admin/LegalPagesManagement';

type AdminPageProps = {
  onLogout: () => void;
};

export default function AdminPage({ onLogout }: AdminPageProps) {
  const [activeTab, setActiveTab] = useState('settings');
  const [adminProfile, setAdminProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        onLogout();
        return;
      }

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile || profile.role !== 'admin') {
        onLogout();
        return;
      }

      setAdminProfile(profile);
    } catch (error) {
      console.error('Error loading admin data:', error);

      const demoUser = localStorage.getItem('demo_user');
      if (demoUser) {
        console.log('Mode démonstration (fallback): Profil admin simulé');
        const user = JSON.parse(demoUser);
        setAdminProfile({
          user_id: user.id,
          email: user.email,
          full_name: 'Administrateur (Démo)',
          role: 'admin',
        });
      } else {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      console.log('Admin logout initiated...');
      await signOut();
      console.log('SignOut successful, calling onLogout...');
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
      onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  const tabs = [
    { id: 'settings', label: 'Paramètres', icon: Key },
    { id: 'content', label: 'Contenu', icon: FileText },
    { id: 'legal', label: 'Pages Légales', icon: FileText },
    { id: 'modules', label: 'Formations', icon: BookOpen },
    { id: 'trainers', label: 'Formateurs', icon: UserCog },
    { id: 'access', label: 'Accès Modules', icon: Shield },
    { id: 'payments', label: 'Paiements', icon: CreditCard },
    { id: 'availability', label: 'Calendrier', icon: Calendar },
    { id: 'videos', label: 'Vidéos', icon: Video },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'chatbot', label: 'Chatbot', icon: MessageSquare },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white pt-24 flex items-center justify-center">
        <div className="animate-pulse text-slate-600 text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-slate-700 to-slate-900 p-3 rounded-xl shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Panneau d'Administration</h1>
              <p className="text-gray-600 mt-1">
                Bienvenue, {adminProfile?.full_name}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 transition-colors border border-gray-300 rounded-lg hover:border-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogOut className="w-5 h-5" />
            <span>{loggingOut ? 'Déconnexion...' : 'Déconnexion'}</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-wrap gap-2 border-b overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-3 font-medium transition-all border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-slate-700 text-slate-900 bg-slate-50'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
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
          {activeTab === 'settings' && <AdminSettings adminId={adminProfile?.id} />}
          {activeTab === 'content' && <ContentManagement />}
          {activeTab === 'legal' && <LegalPagesManagement />}
          {activeTab === 'modules' && <ModulesManagement adminId={adminProfile?.id} />}
          {activeTab === 'trainers' && <TrainersManagement adminId={adminProfile?.id} />}
          {activeTab === 'access' && <AccessManagement adminId={adminProfile?.id} />}
          {activeTab === 'payments' && <PaymentManagement />}
          {activeTab === 'availability' && <AvailabilityManagement adminId={adminProfile?.id} />}
          {activeTab === 'videos' && <VideoManagement adminId={adminProfile?.id} />}
          {activeTab === 'clients' && <ClientManagement adminId={adminProfile?.id} />}
          {activeTab === 'chatbot' && <ChatbotManagement adminId={adminProfile?.id} />}
        </div>
      </div>
    </div>
  );
}
