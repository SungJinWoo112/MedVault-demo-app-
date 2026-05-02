import { useAuth } from '../App';
import { useState, useEffect } from 'react';
import { reminderService } from '../services/db_services';
import { MedicineReminder } from '../types';
import { Bell, Clock, Plus, Trash2, Calendar, Pill, CheckCircle2, MoreVertical, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Reminders() {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<MedicineReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [newReminder, setNewReminder] = useState({
    medicineName: '',
    dosage: '',
    time: '08:00',
    frequency: 'Daily',
    active: true,
  });

  useEffect(() => {
    if (user) loadReminders();
  }, [user]);

  const loadReminders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const rems = await reminderService.getReminders(user.uid);
      setReminders(rems);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await reminderService.addReminder({
        ...newReminder,
        userId: user.uid,
      });
      setShowAddModal(false);
      setNewReminder({ medicineName: '', dosage: '', time: '08:00', frequency: 'Daily', active: true });
      loadReminders();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-serif text-white tracking-tight italic">Therapy Schedule</h1>
          <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold mt-3 font-sans">Automated Wellness Protocol</p>
        </div>
        <button 
          id="add-reminder-btn"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-8 py-4 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-2xl transition-all duration-500"
        >
          <Plus size={16} />
          <span>New Protocol</span>
        </button>
      </header>

      {loading ? (
        <div className="space-y-6">
          {[1, 2].map(i => <div key={i} className="h-32 bg-white/2 animate-pulse rounded-[2.5rem] border border-white/5" />)}
        </div>
      ) : reminders.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {reminders.map((rem, i) => (
            <motion.div 
              key={rem.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group bg-bg-card border border-border-subtle hover:border-white/20 p-8 rounded-[2.5rem] shadow-2xl transition-all duration-500 flex items-center justify-between"
            >
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-white/2 rounded-[2rem] flex items-center justify-center text-slate-400 group-hover:text-emerald-500 border border-white/5 shadow-xl transition-colors">
                  <Pill size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-serif text-white italic transition-colors group-hover:text-emerald-400">{rem.medicineName}</h3>
                  <div className="flex items-center gap-6 mt-3">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-emerald-500" />
                      <span className="text-xs font-mono text-white tracking-widest">{rem.time}</span>
                    </div>
                    <div className="w-1 h-1 bg-slate-800 rounded-full" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{rem.dosage}</span>
                    <div className="w-1 h-1 bg-slate-800 rounded-full" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">{rem.frequency}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                 <div className="flex flex-col items-end">
                   <span className="text-[9px] font-bold text-slate-700 uppercase tracking-widest mb-1">Status</span>
                   <div className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border ${rem.active ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-900 text-slate-600 border-slate-800'}`}>
                     {rem.active ? 'Active' : 'Paused'}
                   </div>
                 </div>
                 <button className="p-3 text-slate-700 hover:text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all shadow-lg border border-transparent hover:border-rose-500/20">
                    <Trash2 size={20} />
                 </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-bg-card rounded-[3rem] border border-border-subtle shadow-2xl">
          <Bell size={48} className="mx-auto text-slate-800 mb-8" />
          <h3 className="text-xl font-serif text-white italic">Zero active protocols.</h3>
          <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold max-w-xs mx-auto mt-4 font-sans italic">Initialize a new therapy plan to monitor your medical consumption.</p>
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-bg-card rounded-[3rem] shadow-[0_0_80px_rgba(0,0,0,0.5)] border border-border-subtle overflow-hidden"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-2xl font-serif text-white italic tracking-tight">Log New Protocol</h2>
                  <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors">
                    <X size={24} />
                  </button>
                </div>
                
                <form onSubmit={handleAdd} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Therapeutic Substance</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Paracetamol / Multivitamin"
                      className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      value={newReminder.medicineName}
                      onChange={e => setNewReminder({...newReminder, medicineName: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Precise Dosage</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 500mg"
                        className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        value={newReminder.dosage}
                        onChange={e => setNewReminder({...newReminder, dosage: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Administration Time</label>
                      <input 
                        type="time" 
                        required
                        className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        value={newReminder.time}
                        onChange={e => setNewReminder({...newReminder, time: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Recurrence Cycle</label>
                    <select 
                      className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      value={newReminder.frequency}
                      onChange={e => setNewReminder({...newReminder, frequency: e.target.value})}
                    >
                      <option value="Daily">Standard Daily</option>
                      <option value="Twice a Day">Bimodal Daily</option>
                      <option value="Weekly">Weekly Cycle</option>
                      <option value="As Needed (SOS)">Contingent Allocation</option>
                    </select>
                  </div>
                  
                  <button 
                    id="submit-reminder"
                    type="submit"
                    className="w-full py-5 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-[1.5rem] font-bold uppercase tracking-widest shadow-2xl transition-all duration-500 text-xs mt-4"
                  >
                    Authorize Schedule
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
