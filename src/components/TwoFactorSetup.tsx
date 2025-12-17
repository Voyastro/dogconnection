import { useState, useEffect } from 'react';
import { Shield, Smartphone, Check } from 'lucide-react';
import QRCode from 'qrcode';
import { supabase } from '../lib/supabase';

type TwoFactorSetupProps = {
  onComplete: () => void;
  onSkip: () => void;
};

export default function TwoFactorSetup({ onComplete, onSkip }: TwoFactorSetupProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [factorId, setFactorId] = useState('');
  const [step, setStep] = useState<'setup' | 'verify'>('setup');
  const [showManualEntry, setShowManualEntry] = useState(false);

  useEffect(() => {
    const checkAdminAndEnroll = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error('No user found for 2FA setup');
        onSkip();
        return;
      }

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profile?.role !== 'admin') {
        console.error('Non-admin user trying to access 2FA setup');
        onSkip();
        return;
      }

      enrollMFA();
    };

    checkAdminAndEnroll();
  }, []);

  const enrollMFA = async () => {
    try {
      console.log('Starting MFA enrollment...');

      const { data: existingFactors, error: listError } = await supabase.auth.mfa.listFactors();

      if (listError) {
        console.error('Error listing factors:', listError);
        throw listError;
      }

      console.log('Existing factors:', existingFactors);

      let data = null;
      let existingUnverifiedFactor = null;

      if (existingFactors?.totp && existingFactors.totp.length > 0) {
        console.log('Found existing TOTP factors:', existingFactors.totp);

        existingUnverifiedFactor = existingFactors.totp.find(f => f.status === 'unverified');

        if (existingUnverifiedFactor) {
          console.log('Using existing unverified factor:', existingUnverifiedFactor.id);
          data = {
            id: existingUnverifiedFactor.id,
            totp: {
              secret: '',
              qr_code: ''
            }
          };
          setFactorId(existingUnverifiedFactor.id);
          setError('Un facteur MFA existe déjà. Veuillez compléter la configuration ou passer cette étape.');
          setShowManualEntry(true);
          return;
        }

        for (const factor of existingFactors.totp) {
          console.log('Removing existing factor:', factor.id);
          const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
          if (unenrollError) {
            console.error('Error unenrolling factor:', unenrollError);
          }
        }
      }

      console.log('Enrolling new TOTP factor...');
      const { data: enrollData, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Admin ${Date.now()}`,
      });

      if (error) {
        console.error('Enrollment error:', error);
        throw error;
      }

      data = enrollData;
      console.log('Enrollment successful:', data);

      if (data) {
        setFactorId(data.id);
        setSecret(data.totp.secret);

        const { data: { user } } = await supabase.auth.getUser();
        const email = user?.email || 'admin';
        const shortEmail = email.split('@')[0];

        const issuer = 'DogConnection';
        const otpAuthUrl = `otpauth://totp/${issuer}:${shortEmail}?secret=${data.totp.secret}&issuer=${issuer}`;

        console.log('OTP Auth URL:', otpAuthUrl);
        console.log('OTP Auth URL length:', otpAuthUrl.length);
        console.log('Secret length:', data.totp.secret.length);

        try {
          const canvas = await QRCode.toDataURL(otpAuthUrl, {
            errorCorrectionLevel: 'L',
            type: 'image/png',
            margin: 1,
            width: 200,
            scale: 4,
          });
          console.log('QR code image generated successfully');
          setQrCodeUrl(canvas);
        } catch (qrError: any) {
          console.error('QR code generation failed:', qrError);
          console.log('Basculement vers saisie manuelle');
          setShowManualEntry(true);
        }
      }
    } catch (err: any) {
      console.error('MFA enrollment error:', err);
      setError(`Erreur: ${err.message || 'Impossible de configurer l\'authentification à deux facteurs'}`);
    }
  };

  const verifyAndEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Starting verification with factor ID:', factorId);

      let currentFactorId = factorId;
      if (!currentFactorId) {
        const factors = await supabase.auth.mfa.listFactors();
        if (factors.data?.totp && factors.data.totp.length > 0) {
          currentFactorId = factors.data.totp[0].id;
          setFactorId(currentFactorId);
        } else {
          throw new Error('Aucun facteur TOTP trouvé');
        }
      }

      const challenge = await supabase.auth.mfa.challenge({
        factorId: currentFactorId,
      });

      if (challenge.error) {
        console.error('Challenge error:', challenge.error);
        throw challenge.error;
      }

      console.log('Challenge created:', challenge.data.id);

      const verify = await supabase.auth.mfa.verify({
        factorId: currentFactorId,
        challengeId: challenge.data.id,
        code: verificationCode,
      });

      if (verify.error) {
        console.error('Verify error:', verify.error);
        throw verify.error;
      }

      console.log('Verification successful');
      onComplete();
    } catch (err: any) {
      console.error('Verification error:', err);
      setError(`Code invalide: ${err.message || 'Vérifiez votre code et réessayez'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-primary-600 p-3 rounded-full">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
            Authentification à Deux Facteurs
          </h1>
          <p className="text-gray-600 text-center mb-8">
            Sécurisez votre compte administrateur avec Google Authenticator
          </p>

          {step === 'setup' && (
            <div className="space-y-6">
              <div className="bg-primary-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Smartphone className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Étape 1: Installation</h3>
                    <p className="text-sm text-gray-600">
                      Installez Google Authenticator sur votre smartphone depuis l'App Store ou Google Play
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-semibold text-gray-900 mb-4">Étape 2: Configuration</h3>
                {showManualEntry || !qrCodeUrl && secret ? (
                  <div className="bg-gray-50 rounded-lg p-4 w-full">
                    <p className="text-sm text-gray-600 mb-3">
                      Ouvrez Google Authenticator et ajoutez manuellement ce code:
                    </p>
                    <div className="bg-white rounded-lg p-4 border-2 border-primary-200">
                      <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Code secret</p>
                      <code className="text-lg font-mono text-gray-900 break-all block select-all">{secret}</code>
                    </div>
                    <div className="mt-3 text-xs text-gray-500 space-y-1">
                      <p><strong>Compte:</strong> DogConnection</p>
                      <p><strong>Type:</strong> Basé sur le temps</p>
                    </div>
                  </div>
                ) : qrCodeUrl ? (
                  <div className="flex flex-col items-center gap-4">
                    <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                    <div className="bg-gray-50 rounded-lg p-3 w-full">
                      <p className="text-xs text-gray-500 mb-1">Ou entrez manuellement ce code:</p>
                      <code className="text-sm font-mono text-gray-900 break-all select-all">{secret}</code>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={() => setStep('verify')}
                disabled={!qrCodeUrl && !secret}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Continuer
              </button>

              <button
                onClick={onSkip}
                className="w-full text-gray-600 py-2 rounded-lg font-medium hover:text-gray-900 transition-colors"
              >
                Passer cette étape
              </button>
            </div>
          )}

          {step === 'verify' && (
            <form onSubmit={verifyAndEnable} className="space-y-6">
              <div className="bg-primary-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Étape 3: Vérification</h3>
                    <p className="text-sm text-gray-600">
                      Entrez le code à 6 chiffres généré par Google Authenticator
                    </p>
                  </div>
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
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-2xl tracking-widest font-mono"
                  placeholder="000000"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || verificationCode.length !== 6}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {loading ? 'Vérification...' : 'Activer l\'authentification à deux facteurs'}
              </button>

              <button
                type="button"
                onClick={() => setStep('setup')}
                className="w-full text-gray-600 py-2 rounded-lg font-medium hover:text-gray-900 transition-colors"
              >
                Retour
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
