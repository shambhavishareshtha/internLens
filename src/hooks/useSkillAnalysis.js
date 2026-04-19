import { useMemo } from 'react';
import { ENGINEERING_SKILLS } from '../constants/engineeringSkills';

export const useSkillAnalysis = (jdText, userSkills) => {
  return useMemo(() => {
    if (!jdText.trim()) return null;

    const lowerJD = jdText.toLowerCase();
    
    // 1. Extraction with "Source Context"
    // We try to find where in the text the skill was mentioned for "Explainability"
    const extractedSkills = ENGINEERING_SKILLS.filter(skill => 
      lowerJD.includes(skill.toLowerCase())
    );

    const matched = extractedSkills.filter(s => userSkills.includes(s.toLowerCase()));
    const missing = extractedSkills.filter(s => !userSkills.includes(s.toLowerCase()));
    
    const totalRequired = extractedSkills.length;
    const matchedCount = matched.length;
    const missingCount = missing.length;
    
    const score = totalRequired > 0 
      ? Math.round((matchedCount / totalRequired) * 100) 
      : 0;

    // 2. Logic-based "Why" Explanations
    const gapAnalysis = missing.map(skill => {
        let reason = `The employer explicitly mentioned '${skill.toUpperCase()}' as a requirement for this position.`;
        if (['react', 'vue', 'angular', 'javascript', 'html', 'css'].includes(skill.toLowerCase())) {
            reason = `This is a Frontend-heavy role. Your profile lacks '${skill.toUpperCase()}', which is foundational for modern web interfaces.`;
        } else if (['node.js', 'python', 'java', 'sql', 'mongodb', 'postgresql', 'express'].includes(skill.toLowerCase())) {
            reason = `Backend architectural skills like '${skill.toUpperCase()}' are prioritized here for data processing and server-side logic.`;
        } else if (['docker', 'aws', 'kubernetes', 'jenkins', 'git'].includes(skill.toLowerCase())) {
            reason = `Operational skills like '${skill.toUpperCase()}' are required for the CI/CD and deployment lifecycle of the product.`;
        } else if (['dsa', 'system design'].includes(skill.toLowerCase())) {
            reason = `Foundational CS concepts like '${skill.toUpperCase()}' are requested, likely for the technical interview screening phase.`;
        }
        return { skill, reason };
    });

    // 3. Role Suitability Mapping
    const categories = {
        Frontend: ['react', 'javascript', 'html', 'css', 'tailwind', 'vue', 'typescript'],
        Backend: ['node.js', 'python', 'sql', 'mongodb', 'postgresql', 'express', 'java', 'php'],
        DevOps: ['docker', 'aws', 'kubernetes', 'jenkins', 'linux', 'git'],
        Data: ['python', 'sql', 'machine learning', 'tensorflow', 'pandas'],
        General: ['dsa', 'git', 'agile']
    };

    const roleScores = Object.entries(categories).map(([role, skills]) => {
        const roleRequired = extractedSkills.filter(s => skills.includes(s.toLowerCase()));
        const roleMatched = roleRequired.filter(s => userSkills.includes(s.toLowerCase()));
        const roleMatchRate = roleRequired.length > 0 ? (roleMatched.length / roleRequired.length) : 0;
        return { role, matchRate: roleMatchRate, count: roleRequired.length };
    }).filter(r => r.count > 0);

    const primaryRole = roleScores.sort((a, b) => b.matchRate - a.matchRate)[0]?.role || "General Intern";

    return {
      score,
      totalRequired,
      matchedCount,
      missingCount,
      matched,
      missing,
      gapAnalysis,
      primaryRole,
      extractedSkills
    };
  }, [jdText, userSkills]);
};
