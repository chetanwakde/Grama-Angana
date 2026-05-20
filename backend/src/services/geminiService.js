import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

export const geminiService = {
  async chat(message, history = []) {
    // Fetch context: Current bookings for the next 30 days
    const { data: bookings } = await supabaseAdmin
      .from('bookings')
      .select('event_name, start_time, end_time')
      .gte('start_time', new Date().toISOString())
      .in('status', ['pending', 'approved']);

    const bookingsContext = bookings?.map(b => 
      `${b.event_name}: ${new Date(b.start_time).toLocaleString()}`
    ).join(', ') || 'No current bookings.';

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const systemPrompt = `
      You are the Grama-Angana Assistant, for a village hall platform in Bidar.
      Current Date: ${new Date().toLocaleDateString()}
      Existing Bookings: ${bookingsContext}
      
      Your goal is to help users find free slots and book halls. 
      If a user asks about availability, check the "Existing Bookings" above.
      If they want to book, tell them you've prepared the request.
      Keep it brief and use English/Kannada mixed if appropriate (e.g. "Namaskara").
    `;

    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "Understood. I have access to the current schedule. Namaskara!" }] },
        ...history
      ],
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    return response.text();
  },

  async parseBooking(text) {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
      Extract booking details from this text: "${text}".
      Return a JSON object with:
      - eventName (string)
      - startTime (ISO string)
      - endTime (ISO string)
      - purpose (string)
      - attendeeCount (number)
      
      Current Year: 2026. If date is ambiguous, use upcoming month.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return JSON.parse(response.text());
  }
};
