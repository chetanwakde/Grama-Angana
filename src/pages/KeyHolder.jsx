import React from 'react';
import { useTranslation } from 'react-i18next';
import { User, Phone, MessageSquare, Shield, Clock, MapPin, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';

const KeyHolderPage = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const displayName = user?.name || user?.email?.split('@')[0] || 'Key Holder';
  const displayPhone = user?.phone || user?.mobile || '—';
  const displayEmail = user?.email || '—';

  const handleCall = () => {
    if (displayPhone && displayPhone !== '—') {
      window.open(`tel:${displayPhone}`);
    }
  };

  const handleWhatsApp = () => {
    if (displayPhone && displayPhone !== '—') {
      const clean = displayPhone.replace(/\D/g, '');
      window.open(`https://wa.me/${clean}`);
    }
  };

  // Generate initials avatar
  const initials = displayName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-20">
      <header>
        <h2 className="text-2xl font-bold text-earth-900">{t('common.keyholder')}</h2>
        <p className="text-earth-500 text-sm font-medium">Responsible for access today.</p>
      </header>

      <section className="glass-card p-8 flex flex-col items-center gap-6 border-t-8 border-t-primary-600">
        {/* Avatar with initials instead of external photo */}
        <div className="relative">
          <div className="w-32 h-32 rounded-full bg-primary-100 border-4 border-white shadow-xl flex items-center justify-center">
            <span className="text-primary-700 font-black text-4xl tracking-tight">{initials}</span>
          </div>
          <div className="absolute bottom-1 right-1 bg-primary-600 text-white p-2 rounded-full border-4 border-white">
            <Shield size={20} />
          </div>
        </div>

        <div className="text-center">
          <h3 className="text-2xl font-bold text-earth-900">{displayName}</h3>
          <p className="text-primary-600 font-bold uppercase text-xs tracking-widest mt-1">Authorized Key Holder</p>
        </div>

        <div className="grid grid-cols-2 w-full gap-4">
          <button
            onClick={handleCall}
            className="flex flex-col items-center gap-2 p-4 bg-earth-50 rounded-2xl hover:bg-earth-100 transition-colors"
          >
            <div className="p-3 bg-green-100 text-green-600 rounded-xl">
              <Phone size={24} />
            </div>
            <span className="text-xs font-bold text-earth-900 uppercase">Call</span>
          </button>
          <button
            onClick={handleWhatsApp}
            className="flex flex-col items-center gap-2 p-4 bg-earth-50 rounded-2xl hover:bg-earth-100 transition-colors"
          >
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
              <MessageSquare size={24} />
            </div>
            <span className="text-xs font-bold text-earth-900 uppercase">WhatsApp</span>
          </button>
        </div>

        <div className="w-full space-y-4 pt-4 border-t border-earth-100">
          <div className="flex items-center gap-4">
            <div className="text-primary-600"><Phone size={20} /></div>
            <div>
              <p className="text-[10px] font-bold text-earth-400 uppercase tracking-tighter">Phone</p>
              <p className="text-sm font-bold text-earth-900">{displayPhone}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-primary-600"><Mail size={20} /></div>
            <div>
              <p className="text-[10px] font-bold text-earth-400 uppercase tracking-tighter">Email</p>
              <p className="text-sm font-bold text-earth-900">{displayEmail}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-primary-600"><Clock size={20} /></div>
            <div>
              <p className="text-[10px] font-bold text-earth-400 uppercase tracking-tighter">Availability</p>
              <p className="text-sm font-bold text-earth-900">08:00 AM - 08:00 PM</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-primary-600"><MapPin size={20} /></div>
            <div>
              <p className="text-[10px] font-bold text-earth-400 uppercase tracking-tighter">Current Location</p>
              <p className="text-sm font-bold text-earth-900">Near Panchayat Office, Basavakalyan</p>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card p-6">
        <h4 className="font-bold text-earth-900 mb-4">Upcoming Schedule</h4>
        <div className="space-y-4">
          {[
            { date: 'Tomorrow', name: 'Sita Devi', color: 'bg-orange-500' },
            { date: 'Thursday', name: 'Mahesh Kumar', color: 'bg-primary-500' }
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-sm font-medium text-earth-500">{item.date}</span>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-earth-900">{item.name}</span>
                <div className={`w-2 h-2 rounded-full ${item.color}`} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default KeyHolderPage;
