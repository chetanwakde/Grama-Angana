export const PROMPTS = {
  bookingIntent: (query, lang = 'en') => `
You are a booking assistant for Grama-Angana, a community hall management system in rural India.
User query (language: ${lang}): "${query}"

Extract structured booking intent. Reply ONLY with valid JSON, no explanation:
{
  "intent": "book_hall" | "check_availability" | "who_has_key" | "list_events" | "add_maintenance" | "unknown",
  "event_name": "string or null",
  "date": "YYYY-MM-DD or null",
  "start_time": "HH:MM or null",
  "end_time": "HH:MM or null",
  "attendee_count": number | null,
  "language_detected": "en" | "kn" | "hi",
  "confidence": 0.0-1.0,
  "confirmation_message_${lang}": "friendly confirmation in ${lang === 'kn' ? 'Kannada' : 'English'}"
}

Rules:
- Sunday cricket → event_name: "Cricket", check for Sunday date
- If time not specified, default start_time: "09:00", end_time: "12:00"
- If date is relative (tomorrow, next Sunday), resolve to YYYY-MM-DD from today ${new Date().toISOString().split('T')[0]}
`,

  eventSummary: (event) => `
Write a short, friendly 2-sentence community announcement in simple English for this event:
Title: ${event.title}
Organiser: ${event.organiser || 'Community'}
Date: ${event.event_date}
Description: ${event.description || ''}

Keep it warm, inclusive, and under 60 words. No markdown, plain text only.
`,

  maintenancePriority: (items) => `
Rank these maintenance items from most to least urgent for a community hall in rural India.
Items: ${JSON.stringify(items.map((i) => ({ id: i.id, title: i.title, votes: i.urgency_score })))}
Consider: safety hazards first, then comfort, then aesthetics.
Reply ONLY with JSON array of IDs in priority order: ["id1","id2",...]
`,
};
