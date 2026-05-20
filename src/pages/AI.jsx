import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Bot, User, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`;

const SYSTEM_PROMPT = `You are a helpful assistant for "Grama-Angana", a community hall management app for rural Indian villages in Bidar district, Karnataka.

You help users with:
- Booking the community hall for events (weddings, functions, meetings, puja, etc.)
- Checking hall availability and schedules
- Maintenance requests and repair reporting
- Village events and upcoming activities
- The Maintenance Jar fundraising feature
- Key holder information and hall access

Always be friendly, warm, and community-oriented. Keep answers short and practical.
You can respond in Kannada, Hindi, English, or whichever language the user writes in.
If someone writes in Kannada, reply in Kannada. If Hindi, reply in Hindi.`;

const ChatBubble = ({ message, isBot }) => (
  <motion.div
    initial={{ opacity: 0, y: 10, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-4`}
  >
    <div className={`flex gap-3 max-w-[85%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        isBot ? 'bg-primary-100 text-primary-600' : 'bg-earth-200 text-earth-600'
      }`}>
        {isBot ? <Bot size={18} /> : <User size={18} />}
      </div>
      <div className={`p-4 rounded-2xl text-sm font-medium leading-relaxed shadow-sm whitespace-pre-wrap ${
        isBot
          ? 'bg-white text-earth-900 rounded-tl-none'
          : 'bg-primary-600 text-white rounded-tr-none'
      }`}>
        {message}
      </div>
    </div>
  </motion.div>
);

const AIAssistant = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Namaskara! 🙏 I'm your Grama-Angana assistant. Ask me about hall bookings, events, maintenance, or anything else!" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  // Gemini-format conversation history
  const history = useRef([]);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsTyping(true);

    // Add user message to history
    history.current.push({ role: 'user', parts: [{ text: userText }] });

    try {
      // Build contents: inject system context as first turn if no history yet
      const contents = history.current.length === 1
        ? [
            { role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\nUser: ' + userText }] }
          ]
        : [
            { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
            { role: 'model', parts: [{ text: 'Understood! I am your Grama-Angana assistant.' }] },
            ...history.current
          ];

      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 512 },
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!replyText) throw new Error('Empty response');

      // Add model reply to history
      history.current.push({ role: 'model', parts: [{ text: replyText }] });
      // Keep history bounded to last 20 turns
      if (history.current.length > 20) {
        history.current = history.current.slice(-20);
      }

      setMessages(prev => [...prev, { role: 'assistant', text: replyText }]);
    } catch (error) {
      console.error('Gemini error:', error);
      const msg = error.message?.includes('429')
        ? '⏳ Quota limit reached. Please try again in a minute.'
        : error.message?.includes('API_KEY')
        ? '❌ Invalid API key.'
        : `Sorry, something went wrong. Please try again.`;
      history.current.pop(); // remove the failed user message
      setMessages(prev => [...prev, { role: 'assistant', text: msg }]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] animate-fade-in">
      <header className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-primary-100 rounded-xl text-primary-600">
          <Sparkles size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-earth-900">Multilingual Assistant</h2>
          <p className="text-earth-500 text-xs font-bold uppercase tracking-wider">Powered by Gemini AI</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-1">
        {messages.map((m, i) => (
          <ChatBubble key={i} message={m.text} isBot={m.role === 'assistant'} />
        ))}
        {isTyping && (
          <div className="flex justify-start mb-4">
            <div className="flex gap-3 items-center">
              <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0">
                <Bot size={18} />
              </div>
              <div className="flex gap-1 p-4 bg-white rounded-2xl rounded-tl-none shadow-sm">
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-primary-400 rounded-full" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-primary-400 rounded-full" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-primary-400 rounded-full" />
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSend} className="mt-4 flex gap-2">
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            className="input-field pr-12 shadow-premium"
            placeholder="Ask about bookings, events..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-earth-400 hover:text-primary-600 transition-colors"
          >
            <Mic size={20} />
          </button>
        </div>
        <button
          type="submit"
          disabled={isTyping || !input.trim()}
          className="bg-primary-600 text-white p-4 rounded-xl shadow-lg active:scale-90 transition-all disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default AIAssistant;
