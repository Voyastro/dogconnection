import { useState } from 'react';
import { Shield, CheckCircle, AlertCircle } from 'lucide-react';

type AdminSetupProps = {
  onComplete: () => void;
};

export default function AdminSetup({ onComplete }: AdminSetupProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const createAdminAccount = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/create-admin`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: 'Compte administrateur créé avec succès !'
        });
        setTimeout(() => {
          onComplete();
        }, 2000);
      } else {
        if (data.error?.includes('already') || data.error?.includes('registered')) {
          setMessage({
            type: 'success',
            text: 'Le compte administrateur est prêt ! Redirection vers la connexion...'
          });
          setTimeout(() => {
            onComplete();
          }, 2000);
        } else {
          throw new Error(data.error || 'Erreur lors de la création');
        }
      }
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.message || 'Erreur lors de la création du compte'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-gradient-to-br from-slate-700 to-slate-900 p-4 rounded-full">
              <Shield className="w-12 h-12 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
            Configuration Administrateur
          </h1>
          <p className="text-gray-600 text-center mb-8">
            Créez le compte administrateur pour accéder au panneau de gestion
          </p>

          {message.text && (
            <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : message.type === 'info'
                ? 'bg-blue-50 text-blue-800 border border-blue-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.type === 'success' || message.type === 'info' ? (
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <span className="text-sm">{message.text}</span>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Identifiants du compte admin :</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Email :</span>
                <span className="font-mono font-semibold">contact@dogconnection.fr</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Mot de passe :</span>
                <span className="font-mono font-semibold">Admin2024!</span>
              </div>
            </div>
          </div>

          <button
            onClick={createAdminAccount}
            disabled={loading || message.type === 'success'}
            className="w-full bg-slate-800 text-white py-3 rounded-lg font-semibold hover:bg-slate-900 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Création en cours...</span>
              </>
            ) : message.type === 'success' ? (
              <>
                <CheckCircle className="w-5 h-5" />
                <span>Compte créé !</span>
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                <span>Créer le compte administrateur</span>
              </>
            )}
          </button>

          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-amber-800">
                  <strong>Important :</strong> Après la création, vous pourrez modifier le mot de passe
                  depuis les paramètres de l'espace administrateur.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
