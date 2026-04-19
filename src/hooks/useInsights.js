import { useMemo } from 'react';

export const useInsights = (apps, savedAnalyses) => {
  return useMemo(() => {
    if (!apps || !savedAnalyses) return null;

    // 1. Core App Metrics
    const total = apps.length;
    const totalAnalyses = savedAnalyses.length;
    
    // 2. Average Match Score Tracker
    const avgMatchScore = totalAnalyses > 0 
      ? Math.round(savedAnalyses.reduce((acc, curr) => acc + (curr.score || 0), 0) / totalAnalyses)
      : 0;

    // Improvement Trend (Dummy but based on data chronology)
    const sortedAnalyses = [...savedAnalyses].sort((a,b) => (a.timestamp?.seconds || 0) - (b.timestamp?.seconds || 0));
    const firstScore = sortedAnalyses[0]?.score || 0;
    const lastScore = sortedAnalyses[sortedAnalyses.length - 1]?.score || 0;
    const improvement = lastScore - firstScore;

    // 3. Best Role Recommendation (Skill-based)
    // Map of skills to categories
    const categories = {
        Frontend: ['react', 'javascript', 'html', 'css', 'tailwind', 'vue', 'typescript'],
        Backend: ['node.js', 'python', 'sql', 'mongodb', 'postgresql', 'express', 'java'],
        DevOps: ['docker', 'aws', 'kubernetes', 'jenkins', 'git'],
        "Data Eng": ['python', 'sql', 'machine learning', 'tensorflow', 'pandas']
    };

    // Calculate which category appearing most in applications OR has most match in analyses
    // For now, let's look at applications status success
    const roleSuccess = {};
    apps.filter(a => ['Selected', 'Interview'].includes(a.status)).forEach(app => {
        const role = app.role.toLowerCase();
        Object.entries(categories).forEach(([cat, skills]) => {
            if (skills.some(s => role.includes(s)) || role.includes(cat.toLowerCase())) {
                roleSuccess[cat] = (roleSuccess[cat] || 0) + 1;
            }
        });
    });

    const bestRole = Object.entries(roleSuccess).sort((a,b) => b[1] - a[1])[0]?.[0] || 
                      (totalAnalyses > 0 ? "General Engineering" : "Initializing...");

    const interviews = apps.filter(a => a.status === 'Interview').length;
    const offers = apps.filter(a => a.status === 'Selected').length;
    const overallSuccess = total > 0 ? Math.round((offers / total) * 100) : 0;

    // 4. Referral Analysis
    const withRef = apps.filter(a => a.hasReferral);
    const withoutRef = apps.filter(a => !a.hasReferral);
    
    const referralSuccess = withRef.length > 0 
      ? Math.round((withRef.filter(a => ['Selected', 'Interview'].includes(a.status)).length / withRef.length) * 100) 
      : 0;
      
    const nonReferralSuccess = withoutRef.length > 0 
      ? Math.round((withoutRef.filter(a => ['Selected', 'Interview'].includes(a.status)).length / withoutRef.length) * 100) 
      : 0;

    // 5. Resume Asset Performance
    const resumeMap = {};
    apps.forEach(app => {
      const res = app.resumeVersion || 'Default';
      if (!resumeMap[res]) resumeMap[res] = { total: 0, success: 0 };
      resumeMap[res].total++;
      if (['Interview', 'Selected'].includes(app.status)) resumeMap[res].success++;
    });
    
    let bestResume = { name: 'n/a', rate: 0 };
    Object.keys(resumeMap).forEach(key => {
      const rate = Math.round((resumeMap[key].success / resumeMap[key].total) * 100);
      if (rate >= bestResume.rate) bestResume = { name: key, rate };
    });

    // 6. Market Skill Demand
    const skillCounts = {};
    savedAnalyses?.forEach(ana => {
      ana.extractedSkills?.forEach(skill => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name: name.toUpperCase(), count }));

    return {
      overallSuccess,
      referralSuccess,
      nonReferralSuccess,
      bestResume,
      topSkills,
      avgMatchScore,
      improvement,
      bestRole,
      totalApps: total,
      interviews,
      offers
    };
  }, [apps, savedAnalyses]);
};
