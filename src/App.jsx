import React, { useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Home as HomeIcon, Calendar, ClipboardList, Megaphone, Bot, User, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from './store/authStore';
import HomePage from './pages/Home';
import CalendarPage from './pages/Calendar';
import MaintenanceJar from './pages/MaintenanceJar';
import EventBoard from './pages/EventBoard';
import AIPage from './pages/AI';
import KeyHolderPage from './pages/KeyHolder';
import Login from './pages/Auth/Login';
import { useTranslation } from 'react-i18next';

const App = () => {
  const { user, checkAuth, loading } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { logout } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const navItems = [
    { icon: HomeIcon, label: t('common.home'), path: '/' },
    { icon: Calendar, label: t('common.calendar'), path: '/calendar' },
    { icon: Bot, label: 'AI', path: '/ai' },
    { icon: ClipboardList, label: t('common.maintenance'), path: '/maintenance' },
    { icon: Megaphone, label: t('common.events'), path: '/events' },
  ];

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-earth-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary-600"></div>
      </div>
    );
  }

  if (!user && location.pathname !== '/login') {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-earth-100 flex justify-center overflow-x-hidden">
      {/* Desktop Background Decorations */}
      <div className="fixed inset-0 pointer-events-none opacity-20 overflow-hidden hidden lg:block">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-200 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary-200 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative w-full max-w-md md:max-w-lg lg:max-w-xl bg-white min-h-screen shadow-2xl flex flex-col">
        {/* Header */}
        <header className="fixed top-0 w-full max-w-md md:max-w-lg lg:max-w-xl bg-white/80 backdrop-blur-lg z-50 px-6 py-4 safe-top flex justify-between items-center border-b border-earth-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-lg">G</span>
            </div>
            <h1 className="text-xl font-black text-earth-900 tracking-tight">Grama-Angana</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/keyholder')} className="p-2.5 bg-earth-50 rounded-xl hover:bg-earth-100 transition-colors">
              <User size={20} className="text-earth-600" />
            </button>
            <button onClick={() => logout()} className="p-2.5 bg-red-50 rounded-xl hover:bg-red-100 transition-colors">
              <LogOut size={20} className="text-red-600" />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-6 pt-24 pb-32">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<HomePage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/maintenance" element={<MaintenanceJar />} />
            <Route path="/events" element={<EventBoard />} />
            <Route path="/ai" element={<AIPage />} />
            <Route path="/keyholder" element={<KeyHolderPage />} />
          </Routes>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 w-full max-w-md md:max-w-lg lg:max-w-xl bg-white/90 backdrop-blur-xl border-t border-earth-100 px-6 pt-3 pb-8 safe-bottom flex justify-between items-center z-50">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="flex flex-col items-center gap-1 group"
              >
                <div className={`p-2 rounded-2xl transition-all duration-300 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30' : 'text-earth-400 group-active:scale-90'}`}>
                  <item.icon size={isActive ? 22 : 24} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] font-black uppercase tracking-tighter transition-all ${isActive ? 'text-primary-600' : 'text-earth-400 opacity-0 group-hover:opacity-100'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default App;
