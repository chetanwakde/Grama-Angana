import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Hammer, Plus, TrendingUp, HandCoins, Info, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

const MaintenanceItem = ({ item }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showPledge, setShowPledge] = useState(false);
  const [amount, setAmount] = useState('500');
  const [success, setSuccess] = useState(false);
  
  // Use pledged_amount or pledged (fallback for schema variations)
  const currentPledged = parseFloat(item.pledged_amount || item.pledged || 0);
  const targetCost = parseFloat(item.estimated_cost || item.target || 8000);
  const percent = Math.min(100, (currentPledged / targetCost) * 100);

  const pledgeMutation = useMutation({
    mutationFn: async (amt) => {
      const res = await api.post(`/maintenance/${item.id}/pledge`, { amount: parseInt(amt) });
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['maintenance']);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setShowPledge(false);
      }, 2000);
    }
  });

  return (
    <div className="glass-card p-5 flex flex-col gap-4 border-l-4 border-l-secondary-500 overflow-hidden">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <h4 className="font-bold text-earth-900 text-lg">{item.title}</h4>
          <p className="text-xs text-earth-500 font-medium">
            Reported by <span className="text-earth-700 font-bold">{item.reporter?.name || 'Panchayat Admin'}</span>
          </p>
        </div>
        <div className="bg-secondary-50 text-secondary-600 p-2 rounded-lg">
          <Hammer size={18} />
        </div>
      </div>

      <p className="text-sm text-earth-600 leading-relaxed font-medium">
        {item.description || 'Village infrastructure maintenance.'}
      </p>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs font-bold uppercase">
          <span className="text-secondary-600 font-bold">Funded: ₹{currentPledged}</span>
          <span className="text-earth-400">Target: ₹{targetCost}</span>
        </div>
        <div className="w-full bg-earth-100 h-3 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            className={`h-full ${percent >= 100 ? 'bg-primary-500' : 'bg-secondary-500'}`}
          />
        </div>
      </div>

      <div className="flex gap-3">
        {success ? (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex-1 bg-primary-100 text-primary-700 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={18} />
            Pledge Confirmed!
          </motion.div>
        ) : (
          <>
            <button 
              onClick={() => setShowPledge(!showPledge)}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${showPledge ? 'bg-earth-100 text-earth-600' : 'bg-secondary-500 text-white shadow-lg shadow-secondary-500/20'}`}
            >
              {showPledge ? 'Back' : 'Pledge Support'}
            </button>
            <button className="p-3 border border-earth-200 rounded-xl text-earth-400 hover:text-earth-600">
              <TrendingUp size={20} />
            </button>
          </>
        )}
      </div>

      <AnimatePresence>
        {showPledge && !success && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex flex-col gap-4 pt-4 border-t border-earth-100"
          >
            <div className="grid grid-cols-4 gap-2">
              {['100', '500', '1000', '2000'].map(amt => (
                <button 
                  key={amt}
                  onClick={() => setAmount(amt)}
                  className={`py-3 rounded-xl text-xs font-bold border transition-all ${amount === amt ? 'bg-secondary-100 border-secondary-500 text-secondary-700' : 'bg-white border-earth-200 text-earth-500'}`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
            <button 
              disabled={pledgeMutation.isLoading}
              onClick={() => pledgeMutation.mutate(amount)}
              className="btn-primary py-3 text-lg bg-primary-600 shadow-xl shadow-primary-600/30 active:scale-95 transition-transform"
            >
              {pledgeMutation.isLoading ? 'Processing...' : `Confirm ₹${amount} Pledge`}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MaintenanceJar = () => {
  const { t } = useTranslation();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['maintenance'],
    queryFn: async () => {
      const res = await api.get('/maintenance');
      return res.data;
    }
  });

  const totalImpact = items.reduce((acc, item) => acc + parseFloat(item.pledged_amount || item.pledged || 0), 0);

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-20">
      <header className="flex justify-between items-center px-1">
        <div>
          <h2 className="text-2xl font-bold text-earth-900">{t('maintenance.title')}</h2>
          <p className="text-earth-500 text-sm font-medium">Community repairs, together.</p>
        </div>
        <button className="bg-primary-100 text-primary-600 p-3 rounded-2xl">
          <Plus size={24} />
        </button>
      </header>

      <section className="bg-primary-600 p-6 rounded-[2.5rem] text-white flex flex-col gap-4 shadow-2xl shadow-primary-600/30 mx-1">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
            <HandCoins size={32} />
          </div>
          <div>
            <p className="text-primary-100 text-xs font-bold uppercase tracking-widest">Total Community Pledges</p>
            <p className="text-4xl font-black">₹{totalImpact.toLocaleString()}</p>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4 px-1">
        <h3 className="text-lg font-black text-earth-900">Active Repairs</h3>
        {isLoading ? (
          <div className="py-20 flex flex-col items-center gap-4">
             <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
             <p className="text-earth-400 font-bold text-sm">Loading repairs...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card p-12 text-center text-earth-400 font-bold">No active maintenance items.</div>
        ) : (
          items.map(item => (
            <MaintenanceItem key={item.id} item={item} />
          ))
        )}
      </div>
    </div>
  );
};

export default MaintenanceJar;
