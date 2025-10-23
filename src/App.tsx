import { useState } from 'react';
import { Header } from './components/Layout/Header';
import { HomePage } from './components/Home/HomePage';
import { BookingCalendar } from './components/Booking/BookingCalendar';
import { LoyaltyInfo } from './components/Loyalty/LoyaltyInfo';
import { SubscriptionPage } from './components/Subscription/SubscriptionPage';
import { LoginForm } from './components/Auth/LoginForm';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { AdminCalendar } from './components/Admin/AdminCalendar';
import { useAuth } from './contexts/AuthContext';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-sky-50">
        <div className="text-xl text-gray-600">A carregar...</div>
      </div>
    );
  }

  const renderPage = () => {
    if (!user && currentPage !== 'login') {
      return <LoginForm />;
    }

    if (isAdmin && (currentPage === 'admin' || currentPage === 'admin-calendar')) {
      if (currentPage === 'admin-calendar') {
        return <AdminCalendar onNavigate={setCurrentPage} />;
      }
      return <AdminDashboard onNavigate={setCurrentPage} />;
    }

    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'booking':
        return <BookingCalendar />;
      case 'loyalty':
        return <LoyaltyInfo />;
      case 'subscription':
        return <SubscriptionPage />;
      case 'login':
        return <LoginForm />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-sky-50">
      <Header onNavigate={setCurrentPage} currentPage={currentPage} />
      <main className="px-4 sm:px-6 lg:px-8 py-12">
        {renderPage()}
      </main>
      <footer className="bg-gray-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            &copy; 2025 Doctor Barber Shop. Sistema inteligente de marcações 24/7.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
