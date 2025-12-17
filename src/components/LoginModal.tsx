import { useState } from 'react';
import { X, LogIn, Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

type LoginModalProps = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function LoginModal({ onClose, onSuccess }: LoginModalProps) {
  const [mode, setMode] = useState<'login' | 'forgot-password' | 'forgot-username' | 'success'>('login');
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('email, username')
        .or(`email.eq.${formData.identifier},username.eq.${formData.identifier}`)
        .maybeSingle();

      if (profileError) throw profileError;
      if (!profile) {
        setError('Identifiant ou mot de passe incorrect');
        setLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: profile.email,
        password: formData.password,
      });

      if (signInError) {
        setError('Identifiant ou mot de passe incorrect');
        setLoading(false);
        return;
      }

      onSuccess();
    } catch (err: any) {
      console.error('Login error:', err);
      setError('Une erreur est survenue lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(formData.email, {
        redirectTo: `${window.location.origin}/reset-password`
      });

      if (error) throw error;

      setSuccessMessage('Un e-mail de réinitialisation a été envoyé à votre adresse');
      setMode('success');
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setError('Impossible d\'envoyer l\'e-mail de réinitialisation');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('username')
        .eq('email', formData.email)
        .maybeSingle();

      if (profileError) throw profileError;
      if (!profile) {
        setError('Aucun compte trouvé avec cette adresse e-mail');
        setLoading(false);
        return;
      }

      setSuccessMessage(`Votre identifiant est: ${profile.username}`);
      setMode('success');
    } catch (err: any) {
      console.error('Forgot username error:', err);
      setError('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'success') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-md w-full p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Succès</h2>
            <p className="text-gray-600 mb-6">{successMessage}</p>
            <button
              onClick={() => {
                setMode('login');
                setSuccessMessage('');
                setFormData({ identifier: '', password: '', email: '' });
              }}
              className="w-full px-4 py-3 bg-primary-500 text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors"
            >
              Retour à la connexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-white rounded-xl sm:rounded-2xl max-w-md w-full p-4 sm:p-6 md:p-8 max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            {mode === 'login' && 'Connexion'}
            {mode === 'forgot-password' && 'Mot de passe oublié'}
            {mode === 'forgot-username' && 'Identifiant oublié'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Identifiant ou E-mail
              </label>
              <input
                type="text"
                required
                value={formData.identifier}
                onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="identifiant ou email@exemple.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                'Connexion...'
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Me connecter
                </>
              )}
            </button>

            <div className="space-y-2 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot-password');
                  setError('');
                  setFormData({ identifier: '', password: '', email: '' });
                }}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium block w-full text-center"
              >
                Mot de passe oublié ?
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot-username');
                  setError('');
                  setFormData({ identifier: '', password: '', email: '' });
                }}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium block w-full text-center"
              >
                Identifiant oublié ?
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot-password' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <p className="text-sm text-gray-600 mb-4">
              Entrez votre adresse e-mail pour recevoir un lien de réinitialisation de mot de passe.
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Adresse e-mail
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="email@exemple.com"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? 'Envoi...' : (
                  <>
                    <Mail className="w-5 h-5" />
                    Envoyer
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot-username' && (
          <form onSubmit={handleForgotUsername} className="space-y-4">
            <p className="text-sm text-gray-600 mb-4">
              Entrez votre adresse e-mail pour récupérer votre identifiant.
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Adresse e-mail
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="email@exemple.com"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {loading ? 'Recherche...' : 'Récupérer'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
