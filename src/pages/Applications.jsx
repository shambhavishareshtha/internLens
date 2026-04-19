import React, { useState, useEffect, useMemo } from 'react';
import { db, isDemoMode } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Plus, 
  Trash2, 
  Calendar, 
  Building2, 
  UserCircle2, 
  Info, 
  Filter, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Briefcase,
  Users,
  Zap,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

const STATUS_OPTIONS = ['Applied', 'Interview', 'Rejected', 'Selected'];

const DEMO_APPS = [
  { id: '1', company: 'Google', role: 'SDE Intern', date: '2024-04-10', status: 'Interview', resumeVersion: 'v2', hasReferral: true },
  { id: '2', company: 'Meta', role: 'Frontend Intern', date: '2024-04-12', status: 'Applied', resumeVersion: 'v2', hasReferral: false },
  { id: '3', company: 'Stripe', role: 'Backend Intern', date: '2024-04-15', status: 'Rejected', resumeVersion: 'v1', hasReferral: false },
  { id: '4', company: 'Atlassian', role: 'Product Intern', date: '2024-04-18', status: 'Selected', resumeVersion: 'v2', hasReferral: true }
];

const Applications = () => {
  const { currentUser } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ 
    company: '', 
    role: '', 
    date: '', 
    status: 'Applied', 
    resumeVersion: '', 
    notes: '',
    hasReferral: false 
  });
  const [showModal, setShowModal] = useState(false);
  
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    if (!currentUser) return;

    if (isDemoMode) {
      setApps(DEMO_APPS);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'applications'), where('userId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setApps(data);
      setLoading(false);
    }, (error) => {
        console.error("Snapshot error:", error);
        setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  const processedApps = useMemo(() => {
    let result = apps.filter(app => {
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesSearch = 
        app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.role.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesSearch;
    });

    if (sortBy === 'date') {
      result.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else {
      result.sort((a, b) => a.company.localeCompare(b.company));
    }
    return result;
  }, [apps, statusFilter, searchTerm, sortBy]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isDemoMode) {
      const newApp = { ...formData, id: Date.now().toString() };
      setApps([newApp, ...apps]);
      setShowModal(false);
      return;
    }
    try {
      await addDoc(collection(db, 'applications'), {
        ...formData,
        userId: currentUser.uid,
        createdAt: serverTimestamp()
      });
      setFormData({ company: '', role: '', date: '', status: 'Applied', resumeVersion: '', notes: '', hasReferral: false });
      setShowModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteApp = async (id) => {
    if (window.confirm('Are you sure you want to delete this application record?')) {
      if (isDemoMode) {
        setApps(apps.filter(a => a.id !== id));
        return;
      }
      await deleteDoc(doc(db, 'applications', id));
    }
  };

  const updateStatus = async (id, status) => {
    if (isDemoMode) {
      setApps(apps.map(a => a.id === id ? { ...a, status } : a));
      return;
    }
    await updateDoc(doc(db, 'applications', id), { status });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Selected': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Rejected': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'Interview': return 'bg-violet-50 text-violet-700 border-violet-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Selected': return <CheckCircle2 size={12} />;
      case 'Rejected': return <XCircle size={12} />;
      case 'Interview': return <Clock size={12} />;
      default: return <Info size={12} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-1000">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-primary-100 shadow-sm">
             <Briefcase size={12} />
             Operational Pipeline
             {isDemoMode && <span className="ml-2 text-rose-500">• Demo Mode</span>}
          </div>
          <h1 className="text-5xl font-black text-neutral-900 tracking-tight flex items-center gap-4">
            Applications
            <Zap className="text-primary-600" size={32} />
          </h1>
          <p className="text-neutral-500 font-medium text-xl mt-2 tracking-tight">Streamlined tracking of your professional engagements and outreach.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-neutral-900 hover:bg-primary-600 text-white font-black uppercase tracking-[0.2em] text-xs px-10 py-5 rounded-2xl shadow-2xl shadow-neutral-900/10 transition-all flex items-center justify-center gap-3 active:scale-95 group"
        >
          <Plus size={18} className="group-hover:rotate-90 transition-transform duration-500" />
          Log Application
        </button>
      </header>

      <div className="bg-white p-8 rounded-[3rem] border border-neutral-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] mb-10">
         <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 relative group">
                <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-300 group-focus-within:text-primary-500 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Search by company or role..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 bg-neutral-50 border border-neutral-100 rounded-[1.5rem] text-sm font-bold focus:ring-8 focus:ring-primary-500/5 focus:bg-white focus:border-primary-500 outline-none transition-all"
                />
            </div>
            
            <div className="md:col-span-5 flex bg-neutral-100/50 p-1.5 rounded-[1.25rem] border border-neutral-100 overflow-x-auto scrollbar-hide">
                {['All', ...STATUS_OPTIONS].map(s => (
                    <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`flex-1 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                            statusFilter === s 
                            ? 'bg-white text-neutral-900 shadow-md border border-neutral-100' 
                            : 'text-neutral-400 hover:text-neutral-600'
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            <div className="md:col-span-3 flex gap-3">
                <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="flex-1 bg-neutral-900 text-white px-6 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer hover:bg-neutral-800 transition-all appearance-none text-center font-bold"
                >
                    <option value="date" className="font-bold">Sort by Date</option>
                    <option value="company" className="font-bold">Sort by Name</option>
                </select>
                <div className="bg-neutral-50 border border-neutral-100 px-5 py-4 rounded-[1.5rem] flex flex-col items-center justify-center">
                    <span className="text-[10px] font-black text-neutral-400 leading-none mb-1 uppercase tracking-tighter">Index</span>
                    <span className="text-sm font-black text-neutral-900 leading-none">{processedApps.length}</span>
                </div>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-neutral-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] overflow-hidden">
        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center text-neutral-400">
             <div className="relative w-14 h-14 mb-8">
               <div className="absolute inset-0 border-8 border-primary-50 rounded-full"></div>
               <div className="absolute inset-0 border-8 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
             </div>
             <p className="font-black uppercase tracking-[0.4em] text-xs">Decrypting Ledger...</p>
          </div>
        ) : processedApps.length === 0 ? (
          <div className="py-40 text-center animate-in fade-in zoom-in-95 duration-700">
            <div className="inline-flex p-12 rounded-[3.5rem] bg-neutral-50 text-neutral-200 mb-8 border border-neutral-100 shadow-inner">
              <Briefcase size={64} strokeWidth={1} />
            </div>
            <h3 className="text-3xl font-black text-neutral-900 tracking-tighter">No Applications Found</h3>
            <p className="text-neutral-500 mt-3 max-w-sm mx-auto font-medium text-lg leading-relaxed">Adjust your filters or log a new engagement to expand your career documentation.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-neutral-50 bg-neutral-50/10">
                  <th className="px-12 py-8 text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Corporate Entity</th>
                  <th className="px-12 py-8 text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Engagement</th>
                  <th className="px-12 py-8 text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Pipeline Status</th>
                  <th className="px-12 py-8 text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Asset Index</th>
                  <th className="px-12 py-8 text-right text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {processedApps.map(app => (
                  <tr key={app.id} className="hover:bg-neutral-50/40 transition-colors group">
                    <td className="px-12 py-10">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-neutral-900 text-white flex items-center justify-center font-black text-2xl shadow-2xl shadow-neutral-900/10 group-hover:scale-105 transition-transform">
                          {app.company.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-black text-neutral-900 text-xl tracking-tight mb-1">{app.company}</p>
                          <div className="flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-primary-400"></div>
                             <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{app.role}</p>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-12 py-10">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5 text-neutral-600 font-bold text-[13px]">
                            <Calendar size={16} className="text-neutral-300" />
                            {new Date(app.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        {app.hasReferral && (
                           <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-100">
                               <Users size={10} />
                               Referral Active
                           </div>
                        )}
                      </div>
                    </td>
                    <td className="px-12 py-10">
                      <div className="flex items-center gap-4">
                         <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border text-[10px] font-black uppercase tracking-[0.15em] shadow-sm ${getStatusStyle(app.status)}`}>
                            {getStatusIcon(app.status)}
                            {app.status}
                         </div>
                         <div className="relative group/select transition-all">
                            <select
                              onChange={(e) => updateStatus(app.id, e.target.value)}
                              className="peer absolute inset-0 opacity-0 cursor-pointer w-full z-10"
                              defaultValue={app.status}
                            >
                              {STATUS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                            <div className="p-2.5 bg-white border border-neutral-100 rounded-xl text-neutral-300 group-hover/select:text-neutral-900 group-hover/select:shadow-lg transition-all">
                               <Filter size={16} />
                            </div>
                         </div>
                      </div>
                    </td>
                    <td className="px-12 py-10 text-center">
                      <div className="inline-flex flex-col items-center">
                        <div className="px-4 py-2 bg-neutral-900 text-white font-black text-[9px] rounded-xl uppercase tracking-widest shadow-xl shadow-neutral-900/10 mb-1">
                            {app.resumeVersion || 'DEFAULT'}
                        </div>
                        <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest">Asset Model</p>
                      </div>
                    </td>
                    <td className="px-12 py-10 text-right">
                      <button
                        onClick={() => deleteApp(app.id)}
                        className="p-4 text-neutral-200 hover:text-rose-600 hover:bg-rose-50 rounded-[1.5rem] transition-all border border-transparent hover:border-rose-100"
                        title="Archive Application"
                      >
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-neutral-950/40 backdrop-blur-md animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-2xl rounded-[3.5rem] shadow-[0_48px_96px_-16px_rgba(0,0,0,0.3)] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-12 duration-700">
            <div className="p-12 border-b border-neutral-50 flex items-center justify-between bg-neutral-50/30">
              <div>
                <h2 className="text-4xl font-black text-neutral-900 tracking-tighter">Log Entry</h2>
                <p className="text-neutral-400 font-bold text-[10px] uppercase tracking-[0.3em] mt-1.5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                    Pipeline Documentation
                </p>
              </div>
              <button 
                onClick={() => setShowModal(false)} 
                className="p-5 bg-white border border-neutral-100 rounded-3xl text-neutral-300 hover:text-rose-500 hover:border-rose-100 shadow-sm transition-all active:scale-90"
              >
                <XCircle size={28} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-12 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="group">
                  <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-3 ml-1 group-focus-within:text-primary-600 transition-colors">Target Organization</label>
                  <div className="relative">
                    <Building2 className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-300" size={20} />
                    <input
                      required
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full pl-14 pr-6 py-5 bg-neutral-50 border border-neutral-200 rounded-3xl focus:ring-12 focus:ring-primary-500/5 focus:border-primary-500 outline-none font-bold placeholder:text-neutral-300 transition-all"
                      placeholder="e.g. NVIDIA"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="group">
                   <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-3 ml-1 group-focus-within:text-primary-600 transition-colors">Career Specialization</label>
                   <div className="relative">
                    <UserCircle2 className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-300" size={20} />
                    <input
                      required
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full pl-14 pr-6 py-5 bg-neutral-50 border border-neutral-200 rounded-3xl focus:ring-12 focus:ring-primary-500/5 focus:border-primary-500 outline-none font-bold placeholder:text-neutral-300 transition-all"
                      placeholder="e.g. AI Research Intern"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="group">
                  <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-3 ml-1">Filing Chronology</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-8 py-5 bg-neutral-50 border border-neutral-200 rounded-3xl focus:border-primary-500 outline-none font-bold transition-all text-neutral-700"
                  />
                </div>
                <div className="group">
                  <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-3 ml-1">Current Pipeline Stage</label>
                  <div className="relative">
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-8 py-5 bg-neutral-50 border border-neutral-200 rounded-3xl focus:border-primary-500 outline-none font-bold appearance-none cursor-pointer text-neutral-700"
                    >
                        {STATUS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" size={18} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="group">
                    <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-3 ml-1">Asset Model (Resume v#)</label>
                    <input
                      value={formData.resumeVersion}
                      onChange={(e) => setFormData({ ...formData, resumeVersion: e.target.value })}
                      className="w-full px-8 py-5 bg-neutral-50 border border-neutral-200 rounded-3xl focus:border-primary-500 outline-none font-bold placeholder:text-neutral-300 transition-all"
                      placeholder="e.g. v4-Research"
                    />
                 </div>
                 <div className="flex flex-col justify-center">
                    <label className="flex items-center gap-4 cursor-pointer group bg-neutral-50 p-5 rounded-3xl border border-neutral-200 hover:border-emerald-200 transition-all">
                        <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.hasReferral ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-neutral-300'}`}>
                            {formData.hasReferral && <CheckCircle2 size={14} className="text-white" />}
                        </div>
                        <input 
                            type="checkbox" 
                            className="hidden" 
                            checked={formData.hasReferral}
                            onChange={(e) => setFormData({ ...formData, hasReferral: e.target.checked })}
                        />
                        <div className="flex-1">
                            <p className="text-sm font-black text-neutral-900 leading-tight">Referral Acquisition</p>
                            <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mt-0.5">Toggle if referral obtained</p>
                        </div>
                        <Users size={18} className={`${formData.hasReferral ? 'text-emerald-500' : 'text-neutral-300'}`} />
                    </label>
                 </div>
              </div>

              <div className="pt-4">
                 <button
                    type="submit"
                    className="w-full py-6 rounded-3xl bg-neutral-900 text-white font-black uppercase tracking-[0.3em] text-xs hover:bg-primary-600 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.2)] hover:shadow-primary-600/30 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
                 >
                   Commit to Archives
                   <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
