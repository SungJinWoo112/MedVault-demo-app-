import { useAuth } from '../App';
import { useState, useEffect } from 'react';
import { recordService, accessService } from '../services/db_services';
import { MedicalRecord, UserRole } from '../types';
import { FileText, Search, Plus, Filter, Calendar, ExternalLink, Download, Shield, X, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Records() {
  const { profile, user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [search, setSearch] = useState('');
  
  // New Record Stats
  const [newRecord, setNewRecord] = useState({
    title: '',
    type: 'prescription' as any,
    date: new Date().toISOString().split('T')[0],
    description: '',
  });

  // Sharing
  const [doctorEmail, setDoctorEmail] = useState('');

  useEffect(() => {
    if (user) loadRecords();
  }, [user]);

  const loadRecords = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const recs = await recordService.getPatientRecords(user.uid);
      setRecords(recs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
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
      await recordService.addRecord({
        ...newRecord,
        patientId: user.uid,
        creatorId: user.uid,
      });
      setShowAddModal(false);
      loadRecords();
    } catch (e) {
      alert('Error adding record');
    }
  };

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      // In real app, we'd look up doctorId by email. 
      // For MVP, we'll use email as ID or a placeholder
      await accessService.grantAccess({
        patientId: user.uid,
        doctorId: doctorEmail, // Placeholder ID
        permissions: 'view',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      });
      alert(`Access granted to ${doctorEmail} for 7 days!`);
      setShowShareModal(false);
      setDoctorEmail('');
    } catch (e) {
      alert('Error granting access');
    }
  };

  const filteredRecords = records.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) || 
    r.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-serif text-white tracking-tight italic">Health Archive</h1>
          <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold mt-3 font-sans">Sovereign Record Management System</p>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            id="share-access-btn"
            onClick={() => setShowShareModal(true)}
            className="flex items-center gap-2 px-6 py-4 bg-white/5 border border-white/10 text-slate-300 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all font-sans"
          >
            <Share2 size={16} className="text-emerald-500" />
            <span>Share Access</span>
          </button>
          <button 
            id="add-record-btn"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-8 py-4 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-2xl text-[10px] shadow-2xl shadow-black/40 transition-all duration-500 font-bold uppercase tracking-widest"
          >
            <Plus size={16} />
            <span>Upload Document</span>
          </button>
        </div>
      </header>

      {/* Search & Filter */}
      <div className="relative mb-12 group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-emerald-500 transition-colors" size={20} />
        <input 
          type="text" 
          placeholder="Filter documents by metadata or history..."
          className="w-full pl-16 pr-6 py-6 bg-bg-card border border-border-subtle rounded-[2rem] shadow-2xl focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all text-sm font-sans placeholder-slate-600"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="h-64 bg-white/2 animate-pulse rounded-[2.5rem] border border-white/5" />)}
        </div>
      ) : filteredRecords.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRecords.map((record, i) => (
            <motion.div 
              key={record.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="group bg-bg-card border border-border-subtle hover:border-white/20 p-8 rounded-[2.5rem] shadow-2xl transition-all duration-500 flex flex-col relative overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 rounded-full opacity-5 blur-2xl transition-colors ${
                record.type === 'prescription' ? 'bg-emerald-500' : 'bg-blue-500'
              }`} />
              
              <div className="flex items-start justify-between mb-8">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border border-border-muted shadow-lg ${
                  record.type === 'prescription' ? 'bg-emerald-600/10 text-emerald-500' : 'bg-blue-600/10 text-blue-400'
                }`}>
                  <FileText size={24} />
                </div>
                <div className="text-[9px] font-bold text-slate-600 uppercase tracking-widest font-sans">{new Date(record.date).getFullYear()}</div>
              </div>

              <h3 className="text-xl font-serif text-white italic group-hover:text-emerald-400 transition-colors mb-2 leading-tight">{record.title}</h3>
              <p className="text-slate-500 text-xs italic line-clamp-2 mb-8 font-sans leading-relaxed opacity-70">{record.description}</p>
              
              <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-auto">
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-tighter text-slate-600 font-bold mb-1">Cataloged</span>
                  <span className="text-xs text-white font-mono">{new Date(record.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-xl transition-all" title="Download">
                    <Download size={18} />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-xl transition-all" title="View Detail">
                    <ExternalLink size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-bg-card rounded-[3rem] border border-border-subtle shadow-2xl">
          <FileText size={48} className="mx-auto text-slate-800 mb-8" />
          <h3 className="text-xl font-serif text-white italic">Zero matches detected.</h3>
          <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold max-w-xs mx-auto mt-4 font-sans italic">The health archive yielded no relevant results for your query.</p>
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
                  <h2 className="text-2xl font-serif text-white italic tracking-tight">Initiate Record Entry</h2>
                  <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors">
                    <X size={24} />
                  </button>
                </div>
                
                <form onSubmit={handleAdd} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Document Subject</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Blood Test Report - April"
                      className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      value={newRecord.title}
                      onChange={e => setNewRecord({...newRecord, title: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Classification</label>
                      <select 
                        className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        value={newRecord.type}
                        onChange={e => setNewRecord({...newRecord, type: e.target.value as any})}
                      >
                        <option value="prescription">Prescription</option>
                        <option value="report">Lab Report</option>
                        <option value="lab_result">Imaging Result</option>
                        <option value="other">Institutional Doc</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Observed Date</label>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        value={newRecord.date}
                        onChange={e => setNewRecord({...newRecord, date: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Institutional Notes</label>
                    <textarea 
                      rows={3}
                      className="w-full bg-white/2 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm resize-none focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      placeholder="Enter specific annotations or conclusions..."
                      value={newRecord.description}
                      onChange={e => setNewRecord({...newRecord, description: e.target.value})}
                    />
                  </div>

                  <div className="p-8 bg-emerald-500/5 rounded-[2rem] border border-emerald-500/10 flex items-center gap-6 group hover:bg-emerald-500/10 transition-colors cursor-pointer relative">
                    <div className="p-4 bg-white/5 rounded-2xl text-emerald-500 group-hover:scale-110 transition-transform">
                      <Download size={24} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">Upload Source</h4>
                      <p className="text-[10px] text-slate-500 font-sans">PDF / DICOM / JPG Format</p>
                    </div>
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
                  
                  <button 
                    id="submit-record"
                    type="submit"
                    className="w-full py-5 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-[1.5rem] font-bold uppercase tracking-widest shadow-2xl transition-all duration-500 text-xs"
                  >
                    Archive Entry
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-bg-card rounded-[3rem] shadow-2xl p-10 border border-border-subtle"
            >
               <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-serif text-white italic">Delegate Access</h2>
                  <button onClick={() => setShowShareModal(false)} className="p-2 hover:bg-white/5 rounded-full text-slate-500">
                    <X size={20} />
                  </button>
                </div>
                
                <p className="text-xs text-slate-500 mb-8 leading-relaxed font-sans italic uppercase tracking-tighter">
                  Enter a professional designation email to authorize temporary vault visibility.
                </p>

                <form onSubmit={handleGrantAccess} className="space-y-6">
                  <div className="relative group">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 group-focus-within:scale-110 transition-transform" size={18} />
                    <input 
                      type="email" 
                      required
                      placeholder="doctor@medical.vault"
                      className="w-full pl-12 pr-4 py-4 bg-white/2 border border-white/5 rounded-2xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      value={doctorEmail}
                      onChange={e => setDoctorEmail(e.target.value)}
                    />
                  </div>
                  <button 
                    id="grant-access-submit"
                    type="submit"
                    className="w-full py-4 bg-white text-black hover:bg-emerald-500 hover:text-white rounded-2xl font-bold transition-all duration-500 text-[10px] uppercase tracking-widest shadow-2xl"
                  >
                    Authorize Session
                  </button>
                </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
