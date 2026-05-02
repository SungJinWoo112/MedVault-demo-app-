import { useAuth } from '../App';
import { useState, useEffect } from 'react';
import { profileService } from '../services/db_services';
import { User, Activity, Droplets, AlertTriangle, ShieldCheck, Save, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MedicalHistoryItem } from '../types';

export default function Profile() {
  const { profile: initialProfile, user } = useAuth();
  const [profile, setProfile] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [newDisease, setNewDisease] = useState('');
  const [newAllergy, setNewAllergy] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  const handleSave = async () => {
    if (!user || !profile) return;
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await profileService.createProfile(profile);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const addItem = (field: 'diseases' | 'allergies', value: string) => {
    if (!value.trim() || !profile) return;
    const current = profile[field] || [];
    if (current.includes(value.trim())) return;
    setProfile({ ...profile, [field]: [...current, value.trim()] });
    if (field === 'diseases') setNewDisease('');
    else setNewAllergy('');
  };

  const removeItem = (field: 'diseases' | 'allergies', value: string) => {
    if (!profile) return;
    const current = profile[field] || [];
    setProfile({ ...profile, [field]: current.filter(i => i !== value) });
  };

  if (!profile) return null;

  return (
    <div className="max-w-7xl mx-auto p-8 pb-32">
      <header className="mb-12">
        <h1 className="text-4xl font-serif text-white tracking-tight italic">Biometric Profile</h1>
        <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold mt-3 font-sans">Sovereign Data Management • Vault v1.0</p>
      </header>

      <AnimatePresence>
        {message.text && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-6 rounded-2xl mb-8 text-[10px] uppercase tracking-widest font-bold border ${
              message.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
            }`}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-12 gap-8">
        {/* Basic Info */}
        <div className="col-span-12 lg:col-span-7 space-y-8">
          <section className="bg-bg-card border border-border-subtle p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/2 rounded-full -mr-16 -mt-16 blur-2xl" />
            <h2 className="text-xl font-serif text-white italic mb-10 flex items-center gap-4">
              <User size={24} className="text-emerald-500" />
              <span>Identity Metadata</span>
            </h2>
            <div className="grid grid-cols-2 gap-8">
              <div className="col-span-2 md:col-span-1">
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Legal Designation</label>
                <input 
                  type="text" 
                  className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
                  value={profile.displayName}
                  onChange={(e) => setProfile({...profile, displayName: e.target.value})}
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Access Protocol (Email)</label>
                <input 
                  type="email" 
                  disabled
                  className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-slate-500 text-sm italic"
                  value={profile.email}
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Biological Classification (Blood)</label>
                <select 
                  className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  value={profile.bloodGroup || ''}
                  onChange={(e) => setProfile({...profile, bloodGroup: e.target.value})}
                >
                  <option value="">Select Group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="bg-bg-card border border-border-subtle p-10 rounded-[3rem] shadow-2xl">
            <h2 className="text-xl font-serif text-white italic mb-10 flex items-center gap-4">
              <ShieldCheck size={24} className="text-emerald-500" />
              <span>Diagnostic Overlays</span>
            </h2>
            <div className="space-y-10">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-4">Permanent Conditions</label>
                <div className="flex flex-wrap gap-3 mb-6">
                  {profile.diseases?.map(d => (
                    <span key={d} className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest">
                      {d}
                      <button id={`remove-disease-${d}`} onClick={() => removeItem('diseases', d)} className="text-slate-600 hover:text-rose-500 transition-colors">
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    placeholder="Enter condition..."
                    className="flex-1 bg-white/2 border border-white/5 rounded-2xl px-5 py-3 text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                    value={newDisease}
                    onChange={(e) => setNewDisease(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addItem('diseases', newDisease)}
                  />
                  <button id="add-disease-btn" onClick={() => addItem('diseases', newDisease)} className="px-6 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-2xl text-[9px] font-bold uppercase tracking-widest transition-all">
                    Insert
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-4">Reactive Antigens (Allergies)</label>
                <div className="flex flex-wrap gap-3 mb-6">
                  {profile.allergies?.map(a => (
                    <span key={a} className="inline-flex items-center gap-2 px-4 py-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[10px] font-bold uppercase tracking-widest">
                      {a}
                      <button id={`remove-allergy-${a}`} onClick={() => removeItem('allergies', a)} className="text-rose-900 hover:text-rose-400 transition-colors">
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    placeholder="Enter allergy..."
                    className="flex-1 bg-white/2 border border-white/5 rounded-2xl px-5 py-3 text-white text-xs focus:outline-none focus:ring-1 focus:ring-rose-500/50"
                    value={newAllergy}
                    onChange={(e) => setNewAllergy(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addItem('allergies', newAllergy)}
                  />
                  <button id="add-allergy-btn" onClick={() => addItem('allergies', newAllergy)} className="px-6 bg-white text-black hover:bg-rose-500 hover:text-white rounded-2xl text-[9px] font-bold uppercase tracking-widest transition-all">
                    Log
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Timeline */}
        <div className="col-span-12 lg:col-span-5">
          <section className="bg-bg-card border border-border-subtle p-10 rounded-[3rem] shadow-2xl h-full">
            <h2 className="text-xl font-serif text-white italic mb-10 flex items-center gap-4">
              <Activity size={24} className="text-emerald-500" />
              <span>Event Logbook</span>
            </h2>
            <div className="relative pl-10 space-y-12 before:absolute before:left-3 before:top-2 before:bottom-0 before:w-px before:bg-white/5">
              {profile.medicalHistory && profile.medicalHistory.length > 0 ? profile.medicalHistory.map((item, idx) => (
                <div key={item.id} className="relative">
                  <div className="absolute -left-[37px] top-1.5 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                  <div className="text-[9px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-2">{new Date(item.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
                  <h4 className="text-lg font-serif text-white italic">{item.event}</h4>
                  <p className="text-xs text-slate-500 mt-2 font-sans italic leading-relaxed">{item.description}</p>
                </div>
              )) : (
                <div className="text-center py-20 opacity-30">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Chronological ledger is void.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <div className="fixed bottom-12 right-12 z-50">
        <button
          id="profile-save-fab"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-4 px-10 py-6 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-[2rem] font-bold shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-500 active:scale-95 disabled:opacity-50 group overflow-hidden relative"
        >
          <div className="absolute inset-0 bg-emerald-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          <span className="relative z-10 flex items-center gap-3">
             {saving ? (
               <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
             ) : (
               <Save size={20} />
             )}
             <span className="text-xs uppercase tracking-[0.2em]">{saving ? 'Synchronizing...' : 'Sovereign Save'}</span>
          </span>
        </button>
      </div>
    </div>
  );
}
