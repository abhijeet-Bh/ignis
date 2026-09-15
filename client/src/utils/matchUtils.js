export const calculateMatch = (job, settings) => {
  const expMin = job.experience_min !== null && job.experience_min !== undefined && job.experience_min !== '' ? Number(job.experience_min) : null;
  const expMax = job.experience_max !== null && job.experience_max !== undefined && job.experience_max !== '' ? Number(job.experience_max) : null;
  const userExperience = settings?.user_experience ? Number(settings.user_experience) : 0;
  
  let experienceMatch = 100;
  let hasExpReq = false;

  if (expMin !== null || expMax !== null) {
    hasExpReq = true;
    if (expMin !== null && expMax !== null) {
      if (userExperience >= expMin) experienceMatch = 100;
      else experienceMatch = Math.round((userExperience / expMin) * 100);
    } else if (expMin !== null) {
      if (userExperience >= expMin) experienceMatch = 100;
      else experienceMatch = Math.round((userExperience / expMin) * 100);
    } else if (expMax !== null) {
      experienceMatch = 100;
    }
  }

  const jobSkills = typeof job.skills === 'string' ? JSON.parse(job.skills || '[]') : (job.skills || []);
  const userSkills = typeof settings?.user_skills === 'string' ? JSON.parse(settings.user_skills || '[]') : (settings?.user_skills || []);
  let skillsMatch = 100;
  if (jobSkills.length > 0) {
    const matchedSkills = jobSkills.filter(js => userSkills.map(s => s.toLowerCase()).includes(js.toLowerCase()));
    skillsMatch = Math.round((matchedSkills.length / jobSkills.length) * 100);
  }

  const confidenceMatch = job.confidence ? (job.confidence / 5) * 100 : 0;
  
  let overallMatch = 0;
  let hasMatchData = false;
  let hasAtsScore = false;
  let atsScore = 0;

  if (job.ats_score !== undefined && job.ats_score !== null) {
    hasMatchData = true;
    hasAtsScore = true;
    atsScore = job.ats_score;
    // New weighted formula: ATS 60%, Exp 15%, Skills 15%, Conf 10%
    overallMatch = Math.round((atsScore * 0.60) + (experienceMatch * 0.15) + (skillsMatch * 0.15) + (confidenceMatch * 0.10));
  } else if (hasExpReq || jobSkills.length > 0 || job.confidence > 0) {
    hasMatchData = true;
    let total = 0;
    let count = 0;
    if (hasExpReq) { total += experienceMatch; count++; }
    if (jobSkills.length > 0) { total += skillsMatch; count++; }
    if (job.confidence > 0) { total += confidenceMatch; count++; }
    overallMatch = count > 0 ? Math.round(total / count) : 0;
  }

  return {
    hasMatchData,
    hasAtsScore,
    atsScore,
    overallMatch,
    experienceMatch,
    skillsMatch,
    confidenceMatch,
    jobSkills,
    userSkills,
    expMin,
    expMax,
    hasExpReq
  };
};

export const getMatchColor = (percent) => {
  if (percent >= 80) return 'text-emerald-400';
  if (percent >= 50) return 'text-amber-400';
  return 'text-rose-400';
};

export const getMatchBgColor = (percent) => {
  if (percent >= 80) return 'bg-emerald-500';
  if (percent >= 50) return 'bg-amber-500';
  return 'bg-rose-500';
};
