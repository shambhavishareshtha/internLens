import React, { useState, useEffect, useMemo } from 'react';
import { db, isDemoMode } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { useInsights } from '../hooks/useInsights';
import { 
  Briefcase, 
  Trophy, 
  TrendingUp, 
  ChevronRight, 
  Zap, 
  BrainCircuit,
  ArrowUpRight,
  ShieldCheck,
  Target,
  BarChart3,
  Star,
  Activity,
  History,
  FileText
} from 'lucide-react';

const DEMO_APPS = [
  { id: '1', company: 'Google', role: 'SDE Intern', date: '2024-04-10', status: 'Interview', resumeVersion: 'v2', hasReferral: true },
  { id: '2', company: 'Meta', role: 'Frontend Intern', date: '2024-04-12', status: 'Applied', resumeVersion: 'v2', hasReferral: false },
  { id: '3', company: 'Stripe', role: 'Backend Intern', date: '2024-04-15', status: 'Rejected', resumeVersion: 'v1', hasReferral: false },
  { id: '4', company: 'Atlassian', role: 'Product Intern', date: '2024-04-18', status: 'Selected', resumeVersion: 'v2', hasReferral: true }
];

const DEMO_ANALYSES = [
  { id: 'a1', jobTitle: 'Atlassian SDE', score: 72, extractedSkills: ['React', 'Node.js', 'SQL', 'Git'], matched: ['React', 'Git'], missing: ['Node.js', 'SQL'], timestamp: { seconds: Date.now()/1000 - 86400 } },
  { id: 'a2', jobTitle: 'Meta Frontend', score: 85, extractedSkills: ['React', 'JavaScript', 'Tailwind'], matched: ['React', 'JavaScript', 'Tailwind'], missing: [], timestamp: { seconds: Date.now()/1000 } }
];

