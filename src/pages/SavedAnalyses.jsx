import React, { useState, useEffect } from 'react';
import { db, isDemoMode } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { History, Trash2, Calendar, Target, ChevronRight, Briefcase, Clock, Search, Sparkles } from 'lucide-react';

const DEMO_ANALYSES = [
  { id: 'a1', jobTitle: 'Atlassian SDE Intern', score: 72, extractedSkills: ['React', 'Node.js', 'SQL', 'Git'], matched: ['React', 'Git'], missing: ['Node.js', 'SQL'], jdText: 'We are looking for a Junior SDE Intern to join our team. Must know React and Git. SQL knowledge is a huge plus.', timestamp: { seconds: Date.now()/1000 - 86400 } },
  { id: 'a2', jobTitle: 'Meta Frontend', score: 85, extractedSkills: ['React', 'JavaScript', 'Tailwind', 'CSS'], matched: ['React', 'JavaScript', 'Tailwind', 'CSS'], missing: [], jdText: 'Build high-fidelity interfaces using modern React and Tailwind CSS.', timestamp: { seconds: Date.now()/1000 } }
];

const SavedAnalyses = () => {
  const { currentUser } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    if (isDemoMode) {
      setAnalyses(DEMO_ANALYSES);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'saved_analyses'), where('userId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAnalyses(data.sort((a, b) => {
          const tA = a.timestamp?.seconds || 0;
          const tB = b.timestamp?.seconds || 0;
          return tB - tA;
      }));
      setLoading(false);
    }, (error) => {
        console.error("SavedAnalyses snap error", error);
        setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  const deleteAnalysis = async (id) => {
    if (window.confirm('Delete this historical record permanently?')) {
      if (isDemoMode) {
        setAnalyses(analyses.filter(a => a.id !== id));
        if (selectedAnalysis?.id === id) setSelectedAnalysis(null);
        return;
      }
      try {
          await deleteDoc(doc(db, 'saved_analyses', id));
          if (selectedAnalysis?.id === id) setSelectedAnalysis(null);
      } catch (err) {
          console.error("Delete error", err);
      }
    }
  };

  const filteredAnalyses = analyses.filter(a => 
    (a.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (a.extractedSkills?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  if (loading) {
      return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
              <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-8 border-primary-50 rounded-full"></div>
                  <div className="absolute inset-0 border-8 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="font-black text-neutral-400 uppercase tracking-[0.4em] text-xs">Accessing Audit Vault...</p>
          </div>
      );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000 max-w-7xl mx-auto">
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-primary-100 shadow-sm">
           <History size={12} />
           Intelligence Archives
           {isDemoMode && <span className="ml-2 text-rose-500">• Demo Mode</span>}
        </div>
        <h1 className="text-5xl font-black text-neutral-900 tracking-tight flex items-center gap-4">
          Saved Analyses
          <History className="text-primary-600" size={40} />
        </h1>
        <p className="text-neutral-500 font-medium text-xl mt-2 tracking-tight">Review and benchmark your historical job description matches.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Archives Ledger */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-white p-2 border border-neutral-100 rounded-[2rem] shadow-sm focus-within:ring-8 focus-within:ring-primary-500/5 transition-all">
              <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-300" size={18} />
                <input 
                  type="text" 
                  placeholder="Filter logs by role or skill..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-transparent outline-none font-bold text-sm text-neutral-900"
                />
              </div>
           </div>

           <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-3 scrollbar-hide pb-12">
             {filteredAnalyses.map(analysis => (
               <button
                 key={analysis.id}
                 onClick={() => setSelectedAnalysis(analysis)}
                 className={`w-full text-left p-8 rounded-[2.5rem] border transition-all duration-500 group relative overflow-hidden ${
                   selectedAnalysis?.id === analysis.id 
                     ? 'bg-neutral-900 border-neutral-900 text-white shadow-2xl scale-[1.02]' 
                     : 'bg-white border-neutral-100 text-neutral-900 hover:border-primary-200 hover:bg-neutral-50/50 shadow-sm'
                 }`}
               >
                 <div className="relative z-10">
                   <div className="flex justify-between items-start mb-6">
                      <div className={`p-3 rounded-2xl ${selectedAnalysis?.id === analysis.id ? 'bg-primary-500/20 text-primary-400' : 'bg-neutral-100 text-neutral-400 group-hover:bg-primary-50 group-hover:text-primary-600'} transition-colors`}>
                        <Briefcase size={20} />
                      </div>
                      <span className={`text-[12px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-3 py-1 rounded-xl`}>
                        {analysis.score}%
                      </span>
                   </div>
                   <h3 className="font-black text-lg tracking-tight mb-1 truncate">{analysis.jobTitle || 'Career Opportunity'}</h3>
                   <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-40">
                      <Calendar size={12} />
                      {analysis.timestamp ? new Date(analysis.timestamp.seconds * 1000).toLocaleDateString() : 'Historical'}
                   </div>
                 </div>
                 {selectedAnalysis?.id === analysis.id && (
                   <div className="absolute top-0 right-0 p-8">
                     <ChevronRight className="text-primary-500/30" size={40} />
                   </div>
                 )}
               </button>
             ))}

             {filteredAnalyses.length === 0 && (
                <div className="py-20 text-center animate-in fade-in zoom-in-95 duration-700">
                    <div className="inline-flex p-8 rounded-[2rem] bg-neutral-100 text-neutral-300 mb-6 border border-neutral-100">
                      <Clock size={32} strokeWidth={1.5} />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400">Vault Currently Empty</p>
                </div>
             )}
           </div>
        </div>

        {/* Detailed Audit View */}
        <div className="lg:col-span-8">
           {selectedAnalysis ? (
             <div className="bg-white rounded-[3.5rem] border border-neutral-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] overflow-hidden animate-in slide-in-from-right-8 duration-700">
                <div className="p-12 border-b border-neutral-50 flex justify-between items-center bg-neutral-50/30">
                   <div>
                      <div className="inline-flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
                        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">System Audit: {selectedAnalysis.id.slice(0, 8)}</p>
                      </div>
                      <h2 className="text-4xl font-black text-neutral-900 tracking-tight">{selectedAnalysis.jobTitle || 'Role Benchmark'}</h2>
                   </div>
                   <button 
                     onClick={() => deleteAnalysis(selectedAnalysis.id)}
                     className="p-5 text-neutral-300 hover:text-rose-600 hover:bg-rose-50 rounded-3xl transition-all border border-transparent hover:border-rose-100"
                   >
                     <Trash2 size={24} />
                   </button>
                </div>

                <div className="p-12 space-y-12">
                   <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                      <div className="md:col-span-12 bg-neutral-900 p-10 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-neutral-900/30 relative overflow-hidden group">
                         <div className="relative z-10 mb-8 md:mb-0">
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary-400 mb-4">Competency Index</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-7xl font-black tracking-tighter">{selectedAnalysis.score}</span>
                                <span className="text-3xl font-black text-primary-500 opacity-50">%</span>
                            </div>
                         </div>
                         
                         <div className="relative z-10 max-w-sm md:text-right">
                             <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest mb-4 border border-white/10">
                                <Sparkles size={12} className="text-primary-400" />
                                Contextual Verdict
                             </div>
                             <p className="text-neutral-400 font-bold leading-relaxed italic">
                                "{selectedAnalysis.score >= 70 
                                  ? "High-probability placement identified. Market demand for this specific technology stack is synchronized with your current profile assets."
                                  : selectedAnalysis.score >= 40 
                                    ? "Potential growth target. Tactical improvements in the missing technical sectors will pivot this into a high-confidence lead."
                                    : "Major architectural variance. Employer demands significant skill-pivoting or experience density outside current nodes."}"
                             </p>
                         </div>
                         <Target size={200} className="absolute -bottom-16 -right-16 text-white/[0.02] group-hover:scale-110 transition-transform duration-1000" />
                      </div>
                   </div>

                   <div className="space-y-12">
                      <div>
                         <div className="flex items-center gap-3 mb-6">
                            <div className="bg-primary-50 p-2 rounded-lg text-primary-600">
                                <History size={16} />
                            </div>
                            <p className="text-[10px] font-black text-neutral-900 uppercase tracking-[0.2em]">Requirement Documentation</p>
                         </div>
                         <div className="flex flex-wrap gap-3">
                            {selectedAnalysis.extractedSkills?.map(skill => (
                               <div key={skill} className="px-5 py-3 bg-neutral-50 text-neutral-900 border border-neutral-100 rounded-2xl text-[11px] font-black uppercase tracking-[0.1em] shadow-sm hover:border-primary-200 transition-all">
                                  {skill}
                               </div>
                            ))}
                         </div>
                      </div>

                      <div className="bg-neutral-50 rounded-[3rem] border border-neutral-100 p-10 relative group">
                         <div className="flex items-center justify-between mb-6">
                            <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] ml-1">Original Job Descriptor</p>
                            <Briefcase size={16} className="text-neutral-200" />
                         </div>
                         <div className="text-sm font-medium text-neutral-600 leading-loose max-h-[300px] overflow-y-auto scrollbar-hide pr-4 italic">
                            {selectedAnalysis.jdText}
                         </div>
                         <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-neutral-50 to-transparent pointer-events-none rounded-b-[3rem]"></div>
                      </div>
                   </div>
                </div>
             </div>
           ) : (
             <div className="bg-white border border-neutral-100 rounded-[4rem] p-32 flex flex-col items-center justify-center text-center shadow-sm">
                <div className="bg-neutral-50 p-12 rounded-[2.5rem] text-neutral-200 mb-10 border border-neutral-50 shadow-inner">
                   <Target size={64} strokeWidth={1} className="animate-pulse" />
                </div>
                <h3 className="text-3xl font-black text-neutral-900 mb-4 tracking-tight">Access Historical Data</h3>
                <p className="text-neutral-500 font-medium text-lg max-w-sm leading-relaxed">Select an entry from your Archives to perform a deep-dive into past job market trends and your compatibility evolution.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default SavedAnalyses;
