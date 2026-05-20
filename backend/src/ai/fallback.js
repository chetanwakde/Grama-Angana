/**
 * Rule-based fallback parser — used when Gemini is unavailable or times out
 */
export const fallbackParser = {
  parseBookingIntent(query) {
    const q = query.toLowerCase();
    const today = new Date();

    // Date extraction
    let date = null;
    const dateMatch = query.match(/(\d{4}-\d{2}-\d{2})/);
    if (dateMatch) date = dateMatch[1];
    else if (q.includes('tomorrow')) {
      const d = new Date(today);
      d.setDate(d.getDate() + 1);
      date = d.toISOString().split('T')[0];
    } else if (q.includes('sunday')) {
      const d = new Date(today);
      d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
      date = d.toISOString().split('T')[0];
    } else if (q.includes('saturday')) {
      const d = new Date(today);
      d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
      date = d.toISOString().split('T')[0];
    }

    // Time extraction
    const timeMatch = query.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
    let start_time = '09:00';
    if (timeMatch) {
      let h = parseInt(timeMatch[1]);
      const m = timeMatch[2] || '00';
      if (timeMatch[3]?.toLowerCase() === 'pm' && h < 12) h += 12;
      start_time = `${String(h).padStart(2, '0')}:${m}`;
    }
    const [sh, sm] = start_time.split(':').map(Number);
    const end_time = `${String(sh + 3).padStart(2, '0')}:${String(sm).padStart(2, '0')}`;

    // Intent detection
    let intent = 'unknown';
    if (q.includes('book') || q.includes('reserve') || q.includes('bana')) intent = 'book_hall';
    else if (q.includes('free') || q.includes('available') || q.includes('check')) intent = 'check_availability';
    else if (q.includes('key') || q.includes('holder')) intent = 'who_has_key';
    else if (q.includes('event') || q.includes('camp')) intent = 'list_events';

    // Event name
    const sportKeywords = ['cricket', 'football', 'volleyball', 'yoga', 'meeting', 'training'];
    const event_name = sportKeywords.find((k) => q.includes(k)) ?? 'Community Event';

    return {
      intent,
      event_name,
      date,
      start_time,
      end_time,
      attendee_count: null,
      language_detected: 'en',
      confidence: 0.5,
      confirmation_message_en: `Booking request for "${event_name}" on ${date || 'the selected date'} has been prepared.`,
    };
  },
};