const Dashboard = () => {
  const { currentUser } = useAuth();
  const { profile } = useUser();
  const [apps, setApps] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    if (isDemoMode) {
      setApps(DEMO_APPS);
      setAnalyses(DEMO_ANALYSES);
      setLoading(false);
      return;
    }

    const qApps = query(collection(db, 'applications'), where('userId', '==', currentUser.uid));
    const unsubApps = onSnapshot(qApps, (sn) => {
       setApps(sn.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const qAnalyses = query(collection(db, 'saved_analyses'), where('userId', '==', currentUser.uid));
    const unsubAnalyses = onSnapshot(qAnalyses, (sn) => {
       setAnalyses(sn.docs.map(d => ({ id: d.id, ...d.data() })));
       setLoading(false);
    });

    return () => { unsubApps(); unsubAnalyses(); };
  }, [currentUser]);

  const insights = useInsights(apps, analyses);

  if (loading || !insights) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="relative w-16 h-16">
            <div className="absolute inset-0 border-8 border-primary-50 rounded-full"></div>
            <div className="absolute inset-0 border-8 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="font-black text-neutral-400 uppercase tracking-[0.4em] text-[10px]">Processing Career Metrics...</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 max-w-7xl mx-auto space-y-12 pb-20">
      <header className="md:flex md:items-end md:justify-between px-2 gap-8">
         <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-primary-100 shadow-sm">
               <Activity size={12} className="animate-pulse" />
               Performance Hub
               {isDemoMode && <span className="ml-2 text-rose-500 font-bold">• Demo Node</span>}
            </div>
            <h1 className="text-6xl font-black text-neutral-900 tracking-tighter leading-none mb-3">
                Hello, {profile?.name?.split(' ')[0] || 'Navigator'}
            </h1>
            <p className="text-neutral-500 font-medium text-xl tracking-tight leading-relaxed">
              Your career trajectory is showing a <span className="text-emerald-500 font-black">+{insights.improvement}%</span> improvement in market alignment this month.
            </p>
         </div>
         <div className="flex gap-4 mt-6 md:mt-0">
             <Link to="/analyzer" className="px-8 py-4 bg-neutral-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-600 transition-all shadow-2xl shadow-neutral-900/10 flex items-center gap-2">
                New Analysis <Zap size={14} />
             </Link>
         </div>
      </header>

      {/* Hero Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
         {/* Progress Tracker Card */}
         <div className="lg:col-span-1 bg-white p-10 rounded-[3.5rem] border border-neutral-100 shadow-xl shadow-neutral-900/5 relative overflow-hidden group">
            <div className="relative z-10">
               <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black text-neutral-400 uppercase text-[10px] tracking-[0.3em]">Knowledge Growth</h3>
                  <BarChart3 className="text-primary-600" size={18} />
               </div>
               <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-7xl font-black tracking-tighter text-neutral-900">{insights.avgMatchScore}</span>
                  <span className="text-2xl font-black text-primary-500">%</span>
               </div>
               <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-8">Avg. Job Compatibility</p>
               
               <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${insights.improvement >= 0 ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                     <ArrowUpRight size={14} strokeWidth={3} />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Growth Trend</p>
                     <p className="text-xs font-bold text-emerald-950 font-mono">+{insights.improvement}% Parity Path</p>
                  </div>
               </div>
            </div>
            <Activity size={180} className="absolute -bottom-16 -right-16 text-neutral-50 group-hover:scale-110 transition-transform duration-1000 opacity-20" />
         </div>

         {/* Best Role Suggestion */}
         <div className="lg:col-span-1 bg-neutral-900 p-10 rounded-[3.5rem] text-white shadow-2xl shadow-neutral-900/40 relative overflow-hidden group border border-white/5">
            <div className="relative z-10 flex flex-col h-full justify-between">
               <div>
                  <div className="flex items-center justify-between mb-8">
                     <h3 className="font-black text-white/40 uppercase text-[10px] tracking-[0.3em]">Neural Recommendation</h3>
                     <Star className="text-yellow-400 fill-current" size={18} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary-400 mb-2">Optimal Career Path</p>
                  <h4 className="text-4xl font-black tracking-tighter mb-4 italic leading-none truncate underline decoration-primary-600 decoration-8 underline-offset-[10px]">
                      {insights.bestRole}
                  </h4>
                  <p className="text-neutral-400 font-bold text-sm leading-relaxed max-w-[200px]">
                     Your skill density and application success identify you as a prime candidate for this sector.
                  </p>
               </div>
               <Link to="/analyzer" className="mt-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-all">
                  Optimize Skill Stack <ChevronRight size={14} />
               </Link>
            </div>
            <BrainCircuit size={220} className="absolute -bottom-20 -right-20 text-white/5 group-hover:scale-110 transition-transform duration-1000" />
         </div>

         {/* Core Funnel Card */}
         <div className="lg:col-span-1 bg-primary-600 p-10 rounded-[3.5rem] text-white shadow-2xl shadow-primary-500/30 relative overflow-hidden group">
            <div className="relative z-10">
               <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black text-white/40 uppercase text-[10px] tracking-[0.3em]">Pipeline Funnel</h3>
                  <Target size={18} />
               </div>
               <div className="space-y-6">
                  <div className="flex justify-between items-end">
                     <div>
                        <p className="text-4xl font-black tracking-tight">{insights.interviews}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/60">Interviews</p>
                     </div>
                     <div className="text-right">
                        <p className="text-4xl font-black tracking-tight">{insights.offers}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/60">Offers</p>
                     </div>
                  </div>
                  <div className="w-full bg-black/10 h-3 rounded-full overflow-hidden border border-white/10">
                     <div className="bg-white h-full transition-all duration-1000" style={{ width: `${insights.overallSuccess || 5}%` }}></div>
                   </div>
                   <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/80 text-center">
                     {insights.overallSuccess}% Funnel Efficiency
                   </p>
               </div>
            </div>
            <Zap size={140} className="absolute -bottom-10 -right-10 text-white/10 group-hover:scale-110 transition-transform duration-1000" />
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
         {/* Left Side: Performance & Analytics */}
         <div className="lg:col-span-8 space-y-12">
            
            <div className="bg-white p-12 rounded-[4rem] border border-neutral-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] group">
               <div className="flex items-center justify-between mb-10">
                  <h3 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-3">
                     Strategic outreach
                     <TrendingUp className="text-primary-600" size={24} />
                  </h3>
                  <Link to="/applications" className="text-[10px] font-black text-neutral-400 uppercase tracking-widest hover:text-primary-600 transition-all">Full Pipeline</Link>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-8 bg-emerald-50 border border-emerald-100 rounded-[2.5rem] group/card hover:scale-[1.02] transition-all">
                     <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center text-emerald-600">
                           <ShieldCheck size={24} />
                        </div>
                        <div>
                           <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Referral Path</p>
                           <p className="text-2xl font-black text-emerald-950">{insights.referralSuccess}% Success</p>
                        </div>
                     </div>
                     <p className="text-emerald-800/60 font-bold text-xs leading-relaxed italic">
                        Leveraging internal nodes increases your interview probability by {Math.abs(insights.referralSuccess - insights.nonReferralSuccess)} points.
                     </p>
                  </div>

                  <div className="p-8 bg-neutral-50 border border-neutral-100 rounded-[2.5rem] group/card hover:scale-[1.02] transition-all">
                     <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center text-neutral-400">
                           <Activity size={24} />
                        </div>
                        <div>
                           <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">Cold Approach</p>
                           <p className="text-2xl font-black text-neutral-900">{insights.nonReferralSuccess}% Success</p>
                        </div>
                     </div>
                     <p className="text-neutral-500 font-bold text-xs leading-relaxed italic">
                        Standard documentation submission without social proof nodes.
                     </p>
                  </div>
               </div>
            </div>

            <div className="bg-white p-12 rounded-[4rem] border border-neutral-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] relative h-fit">
               <div className="flex items-center justify-between mb-10 px-2">
                  <h3 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-3">
                     Market Archive
                     <History className="text-primary-600" size={24} />
                  </h3>
                  <Link to="/saved-analysis" className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary-600">
                    Archives 
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {analyses.slice(0, 4).map(an => (
                    <div key={an.id} className="p-6 bg-neutral-50 rounded-3xl border border-neutral-100 hover:bg-neutral-900 hover:text-white transition-all group/item flex items-center justify-between shadow-sm">
                       <div className="flex items-center gap-4 truncate">
                          <div className="w-12 h-12 rounded-2xl bg-white text-neutral-900 group-hover/item:bg-primary-600 group-hover/item:text-white flex items-center justify-center font-black text-lg transition-all shadow-sm">
                             {an.jobTitle?.charAt(0).toUpperCase()}
                          </div>
                          <div className="truncate">
                             <p className="font-black text-neutral-900 group-hover/item:text-white text-sm truncate leading-none mb-1.5">{an.jobTitle}</p>
                             <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400 group-hover/item:text-primary-400 leading-none">Score: {an.score}%</p>
                          </div>
                       </div>
                       <ChevronRight size={16} className="text-neutral-300 group-hover/item:text-white" />
                    </div>
                  ))}
                  {analyses.length === 0 && (
                    <div className="md:col-span-2 py-16 text-center bg-neutral-50 rounded-[3rem] border border-dashed border-neutral-200">
                       <FileText size={40} className="mx-auto text-neutral-200 mb-4" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Archives Vault Empty</p>
                    </div>
                  )}
               </div>
            </div>
         </div>

         <div className="lg:col-span-4 space-y-12">
            <div className="bg-white p-10 rounded-[3.5rem] border border-neutral-100 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.05)]">
               <div className="flex items-center gap-3 mb-10">
                <Target className="text-primary-600" size={20} />
                <h3 className="font-black text-neutral-900 uppercase text-[10px] tracking-[0.3em]">Market Demand Index</h3>
               </div>
               
               <div className="space-y-8">
                  {insights.topSkills.map((skill, idx) => (
                    <div key={idx} className="group/sk animate-in fade-in slide-in-from-right-4" style={{ animationDelay: `${idx * 150}ms` }}>
                       <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-3 leading-none">
                          <span className="text-neutral-900 group-hover/sk:text-primary-600 transition-colors uppercase font-bold">{skill.name}</span>
                          <span className="text-neutral-400 flex items-center gap-1.5 font-bold">
                            {skill.count} Mentions
                          </span>
                       </div>
                       <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-neutral-900 h-full rounded-full transition-all duration-1000 group-hover/sk:bg-primary-600" style={{ width: `${(skill.count / (analyses?.length || 1)) * 100}%` }}></div>
                       </div>
                    </div>
                  ))}
                  {insights.topSkills.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-neutral-50 rounded-[2.5rem]">
                       <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest leading-loose">Insufficient Market Data.<br/>Run Analysis to Sync.</p>
                       <Link to="/analyzer" className="inline-block mt-6 text-[10px] font-black text-primary-600 uppercase tracking-widest border-b-2 border-primary-600 py-1">Benchmark JD</Link>
                    </div>
                  )}
               </div>
            </div>

            <div className="bg-emerald-50 p-10 rounded-[3.5rem] border border-emerald-100 relative group overflow-hidden shadow-emerald-500/5 text-center">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] mb-4">Strategic Tip</p>
                <p className="text-sm font-bold text-emerald-900 leading-relaxed italic underline underline-offset-8 decoration-emerald-200">
                    "Focus on adding <span className="uppercase text-emerald-600">{insights.topSkills[0]?.name || "Core Skills"}</span> to increase your average match score beyond the 75% threshold."
                </p>
            </div>
            
            <div className="bg-white p-10 rounded-[3.5rem] border border-neutral-100 shadow-sm flex flex-col items-center">
                <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.25em] mb-6">Asset Efficiency</p>
                <div className="w-20 h-20 rounded-full bg-neutral-900 flex items-center justify-center text-white mb-4 shadow-2xl shadow-neutral-900/20">
                    <span className="text-2xl font-black italic">{insights.bestResume.name.charAt(0)}</span>
                </div>
                <h5 className="font-black text-neutral-900 text-sm tracking-widest uppercase mb-1">"{insights.bestResume.name}"</h5>
                <p className="text-[9px] font-black text-primary-600 uppercase tracking-widest">{insights.bestResume.rate}% Success</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
