import { useAuth } from '../App';
import { UserRole, MedicalRecord, MedicineReminder } from '../types';
import { useState, useEffect } from 'react';
import { recordService, reminderService } from '../services/db_services';
import { FileText, Clock, AlertCircle, Plus, ChevronRight, Activity, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { profile, user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [reminders, setReminders] = useState<MedicineReminder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (user && profile) {
        try {
          const [rec, rem] = await Promise.all([
            recordService.getPatientRecords(user.uid),
            reminderService.getReminders(user.uid),
          ]);
          setRecords(rec.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
          setReminders(rem);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      }
    }
    fetchData();
  }, [user, profile]);

  if (loading) return (
    <div className="p-8 space-y-4">
      <div className="h-8 w-48 bg-slate-200 animate-pulse rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-32 bg-slate-100 animate-pulse rounded-3xl" />
        <div className="h-32 bg-slate-100 animate-pulse rounded-3xl" />
        <div className="h-32 bg-slate-100 animate-pulse rounded-3xl" />
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-8">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-tight">
            Welcome back, <span className="italic">{profile?.displayName?.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 uppercase tracking-widest font-bold font-sans">
            Inventorying your health records • {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link id="dash-new-record" to="/records" className="flex items-center gap-2 px-6 py-3 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-xl text-xs font-bold transition-all duration-500 uppercase tracking-widest shadow-xl shadow-black/20">
            <Plus size={16} />
            <span>New Entry</span>
          </Link>
        </div>
      </header>

      {/* Primary Dashboard Grid */}
      <div className="grid grid-cols-12 gap-6 mb-8">
        
        {/* Patient Profile Summary */}
        <div className="col-span-12 lg:col-span-4 bg-bg-card border border-border-subtle rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/2 rounded-full -mr-16 -mt-16 blur-3xl group-hover:scale-150 transition-transform duration-700" />
          <div className="flex justify-between items-start mb-8">
            <h3 className="font-serif text-xl text-white">Patient Profile</h3>
            <Link to="/profile" className="text-[10px] uppercase tracking-wider text-emerald-500 font-bold hover:text-emerald-400 transition-colors">Edit</Link>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between border-b border-white/5 pb-3">
              <span className="text-slate-500 text-xs font-medium">Blood Group</span>
              <span className="text-white font-mono text-sm">{profile?.bloodGroup || 'Not set'}</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-3">
              <span className="text-slate-500 text-xs font-medium">Known Allergies</span>
              <span className="text-rose-400 text-sm font-medium">{profile?.allergies?.slice(0, 2).join(', ') || 'None reported'}</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-3">
              <span className="text-slate-500 text-xs font-medium">Major Conditions</span>
              <span className="text-white text-sm italic font-serif">{profile?.diseases?.[0] || 'Clean history'}</span>
            </div>
            <div className="pt-4">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-3 font-bold">Privacy & sharing</div>
              <button className="w-full bg-white/5 border border-white/10 text-white hover:bg-white hover:text-black py-4 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all duration-300">
                Manage Secure Access
              </button>
            </div>
          </div>
        </div>

        {/* Reminders Widget */}
        <div className="col-span-12 lg:col-span-3 bg-bg-card border border-border-subtle rounded-[2rem] p-8 shadow-2xl">
          <h3 className="font-serif text-xl text-white mb-8">Due Today</h3>
          <div className="space-y-4">
            {reminders.length > 0 ? reminders.slice(0, 3).map((rem, i) => (
              <motion.div 
                key={rem.id} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/2 border border-white/5 hover:border-white/10 p-4 rounded-2xl flex gap-4 group transition-all"
              >
                <div className={`w-1 bg-${i % 2 === 0 ? 'emerald' : 'amber'}-500 rounded-full group-hover:h-full transition-all`} />
                <div>
                  <p className="text-sm font-bold text-white leading-tight font-serif italic">{rem.medicineName}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">{rem.time} • {rem.dosage}</p>
                </div>
              </motion.div>
            )) : (
              <div className="text-center py-10">
                <Clock className="mx-auto text-slate-700 mb-2" size={24} />
                <p className="text-xs text-slate-500 italic">No scheduled doses</p>
              </div>
            )}
          </div>
          <Link to="/reminders" className="block text-center text-[10px] text-slate-500 hover:text-emerald-500 transition-colors uppercase tracking-widest font-bold mt-8">View Schedule</Link>
        </div>

        {/* History Timeline */}
        <div className="col-span-12 lg:col-span-5 bg-bg-card border border-border-subtle rounded-[3rem] p-8 shadow-2xl relative">
          <h3 className="font-serif text-xl text-white mb-8">Medical History</h3>
          <div className="space-y-8 relative">
            <div className="absolute left-2 top-2 bottom-2 w-px bg-white/5" />
            
            {records.length > 0 ? records.slice(0, 3).map((record, i) => (
              <div key={record.id} className="relative pl-8">
                <div className={`absolute left-0 top-1 w-4 h-4 rounded-full bg-bg-card border-2 ${i === 0 ? 'border-emerald-500' : 'border-white/20'}`} />
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-bold text-white italic font-serif leading-none">{record.title}</p>
                    <p className="text-xs text-slate-500 mt-2 font-medium">Reference: {record.type}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-tighter font-bold">{new Date(record.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                </div>
                <div className="mt-3 bg-white/2 border border-white/5 px-4 py-3 rounded-xl text-[10px] font-mono text-slate-400 flex justify-between items-center group hover:bg-white/5 hover:border-white/10 transition-colors">
                  <span className="truncate max-w-[150px]">{record.fileName || 'Archive_Doc.pdf'}</span>
                  <button className="text-emerald-500 font-bold uppercase tracking-widest hover:text-white transition-colors">View</button>
                </div>
              </div>
            )) : (
              <div className="text-center py-20 grayscale opacity-40">
                <FileText size={40} className="mx-auto text-slate-500" />
                <p className="text-xs text-slate-400 mt-4 italic font-serif">Awaiting your first entries...</p>
              </div>
            )}
          </div>
          <Link to="/records" className="block text-center text-[10px] text-slate-500 hover:text-emerald-500 transition-colors uppercase tracking-widest font-bold mt-12">Expand Archive</Link>
        </div>

        {/* Stats Row */}
        <div className="col-span-12 grid grid-cols-1 md:grid-cols-4 gap-6 mt-4">
          <div className="bg-white/2 border border-white/5 rounded-2xl p-6 flex items-center gap-6 group hover:translate-y-[-2px] transition-transform">
            <div className="text-3xl font-serif text-white">{records.length}</div>
            <div className="text-[10px] text-slate-400 leading-tight uppercase tracking-widest font-bold">Total<br />Records</div>
          </div>
          <div className="bg-white/2 border border-white/5 rounded-2xl p-6 flex items-center gap-6 group hover:translate-y-[-2px] transition-transform">
            <div className="text-3xl font-serif text-emerald-500">01</div>
            <div className="text-[10px] text-slate-400 leading-tight uppercase tracking-widest font-bold">Active<br />Shares</div>
          </div>
          <div className="bg-emerald-600 col-span-1 md:col-span-2 rounded-[2rem] p-6 flex items-center justify-between group overflow-hidden relative shadow-xl shadow-emerald-900/20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.1),transparent)]" />
            <div className="flex items-center gap-5 relative">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white">
                <Sparkles size={24} />
              </div>
              <div>
                <p className="text-white font-serif text-lg font-medium leading-none">Smart AI Assistant</p>
                <p className="text-emerald-100 text-[10px] uppercase tracking-widest font-bold mt-2">Analysis requested for blood report</p>
              </div>
            </div>
            <Link to="/chat" className="bg-black text-white hover:bg-white hover:text-black px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 relative">
              Launch AI
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
