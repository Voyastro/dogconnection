import { User, ChevronDown, Phone, Mail, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';

type NavbarProps = {
  currentPage: string;
  onNavigate: (page: string) => void;
  isAuthenticated: boolean;
  onLoginClick: () => void;
};

export default function Navbar({ currentPage, onNavigate, isAuthenticated, onLoginClick }: NavbarProps) {
  const [showContactMenu, setShowContactMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const links = [
    { id: 'home', label: 'Accueil' },
    { id: 'trainers', label: 'Nos Formateurs' },
    { id: 'modules', label: 'Formations' },
  ];

  const handleNavigate = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setShowContactMenu(false);
  };

  const handleLoginClick = () => {
    onLoginClick();
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-sm fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:flex lg:justify-between lg:items-center lg:h-16">

          <div className="flex justify-between items-center h-16 lg:h-auto">
            <div
              className="flex items-center space-x-2 sm:space-x-3 cursor-pointer"
              onClick={() => handleNavigate('home')}
            >
              <img src="/logo.svg" alt="DogConnection" className="h-10 w-10 sm:h-12 sm:w-12" />
              <span className="text-sm sm:text-lg md:text-xl font-bold text-gray-900 hidden sm:inline">
                DogConnection - Educateur Canin Nantes & Vendée
              </span>
              <span className="text-sm font-bold text-gray-900 sm:hidden">
                DogConnection
              </span>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-3 bg-primary-50 hover:bg-primary-100 rounded-xl text-primary-600 transition-all active:scale-95"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>

          <div className="hidden lg:flex items-center space-x-8">
            {links.map(link => (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                className={`text-sm font-medium transition-colors ${
                  currentPage === link.id
                    ? 'text-primary-500'
                    : 'text-gray-700 hover:text-primary-500'
                }`}
              >
                {link.label}
              </button>
            ))}

            <div className="relative">
              <button
                onClick={() => setShowContactMenu(!showContactMenu)}
                className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-primary-500 transition-colors"
              >
                Contact
                <ChevronDown className="w-4 h-4" />
              </button>

              {showContactMenu && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
                  <a
                    href="tel:+33615931146"
                    className="flex items-center gap-3 px-4 py-3 hover:bg-primary-50 transition-colors"
                  >
                    <Phone className="w-5 h-5 text-primary-500" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Appeler</div>
                      <div className="text-xs text-gray-600">06.15.93.11.46</div>
                    </div>
                  </a>
                  <a
                    href="mailto:contact@dogconnection.fr"
                    className="flex items-center gap-3 px-4 py-3 hover:bg-primary-50 transition-colors"
                  >
                    <Mail className="w-5 h-5 text-primary-500" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Email</div>
                      <div className="text-xs text-gray-600">contact@dogconnection.fr</div>
                    </div>
                  </a>
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <button
                onClick={() => handleNavigate('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 'dashboard'
                    ? 'bg-primary-500 text-white'
                    : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                }`}
              >
                <User className="w-4 h-4" />
                Mon Espace
              </button>
            ) : (
              <button
                onClick={handleLoginClick}
                className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
              >
                <User className="w-4 h-4" />
                Connexion
              </button>
            )}
          </div>

          <div className="flex lg:hidden border-t border-gray-100 py-2 gap-2 items-center justify-center">
            <div className="relative flex-1 max-w-[180px]">
              <button
                onClick={() => setShowContactMenu(!showContactMenu)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-700 transition-all"
              >
                <Phone className="w-4 h-4" />
                Contact
                <ChevronDown className="w-3 h-3" />
              </button>

              {showContactMenu && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setShowContactMenu(false)}
                  />
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-40">
                    <a
                      href="tel:+33615931146"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-primary-50 transition-colors"
                      onClick={() => setShowContactMenu(false)}
                    >
                      <Phone className="w-4 h-4 text-primary-500" />
                      <div>
                        <div className="text-xs font-medium text-gray-900">Appeler</div>
                        <div className="text-xs text-gray-600">06.15.93.11.46</div>
                      </div>
                    </a>
                    <a
                      href="mailto:contact@dogconnection.fr"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-primary-50 transition-colors"
                      onClick={() => setShowContactMenu(false)}
                    >
                      <Mail className="w-4 h-4 text-primary-500" />
                      <div>
                        <div className="text-xs font-medium text-gray-900">Email</div>
                        <div className="text-xs text-gray-600">contact@dogconnection.fr</div>
                      </div>
                    </a>
                  </div>
                </>
              )}
            </div>

            {isAuthenticated ? (
              <button
                onClick={() => handleNavigate('dashboard')}
                className={`flex-1 max-w-[180px] flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentPage === 'dashboard'
                    ? 'bg-primary-500 text-white'
                    : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                }`}
              >
                <User className="w-4 h-4" />
                Mon Espace
              </button>
            ) : (
              <button
                onClick={handleLoginClick}
                className="flex-1 max-w-[180px] flex items-center justify-center gap-2 px-3 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-all"
              >
                <User className="w-4 h-4" />
                Connexion
              </button>
            )}
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 top-16"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 bg-white z-50 overflow-y-auto shadow-2xl animate-slide-up">
            <div className="px-6 py-8 space-y-3">
            {links.map(link => (
              <button
                key={link.id}
                onClick={() => handleNavigate(link.id)}
                className={`block w-full text-left px-6 py-4 rounded-xl text-lg font-semibold transition-all ${
                  currentPage === link.id
                    ? 'bg-primary-500 text-white shadow-lg scale-105'
                    : 'text-gray-700 hover:bg-gray-100 active:scale-95'
                }`}
              >
                {link.label}
              </button>
            ))}

            <div className="pt-4 mt-4 border-t-2 border-gray-200">
              <div className="text-base font-bold text-gray-900 px-6 py-3 mb-2">Contact</div>
              <a
                href="tel:+33615931146"
                className="flex items-center gap-4 px-6 py-4 hover:bg-primary-50 rounded-xl transition-all active:scale-95"
              >
                <div className="bg-primary-100 p-3 rounded-full">
                  <Phone className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <div className="text-base font-semibold text-gray-900">Appeler</div>
                  <div className="text-sm text-gray-600">06.15.93.11.46</div>
                </div>
              </a>
              <a
                href="mailto:contact@dogconnection.fr"
                className="flex items-center gap-4 px-6 py-4 hover:bg-primary-50 rounded-xl transition-all active:scale-95"
              >
                <div className="bg-primary-100 p-3 rounded-full">
                  <Mail className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <div className="text-base font-semibold text-gray-900">Email</div>
                  <div className="text-sm text-gray-600">contact@dogconnection.fr</div>
                </div>
              </a>
            </div>

            <div className="pt-4 mt-4 border-t-2 border-gray-200">
              {isAuthenticated ? (
                <button
                  onClick={() => handleNavigate('dashboard')}
                  className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl text-lg font-bold transition-all shadow-lg ${
                    currentPage === 'dashboard'
                      ? 'bg-primary-500 text-white scale-105'
                      : 'bg-primary-50 text-primary-600 hover:bg-primary-100 active:scale-95'
                  }`}
                >
                  <User className="w-6 h-6" />
                  Mon Espace
                </button>
              ) : (
                <button
                  onClick={handleLoginClick}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-primary-500 text-white rounded-xl text-lg font-bold shadow-lg hover:bg-primary-600 active:scale-95 transition-all"
                >
                  <User className="w-6 h-6" />
                  Connexion
                </button>
              )}
            </div>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
