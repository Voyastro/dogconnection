import { CheckCircle, X } from 'lucide-react';

type SuccessModalProps = {
  onClose: () => void;
};

export default function SuccessModal({ onClose }: SuccessModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="mb-6">
          <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Paiement Réussi !
        </h2>

        <p className="text-gray-600 mb-6">
          Votre achat a été confirmé avec succès. Vous recevrez un email de confirmation avec les instructions pour accéder à votre formation.
        </p>

        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-primary-800">
            <strong>Prochaine étape :</strong> Consultez votre boîte mail pour accéder immédiatement à votre formation et commencer votre apprentissage.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Retour aux formations
        </button>
      </div>
    </div>
  );
}
