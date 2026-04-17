import universities from '../data/universities.json';

export function matchUniversities(profile) {
  const { field, country, budget, gre } = profile;
  const cgpa = profile.cgpaNum || parseFloat(profile.cgpa) || 7.5;

  let filtered = universities.filter(u => {
    const fieldMatch = !field || field === 'Any' || u.field === field;
    const countryMatch = !country || country === 'Any' || u.country === country;
    return fieldMatch && countryMatch;
  });

  const scored = filtered.map(u => {
    let score = 0;

    // Ranking weight 30%
    const rankScore = Math.max(0, 100 - u.rank) / 100;
    score += rankScore * 30;

    // Placement weight 30%
    const salaryScore = Math.min(u.avg_salary_usd / 150000, 1);
    score += salaryScore * 30;

    // Affordability weight 20%
    const totalCost = u.fees_inr + u.living_inr;
    const affordability = budget ? Math.max(0, 1 - (totalCost - budget * 100000) / (budget * 100000)) : 0.6;
    score += Math.min(1, Math.max(0, affordability)) * 20;

    // Admit probability (adjusted by GRE/CGPA)
    let admitProb = u.admit_base;
    if (gre && u.gre_cutoff > 0) {
      const greBoost = (gre - u.gre_cutoff) / 20;
      admitProb = Math.min(0.97, Math.max(0.05, admitProb + greBoost * 0.15));
    }
    if (cgpa) {
      const cgpaBoost = (cgpa - u.cgpa_cutoff) / 3;
      admitProb = Math.min(0.97, Math.max(0.05, admitProb + cgpaBoost * 0.1));
    }

    // Admit chance weight 20%
    score += admitProb * 20;

    // Category
    let category;
    if (admitProb < 0.50) category = 'dream';
    else if (admitProb < 0.78) category = 'target';
    else category = 'safe';

    return { ...u, score: Math.round(score * 10) / 10, admitProb: Math.round(admitProb * 100), category };
  });

  return scored.sort((a, b) => b.score - a.score);
}

export function computeReadinessScore(profile) {
  let academic = 0, financial = 0, tests = 0, prep = 0;

  // Academic
  const cgpa = profile.cgpa || 0;
  academic = cgpa >= 9.0 ? 5 : cgpa >= 8.5 ? 4 : cgpa >= 7.5 ? 3 : cgpa >= 7.0 ? 2 : 1;

  // Test scores (GRE/IELTS)
  const gre = profile.gre || 0;
  tests = gre >= 325 ? 5 : gre >= 318 ? 4 : gre >= 310 ? 3 : gre >= 300 ? 2 : 1;

  // Financial readiness
  const budget = profile.budget || 0;
  financial = budget >= 50 ? 5 : budget >= 35 ? 4 : budget >= 20 ? 3 : budget >= 10 ? 2 : 1;

  // Application prep (defaults to low)
  prep = 2;

  const total = Math.round(((academic + financial + tests + prep) / 20) * 100);
  return { total, academic, financial, tests, prep };
}
