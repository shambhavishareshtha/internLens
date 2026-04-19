import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { ENGINEERING_SKILLS } from '../constants/engineeringSkills';
import { 
  Save, 
  User as UserIcon, 
  BookOpen, 
  Cpu, 
  X, 
  Plus, 
  BrainCircuit, 
  ShieldCheck, 
  Target,
  Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { currentUser } = useAuth();
  const { profile, loading: userLoading, updateProfile } = useUser();
  const [formData, setFormData] = useState({ name: '', branch: '', skills: [] });
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Synchronize internal form state with global profile context
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        branch: profile.branch || '',
        skills: Array.isArray(profile.skills) ? profile.skills : []
      });
    }
  }, [profile]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(formData);
      setMessage('Profile nodes synchronized!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error("Profile sync error:", err);
    } finally {
      setSaving(false);
    }
  };

  const addSkill = (skill) => {
    const s = (skill || '').toLowerCase().trim();
    if (s && !formData.skills.includes(s)) {
      setFormData(prev => ({ ...prev, skills: [...prev.skills, s] }));
    }
    setNewSkill('');
  };

  const removeSkill = (skill) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  // Guard against missing authentication
  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-12 bg-white rounded-[3rem] border border-neutral-100 shadow-sm">
        <Target size={48} className="text-neutral-200 mb-6" />
        <h2 className="text-2xl font-black text-neutral-900 mb-2">Session Expired</h2>
        <p className="text-neutral-500 font-medium mb-8">Please re-authenticate to access your profile assets.</p>
        <Link to="/login" className="bg-primary-600 text-white px-8 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary-500/20">
          Go to Login
        </Link>
      </div>
    );
  }

  // Guard against initial load
  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="relative w-16 h-16">
            <div className="absolute inset-0 border-8 border-primary-50 rounded-full"></div>
            <div className="absolute inset-0 border-8 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="font-black text-neutral-400 uppercase tracking-[0.4em] text-xs">Accessing Profile Directory...</p>
      </div>
    );
  }

  const completionPercentage = Math.min(100, 
    ((formData.skills || []).length > 5 ? 40 : ((formData.skills || []).length * 6)) + 
    (formData.name ? 30 : 0) + 
    (formData.branch ? 30 : 0)
  );

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-20">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-emerald-100 shadow-sm">
             <ShieldCheck size={12} />
             Identity Management
          </div>
          <h1 className="text-5xl font-black text-neutral-900 tracking-tight flex items-center gap-4">
            User Profile
            <UserIcon className="text-primary-600" size={40} />
          </h1>
          <p className="text-neutral-500 font-medium text-xl mt-2 tracking-tight">Configure your technical identity for the InternLens matching engine.</p>
        </div>
        <div className="bg-white px-8 py-5 rounded-[2.5rem] shadow-xl shadow-neutral-900/5 border border-neutral-100 flex items-center gap-5 group">
           <div className="text-right">
              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1 leading-none">Profile Integrity</p>
              <p className="text-2xl font-black text-neutral-900 leading-none">{completionPercentage}%</p>
           </div>
           <div className="w-14 h-14 rounded-2xl border-[6px] border-neutral-50 flex items-center justify-center relative shadow-inner overflow-hidden">
               <svg className="w-full h-full -rotate-90 group-hover:scale-110 transition-transform">
                 <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="6" className="text-neutral-100" />
                 <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="6" className="text-primary-600" strokeDasharray="150" strokeDashoffset={150 - (150 * completionPercentage) / 100} />
               </svg>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          <form onSubmit={handleSave} className="bg-white p-12 rounded-[3.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] border border-neutral-100 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="group">
                <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em] mb-4 ml-1 group-focus-within:text-primary-600 transition-colors">Nominal Identity</label>
                <div className="relative">
                  <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-300" size={20} />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-14 pr-6 py-5 bg-neutral-50 border border-neutral-200 rounded-3xl focus:ring-12 focus:ring-primary-500/5 focus:border-primary-500 outline-none font-bold text-neutral-700 transition-all"
                    placeholder="e.g. Alex Rivera"
                  />
                </div>
              </div>
              <div className="group">
                <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em] mb-4 ml-1 group-focus-within:text-primary-600 transition-colors">Academic Specialization</label>
                <div className="relative">
                  <BookOpen className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-300" size={20} />
                  <select
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    className="w-full pl-14 pr-10 py-5 bg-neutral-50 border border-neutral-200 rounded-3xl focus:ring-12 focus:ring-primary-500/5 focus:border-primary-500 outline-none font-bold text-neutral-700 appearance-none cursor-pointer transition-all"
                  >
                    <option value="">Select Branch</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Comm.">Electronics & Comm.</option>
                    <option value="Mechanical Eng.">Mechanical Eng.</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Electrical Eng.">Electrical Eng.</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-6 px-1">
                <label className="block text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Technical Skill Inventory</label>
                <span className="text-[10px] font-black bg-primary-600 text-white px-3 py-1 rounded-xl uppercase tracking-widest shadow-lg shadow-primary-500/20">{formData.skills.length} Unified Nodes</span>
              </div>
              
              <div className="flex flex-wrap gap-3 mb-10 p-10 min-h-[180px] border-2 border-dashed border-neutral-100 rounded-[3rem] bg-neutral-50/20 transition-all items-center justify-center">
                {(formData.skills || []).map(skill => (
                  <span key={skill} className="group inline-flex items-center gap-3 px-5 py-3 bg-white text-neutral-900 border border-neutral-100 rounded-2xl text-[11px] font-black uppercase tracking-tight shadow-sm hover:border-primary-300 hover:shadow-xl hover:shadow-primary-500/5 transition-all animate-in zoom-in-75 duration-500">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="text-neutral-300 group-hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 transition-all">
                      <X size={14} />
                    </button>
                  </span>
                ))}
                {(formData.skills || []).length === 0 && (
                  <div className="w-full flex flex-col items-center justify-center py-4 text-neutral-300">
                    <Cpu size={48} strokeWidth={1} className="mb-4 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-[0.4em]">Nodes Offline</p>
                  </div>
                )}
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center text-neutral-300 group-focus-within:text-primary-500 transition-colors">
                    <Plus size={20} />
                  </div>
                  <input
                    type="text"
                    list="skills-list"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill(newSkill))}
                    className="w-full pl-16 pr-6 py-5 bg-neutral-50 border border-neutral-200 rounded-[1.75rem] focus:ring-12 focus:ring-primary-500/5 focus:border-primary-500 transition-all outline-none font-bold text-neutral-700"
                    placeholder="Search technical node (React, AWS, etc...)"
                  />
                  <datalist id="skills-list">
                    {Array.isArray(ENGINEERING_SKILLS) && ENGINEERING_SKILLS.map(s => <option key={s} value={s.toUpperCase()} />)}
                  </datalist>
                </div>
                <button
                  type="button"
                  onClick={() => addSkill(newSkill)}
                  className="bg-neutral-900 text-white px-10 py-5 rounded-[1.75rem] hover:bg-primary-600 shadow-2xl shadow-neutral-900/10 transition-all active:scale-95 flex items-center justify-center gap-3 group"
                >
                  <span className="font-black uppercase text-[10px] tracking-[0.25em]">Add Node</span>
                  <Zap size={18} className="group-hover:fill-current" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-10 border-t border-neutral-50 gap-6 flex-wrap">
              <div className="flex-1">
                {message && (
                  <div className="flex items-center gap-3 text-emerald-600 font-black text-xs uppercase tracking-widest animate-in fade-in slide-in-from-left-4 transition-all">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></div>
                    {message}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="bg-neutral-900 select-none hover:bg-primary-600 text-white font-black uppercase tracking-[0.3em] text-[10px] px-12 py-6 rounded-[2rem] shadow-2xl shadow-neutral-900/10 hover:shadow-primary-600/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center gap-3 group"
              >
                <Save size={18} className="group-hover:rotate-12 transition-transform" />
                {saving ? 'Synchronizing...' : 'Sync Profile Assets'}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <div className="bg-white p-10 rounded-[3rem] border border-neutral-100 shadow-xl shadow-neutral-900/5 flex flex-col gap-8">
            <div className="flex items-center gap-3">
               <Cpu size={24} className="text-primary-600" />
               <h3 className="font-black text-neutral-900 uppercase text-[10px] tracking-[0.3em]">Discovery Channel</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(ENGINEERING_SKILLS) && ENGINEERING_SKILLS.filter(s => !formData.skills.includes(s)).sort(() => Math.random() - 0.5).slice(0, 15).map(s => (
                <button
                  key={s}
                  onClick={() => addSkill(s)}
                  className="text-[9px] font-black px-4 py-2.5 bg-neutral-50 text-neutral-500 rounded-xl hover:bg-neutral-100 hover:text-neutral-900 border border-transparent transition-all uppercase tracking-widest"
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="text-[9px] font-bold text-neutral-400 text-center uppercase tracking-widest italic leading-relaxed">System-generated recommendations based on global engineering trends.</p>
          </div>
          
          <div className="bg-neutral-900 p-10 rounded-[3.5rem] text-white relative overflow-hidden group shadow-2xl shadow-neutral-900/40">
            <div className="relative z-10">
              <h3 className="text-2xl font-black mb-4 tracking-tight">Market Ready?</h3>
              <p className="text-neutral-400 text-sm font-medium leading-relaxed mb-10">Historical data shows profiles with <span className="text-primary-400">8+ verified nodes</span> have a 32% higher interview conversion rate.</p>
              <Link to="/analyzer" className="flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] bg-white text-neutral-900 px-8 py-5 rounded-2xl hover:bg-primary-600 hover:text-white transition-all shadow-xl active:scale-95">
                Optimize Now <Target size={16} />
              </Link>
            </div>
            <BrainCircuit size={160} className="absolute -bottom-12 -right-12 text-white/[0.03] group-hover:scale-110 transition-transform duration-1000" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
