import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Users, Hammer, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="glass-card p-4 flex flex-col gap-2">
    <div className={`p-2 rounded-lg w-fit ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <span className="text-earth-500 text-sm font-medium">{label}</span>
    <span className="text-2xl font-bold text-earth-900">{value}</span>
  </div>
);

const HomePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <header>
        <h2 className="text-3xl font-bold text-earth-900 leading-tight">
          {t('common.welcome')}
        </h2>
        <p className="text-earth-500 mt-2 font-medium">
          Transforming rural halls into hubs of activity.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={Calendar} 
          label="Bookings Today" 
          value="4" 
          color="bg-primary-500" 
        />
        <StatCard 
          icon={Hammer} 
          label="Repairs Needed" 
          value="12" 
          color="bg-secondary-500" 
        />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-earth-900">Featured Events</h3>
          <button onClick={() => navigate('/events')} className="text-primary-600 font-semibold text-sm hover:underline transition-all">View All</button>
        </div>
        
        <div className="flex flex-col gap-3">
          {[1, 2].map((i) => (
            <motion.div 
              key={i}
              whileTap={{ scale: 0.98 }}
              className="glass-card p-4 flex gap-4 items-center"
            >
              <div className="bg-primary-100 p-3 rounded-xl flex flex-col items-center min-w-[60px]">
                <span className="text-primary-700 font-bold text-lg">15</span>
                <span className="text-primary-600 text-xs font-bold uppercase">May</span>
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="font-bold text-earth-900">Digital Literacy Camp</h4>
                <p className="text-xs text-earth-500 font-medium">10:00 AM • Gram Panchayat Bhavan</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="glass-card bg-primary-600 p-6 flex flex-col gap-3">
        <h3 className="text-white text-lg font-bold">Maintenance Jar</h3>
        <p className="text-primary-100 text-sm leading-relaxed">
          Support local repairs. Every pledge helps keep our community hall safe and clean.
        </p>
        <div className="w-full bg-primary-700 rounded-full h-3 overflow-hidden">
          <div className="bg-white h-full" style={{ width: '65%' }}></div>
        </div>
        <div className="flex justify-between text-xs text-primary-50 font-bold uppercase">
          <span>₹12,400 Pledged</span>
          <span>Target ₹20,000</span>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
