import React from 'react';
import { useTranslation } from 'react-i18next';
import { Megaphone, Calendar, MapPin, Clock, Search, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { format, parseISO } from 'date-fns';

const EventCard = ({ event }) => (
  <div className="glass-card p-5 flex flex-col gap-4">
    <div className="flex justify-between items-start">
      <div className="flex flex-col gap-1">
        <h4 className="font-bold text-earth-900 text-lg leading-tight">{event.event_name}</h4>
        <div className="flex items-center gap-2 text-earth-500 text-xs font-bold uppercase tracking-wider">
          <span className="text-primary-600">{event.user?.name || 'Community'}</span>
          <span>•</span>
          <span>{event.hall?.name || 'Village Hall'}</span>
        </div>
      </div>
      <div className="bg-primary-50 text-primary-600 p-2 rounded-xl">
        <Megaphone size={20} />
      </div>
    </div>

    <div className="grid grid-cols-2 gap-3">
      <div className="flex items-center gap-2 text-earth-600 text-sm font-medium">
        <Calendar size={16} className="text-primary-500" />
        {format(parseISO(event.start_time), 'MMM do, yyyy')}
      </div>
      <div className="flex items-center gap-2 text-earth-600 text-sm font-medium">
        <Clock size={16} className="text-primary-500" />
        {format(parseISO(event.start_time), 'hh:mm a')}
      </div>
    </div>

    <div className="bg-earth-50 p-4 rounded-xl">
      <p className="text-earth-600 text-sm leading-relaxed font-medium">
        {event.purpose || 'Community gathering at the village hall. All residents are welcome to attend and participate.'}
      </p>
      <div className="mt-3 pt-3 border-t border-earth-200 flex items-center justify-between">
        <span className="text-[10px] font-bold text-earth-400 uppercase">Verified Booking</span>
        <button className="text-primary-600 text-xs font-bold">Details →</button>
      </div>
    </div>
  </div>
);

const EventBoard = () => {
  const { t } = useTranslation();
  
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await api.get('/bookings?status=approved');
      return res.data;
    }
  });

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-20">
      <header className="flex flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold text-earth-900">{t('common.events')}</h2>
          <p className="text-earth-500 text-sm font-medium">Stay updated with village activities.</p>
        </div>
        
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-earth-400" size={18} />
            <input type="text" className="input-field pl-11 py-2 text-sm" placeholder="Search events..." />
          </div>
          <button className="p-3 glass-card border-earth-200 text-earth-600">
            <Filter size={20} />
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-4">
        {isLoading ? (
          <div className="py-12 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>
        ) : events.length === 0 ? (
          <div className="glass-card p-12 text-center text-earth-400 font-medium">No upcoming public events.</div>
        ) : (
          events.map(event => (
            <EventCard key={event.id} event={event} />
          ))
        )}
      </div>
    </div>
  );
};

export default EventBoard;
