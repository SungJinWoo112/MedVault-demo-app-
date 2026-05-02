import { Link } from 'react-router-dom';
import { Shield, Activity, Users, MessageSquare, ChevronRight, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export default function Landing() {
  return (
    <div className="bg-bg-deep text-slate-300 min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-32 pb-48 px-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/5 rounded-full blur-[120px] -mr-96 -mt-96" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px] -ml-48 -mb-48" />
        
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-12 shadow-2xl"
          >
            <Shield size={14} />
            <span>Encrypted • Sovereign • AI-Enhanced</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl lg:text-8xl font-serif text-white leading-[1.1] mb-8 tracking-tighter"
          >
            Universal <span className="italic text-emerald-500">Record</span> <br />
            Sovereignty.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 mb-12 max-w-2xl mx-auto font-sans leading-relaxed"
          >
            MedVault provides the architectural standard for secure health data management. 
            Owned by you, accessed by your chosen providers, enhanced by private intelligence.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-6 justify-center"
          >
            <Link id="hero-get-started" to="/signup" className="px-10 py-5 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-2xl font-bold transition-all duration-500 uppercase tracking-widest text-xs shadow-2xl shadow-black/40">
              Initialize Account
            </Link>
            <Link id="hero-login" to="/login" className="px-10 py-5 bg-transparent border border-white/20 hover:border-white text-white rounded-2xl font-bold transition-all uppercase tracking-widest text-xs">
              Access Vault
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="py-32 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: Shield, title: 'Zero-Knowledge Storage', desc: 'Your medical history is protected via industry-standard encryption protocols.' },
              { icon: Activity, title: 'Temporal Mapping', desc: 'Visualize your health trajectory through a clean, sophisticated timeline interface.' },
              { icon: MessageSquare, title: 'Private Intelligence', desc: 'Gemini-powered health insights that live entirely within your secure context.' },
            ].map((f, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-emerald-600 transition-all duration-500 group-hover:scale-110 shadow-xl">
                  <f.icon size={20} className="text-emerald-500 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-serif text-white mb-4 italic">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-loose">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="py-48 px-6">
        <div className="max-w-4xl mx-auto bg-emerald-600 rounded-[4rem] p-16 lg:p-24 text-center relative overflow-hidden shadow-[0_0_100px_rgba(16,185,129,0.1)]">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl" />
          <h2 className="text-4xl lg:text-6xl font-serif text-white mb-8 tracking-tighter">Secure your legacy.</h2>
          <p className="text-emerald-50 text-base mb-12 max-w-xl mx-auto leading-relaxed">
            Consolidate your medical history into a singular, portable source of truth today.
          </p>
          <Link id="cta-signup" to="/signup" className="inline-block px-12 py-6 bg-black text-white hover:bg-white hover:text-black rounded-2xl font-bold uppercase tracking-[0.3em] text-xs transition-all duration-500 shadow-2xl">
            Begin Now
          </Link>
        </div>
      </section>
    </div>
  );
}
