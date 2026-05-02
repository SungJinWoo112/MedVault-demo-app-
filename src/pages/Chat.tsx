import { useState, useRef, useEffect } from 'react';
import { healthChatService } from '../services/ai_service';
import { Send, Bot, User, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function Chat() {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: "Hello! I'm your HealthGuard AI Assistant. I can help you understand medical terms, explain your reports, or give general health advice. How can I assist you today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await healthChatService.getHealthAdvice(userMessage, history);
      setMessages(prev => [...prev, { role: 'assistant', content: response || "I'm sorry, I couldn't process that. Please try again." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "I encountered an error. Please check your connection or try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-120px)] flex flex-col p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-serif text-white tracking-tight">Health Intelligence</h1>
        <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold mt-2">Private Context • Gemini Pro 1.5</p>
      </div>

      <div className="flex-1 bg-bg-card border border-border-subtle rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
              <div className="w-16 h-16 bg-white/5 rounded-[2rem] flex items-center justify-center text-emerald-500 mb-6 shadow-xl border border-white/10">
                <Bot size={32} />
              </div>
              <h3 className="font-serif text-xl text-white italic">Initialize consultation?</h3>
              <p className="text-sm text-slate-500 mt-4 max-w-xs leading-relaxed">
                "Explain my recent blood test results like a specialist would."
              </p>
            </div>
          ) : (
            messages.map((message, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-6 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border border-border-muted shadow-lg ${
                  message.role === 'user' ? 'bg-white text-black' : 'bg-emerald-600 text-white'
                }`}>
                  {message.role === 'user' ? <User size={18} /> : <Sparkles size={18} />}
                </div>
                <div className={`max-w-[80%] p-6 rounded-[2rem] shadow-xl ${
                  message.role === 'user' 
                    ? 'bg-white/5 text-white border border-white/5 rounded-tr-none' 
                    : 'bg-emerald-950/20 text-slate-200 border border-emerald-900/20 rounded-tl-none'
                }`}>
                  <div className="markdown-body font-sans leading-relaxed">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            ))
          )}
          {loading && (
            <div className="flex gap-6">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center shrink-0 animate-pulse">
                <Sparkles size={18} className="text-white" />
              </div>
              <div className="bg-emerald-950/20 border border-emerald-900/20 p-6 rounded-[2rem] rounded-tl-none">
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce" />
                  <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.1s]" />
                  <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.2s]" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-8 bg-black/40 border-t border-border-subtle">
          <form 
            onSubmit={handleSend}
            className="relative"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query health records or ask medical questions..."
              className="w-full bg-white/5 border border-white/10 text-white pl-6 pr-24 py-5 rounded-2xl focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans text-sm placeholder-slate-600"
            />
            <button
              id="chat-send"
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-2 top-2 bottom-2 px-6 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 disabled:opacity-30 flex items-center gap-2"
            >
              <Send size={14} />
              <span>Dispatch</span>
            </button>
          </form>
          <div className="mt-4 flex justify-center gap-6">
             <p className="text-[10px] text-slate-700 tracking-tighter uppercase font-bold">End-to-End Encrypted Session</p>
             <span className="text-slate-800">•</span>
             <p className="text-[10px] text-slate-700 tracking-tighter uppercase font-bold">Privacy First Protocol</p>
          </div>
        </div>
      </div>
    </div>
  );
}
