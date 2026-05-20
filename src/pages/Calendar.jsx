import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Info, Clock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, parseISO, setHours, setMinutes } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

const CalendarPage = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showBookingModal, setShowBookingModal] = useState(false);
  
  // Form State
  const [eventName, setEventName] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('13:00');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const HALL_ID = '11111111-1111-1111-1111-111111111111';

  const { data: bookingData, isLoading } = useQuery({
    queryKey: ['bookings', HALL_ID, format(currentDate, 'yyyy-MM')],
    queryFn: async () => {
      const res = await api.get(`/calendar/${HALL_ID}/${format(currentDate, 'yyyy')}/${format(currentDate, 'MM')}`);
      return res.slots || {};
    }
  });

  const bookingMutation = useMutation({
    mutationFn: (newBooking) => api.post('/bookings', newBooking),
    onSuccess: () => {
      queryClient.invalidateQueries(['bookings']);
      setSuccess(true);
      setTimeout(() => {
        setShowBookingModal(false);
        setSuccess(false);
        setEventName('');
      }, 2000);
    },
    onError: (err) => {
      setError(err.error || 'Conflict or server error');
    }
  });

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    
    const start = new Date(selectedDate);
    const [sH, sM] = startTime.split(':');
    start.setHours(parseInt(sH), parseInt(sM));

    const end = new Date(selectedDate);
    const [eH, eM] = endTime.split(':');
    end.setHours(parseInt(eH), parseInt(eM));

    bookingMutation.mutate({
      hall_id: HALL_ID,
      event_name: eventName,
      start_time: start.toISOString(),
      end_time: end.toISOString()
    });
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getStatusColor = (date) => {
    if (!isSameMonth(date, monthStart)) return 'bg-transparent text-earth-200 border-transparent cursor-default';
    const dayKey = format(date, 'yyyy-MM-dd');
    const hasBooking = bookingData?.[dayKey]?.length > 0;
    if (hasBooking) return 'bg-red-100 text-red-600 border-red-200';
    return 'bg-green-100 text-green-600 border-green-200';
  };

  const selectedDaySlots = bookingData?.[format(selectedDate, 'yyyy-MM-dd')] || [];

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-20">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-earth-900">{t('common.calendar')}</h2>
        <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-earth-100 shadow-premium">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-earth-50 rounded-full transition-colors">
            <ChevronLeft size={20} />
          </button>
          <span className="font-bold text-earth-900 text-lg">{format(currentDate, 'MMMM yyyy')}</span>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-earth-50 rounded-full transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </header>

      <section className="grid grid-cols-7 gap-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="text-center text-[10px] font-bold text-earth-400 uppercase py-1">{d}</div>
        ))}
        {days.map((day, i) => (
          <motion.button
            key={day.toString()}
            whileTap={isSameMonth(day, monthStart) ? { scale: 0.9 } : {}}
            onClick={() => isSameMonth(day, monthStart) && setSelectedDate(day)}
            className={`
              h-11 rounded-xl flex items-center justify-center text-sm font-bold border transition-all
              ${isSameDay(day, selectedDate) ? 'ring-2 ring-primary-500 scale-105 z-10' : ''}
              ${getStatusColor(day)}
            `}
          >
            {format(day, 'd')}
          </motion.button>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-earth-900">Events on {format(selectedDate, 'do MMM')}</h3>
          <div className="flex gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <span className="text-[10px] font-bold text-earth-500 uppercase">Free</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="text-[10px] font-bold text-earth-500 uppercase">Booked</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {selectedDaySlots.length === 0 ? (
            <div className="glass-card p-6 border-dashed border-2 flex flex-col items-center gap-2">
              <Clock className="text-earth-300" size={32} />
              <p className="text-earth-500 font-medium">No bookings yet for this day.</p>
              <button 
                onClick={() => setShowBookingModal(true)}
                className="text-primary-600 font-bold text-sm"
              >
                Request First Booking
              </button>
            </div>
          ) : (
            selectedDaySlots.map(slot => (
              <div key={slot.id} className="glass-card p-4 border-l-4 border-l-red-500 flex justify-between items-center">
                <div>
                  <p className="font-bold text-earth-900">{slot.event_name}</p>
                  <p className="text-xs text-earth-500 font-medium">
                    {format(parseISO(slot.start_time), 'hh:mm a')} - {format(parseISO(slot.end_time), 'hh:mm a')}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${slot.status === 'approved' ? 'bg-primary-100 text-primary-700' : 'bg-earth-100 text-earth-600'}`}>
                  {slot.status}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <button 
        onClick={() => setShowBookingModal(true)}
        className="fixed bottom-28 right-6 bg-primary-600 text-white p-4 rounded-full shadow-2xl active:scale-90 transition-all z-40"
      >
        <Plus size={24} />
      </button>

      <AnimatePresence>
        {showBookingModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end"
          >
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full rounded-t-[32px] p-8 pb-12 shadow-2xl"
            >
              <div className="w-12 h-1.5 bg-earth-200 rounded-full mx-auto mb-8" />
              
              {success ? (
                <div className="py-12 flex flex-col items-center gap-4 text-center">
                  <div className="p-4 bg-primary-100 rounded-full text-primary-600">
                    <CheckCircle2 size={48} />
                  </div>
                  <h3 className="text-2xl font-bold text-earth-900">Request Sent!</h3>
                  <p className="text-earth-500">Your booking request is being reviewed.</p>
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-bold text-earth-900 mb-6">{t('booking.request')}</h3>
                  <form onSubmit={handleBooking} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-earth-500 uppercase ml-1">{t('booking.eventName')}</label>
                      <input 
                        type="text" 
                        required
                        className="input-field" 
                        placeholder="e.g. Wedding, Meeting" 
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-earth-500 uppercase ml-1">{t('booking.startTime')}</label>
                        <input 
                          type="time" 
                          required
                          className="input-field" 
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-earth-500 uppercase ml-1">{t('booking.endTime')}</label>
                        <input 
                          type="time" 
                          required
                          className="input-field" 
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                        />
                      </div>
                    </div>
                    
                    {error && <p className="text-red-500 text-xs font-bold px-1">{error}</p>}
                    
                    <button 
                      type="submit"
                      disabled={bookingMutation.isLoading}
                      className="btn-primary mt-4 w-full text-lg"
                    >
                      {bookingMutation.isLoading ? 'Processing...' : 'Confirm Request'}
                    </button>
                    <button 
                      type="button"
                      onClick={() => setShowBookingModal(false)}
                      className="text-earth-400 font-bold text-sm text-center py-2"
                    >
                      {t('common.cancel')}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarPage;
