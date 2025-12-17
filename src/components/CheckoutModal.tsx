import { type TrainingModule } from '../lib/supabase';
import RegistrationForm from './RegistrationForm';

type CheckoutModalProps = {
  module: TrainingModule | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function CheckoutModal({ module, onClose, onSuccess }: CheckoutModalProps) {
  if (!module) return null;

  return (
    <RegistrationForm
      moduleId={module.id}
      moduleName={module.title}
      modulePrice={module.price}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}
