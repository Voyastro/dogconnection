import { useState, useEffect } from 'react';
import { Shield, ArrowLeft, Smartphone } from 'lucide-react';
import { signIn } from '../lib/auth';
import { supabase } from '../lib/supabase';

type AdminLoginPageProps = {
  onBack: () => void;
  onSuccess: () => void;
};

export default function AdminLoginPage({ onBack, onSuccess }: AdminLoginPageProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMfaInput, setShowMfaInput] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [factorId, setFactorId] = useState('');
  const [challengeId, setChallengeId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Admin login attempt:', formData.email);
      const signInResult = await signIn(formData.email, formData.password);
      console.log('Sign in result:', signInResult);

      const { data: { user, session } } = await supabase.auth.getUser();
      console.log('User after sign in:', { hasUser: !!user, hasSession: !!session });

      if (!user) throw new Error('Utilisateur non trouvé');

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      console.log('User profile:', profile);

      if (profile?.role !== 'admin') {
        await supabase.auth.signOut();
        throw new Error('Accès réservé aux administrateurs');
      }

      const { data: factors } = await supabase.auth.mfa.listFactors();
      console.log('MFA factors:', factors);

      const verifiedFactor = factors?.totp?.find(f => f.status === 'verified');

      if (verifiedFactor) {
        console.log('Found verified MFA factor, creating challenge...');
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
          factorId: verifiedFactor.id,
        });

        if (challengeError) {
          console.error('Challenge error:', challengeError);
          throw challengeError;
        }

        console.log('Challenge created:', challenge);
        setFactorId(verifiedFactor.id);
        setChallengeId(challenge.id);
        setShowMfaInput(true);
        setLoading(false);
      } else {
        console.log('No verified MFA factor, proceeding to admin...');
        onSuccess();
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Email ou mot de passe incorrect');
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code: mfaCode,
      });

      if (verifyError) throw verifyError;

      onSuccess();
    } catch (err: any) {
      setError('Code de vérification invalide');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Retour
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-primary-600 p-3 rounded-full">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
            Connexion Administrateur
          </h1>
          <p className="text-gray-600 text-center mb-8">
            Accédez au panneau d'administration
          </p>

          {!showMfaInput ? (
            <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="contact@dogconnection.fr"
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
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
          ) : (
            <form onSubmit={handleMfaVerify} className="space-y-4">
              <div className="bg-primary-50 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-primary-600" />
                  <p className="text-sm text-gray-700">
                    Entrez le code à 6 chiffres de Google Authenticator
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Code de vérification
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-2xl tracking-widest font-mono"
                  placeholder="000000"
                  autoFocus
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || mfaCode.length !== 6}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {loading ? 'Vérification...' : 'Vérifier'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMfaInput(false);
                  setMfaCode('');
                  setError('');
                }}
                className="w-full text-gray-600 py-2 rounded-lg font-medium hover:text-gray-900 transition-colors"
              >
                Retour
              </button>
            </form>
          )}

          <div className="mt-6 p-4 bg-primary-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              Compte administrateur par défaut :
            </p>
            <p className="text-xs text-gray-500 text-center mt-2">
              contact@dogconnection.fr / Admin2024!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
