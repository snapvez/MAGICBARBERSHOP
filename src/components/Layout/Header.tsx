import { Phone, LogIn, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Header = ({ onNavigate, currentPage }: HeaderProps) => {
  const { user, isAdmin, profile, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    onNavigate('home');
  };

  return (
    <header className="bg-magic-black shadow-2xl sticky top-0 z-30 border-b-2 border-magic-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <img
              src="/WhatsApp Image 2025-10-22 at 16.42.44.jpeg"
              alt="Magic Barbershop Logo"
              className="h-16 w-auto object-contain"
            />
            <div className="text-left">
              <h1 className="text-2xl font-bold text-magic-gold tracking-wide">MAGIC BARBERSHOP</h1>
              <p className="text-xs text-magic-yellow uppercase tracking-widest">Na Régua Como Deve Ser</p>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-2">
            <button
              onClick={() => onNavigate('home')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                currentPage === 'home'
                  ? 'bg-magic-gold text-magic-black shadow-md shadow-magic-gold/50'
                  : 'text-magic-yellow hover:bg-magic-gold/10'
              }`}
            >
              Início
            </button>
            <button
              onClick={() => onNavigate('booking')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                currentPage === 'booking'
                  ? 'bg-magic-gold text-magic-black shadow-md shadow-magic-gold/50'
                  : 'text-magic-yellow hover:bg-magic-gold/10'
              }`}
            >
              Serviços
            </button>
            <button
              onClick={() => onNavigate('loyalty')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                currentPage === 'loyalty'
                  ? 'bg-magic-gold text-magic-black shadow-md shadow-magic-gold/50'
                  : 'text-magic-yellow hover:bg-magic-gold/10'
              }`}
            >
              Fidelidade
            </button>
            <button
              onClick={() => onNavigate('subscription')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                currentPage === 'subscription'
                  ? 'bg-magic-gold text-magic-black shadow-md shadow-magic-gold/50'
                  : 'text-magic-yellow hover:bg-magic-gold/10'
              }`}
            >
              Assinatura
            </button>
            {isAdmin && (
              <button
                onClick={() => onNavigate('admin')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                  currentPage === 'admin'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-red-500 hover:bg-red-500/10'
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-semibold text-magic-gold">{profile?.full_name || profile?.email}</p>
                  <p className="text-xs text-magic-yellow">{isAdmin ? 'Administrador' : 'Cliente'}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium shadow-md"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('login')}
                  className="flex items-center gap-2 px-4 py-2 bg-magic-gold hover:bg-magic-yellow text-magic-black rounded-lg transition-colors font-medium shadow-md shadow-magic-gold/50"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Entrar</span>
                </button>
                <a
                  href="tel:+351912345678"
                  className="flex items-center gap-2 px-4 py-2 bg-magic-gold/20 hover:bg-magic-gold/30 text-magic-gold rounded-lg transition-colors font-medium border border-magic-gold/30"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </>
            )}
          </div>
        </div>

        <nav className="md:hidden flex items-center gap-2 pb-4 overflow-x-auto">
          <button
            onClick={() => onNavigate('home')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
              currentPage === 'home'
                ? 'bg-magic-gold text-magic-black shadow-md'
                : 'text-magic-yellow hover:bg-magic-gold/10'
            }`}
          >
            Início
          </button>
          <button
            onClick={() => onNavigate('booking')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
              currentPage === 'booking'
                ? 'bg-magic-gold text-magic-black shadow-md'
                : 'text-magic-yellow hover:bg-magic-gold/10'
            }`}
          >
            Serviços
          </button>
          <button
            onClick={() => onNavigate('loyalty')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
              currentPage === 'loyalty'
                ? 'bg-magic-gold text-magic-black shadow-md'
                : 'text-magic-yellow hover:bg-magic-gold/10'
            }`}
          >
            Fidelidade
          </button>
          <button
            onClick={() => onNavigate('subscription')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
              currentPage === 'subscription'
                ? 'bg-magic-gold text-magic-black shadow-md'
                : 'text-magic-yellow hover:bg-magic-gold/10'
            }`}
          >
            Assinatura
          </button>
          {isAdmin && (
            <button
              onClick={() => onNavigate('admin')}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                currentPage === 'admin'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'text-red-500 hover:bg-red-500/10'
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
