import { FileText, Mail, Phone } from 'lucide-react';

type FooterProps = {
  onNavigate: (page: string) => void;
};

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-4">DogConnection</h3>
            <p className="text-sm text-gray-400">
              Educateur canin professionnel à Nantes, Vendée, Cholet et Challans.
              Formation d'éducation canine avec méthodes positives.
            </p>
          </div>

          <div>
            <h3 className="text-white text-lg font-bold mb-4">Contact</h3>
            <div className="space-y-2">
              <a
                href="mailto:contact@dogconnection.fr"
                className="flex items-center gap-2 text-sm hover:text-primary-400 transition-colors"
              >
                <Mail className="w-4 h-4" />
                contact@dogconnection.fr
              </a>
              <a
                href="tel:+33615931146"
                className="flex items-center gap-2 text-sm hover:text-primary-400 transition-colors"
              >
                <Phone className="w-4 h-4" />
                06 15 93 11 46
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white text-lg font-bold mb-4">Informations Légales</h3>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('cgv')}
                className="flex items-center gap-2 text-sm hover:text-primary-400 transition-colors"
              >
                <FileText className="w-4 h-4" />
                Conditions Générales de Vente
              </button>
              <button
                onClick={() => onNavigate('privacy')}
                className="flex items-center gap-2 text-sm hover:text-primary-400 transition-colors"
              >
                <FileText className="w-4 h-4" />
                Politique de Confidentialité
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} DogConnection. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
