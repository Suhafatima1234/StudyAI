// Loan Eligibility Rule Engine — Poonawalla Finance

export function checkEligibility(profile) {
  let score = 0;
  const breakdown = [];

  // University tier scoring
  const rank = profile.selectedUniversity?.rank || 200;
  if (rank < 50) { score += 30; breakdown.push({ label: "University Ranking (Top 50)", points: 30, max: 30 }); }
  else if (rank < 100) { score += 25; breakdown.push({ label: "University Ranking (Top 100)", points: 25, max: 30 }); }
  else if (rank < 200) { score += 18; breakdown.push({ label: "University Ranking (Top 200)", points: 18, max: 30 }); }
  else { score += 10; breakdown.push({ label: "University Ranking (200+)", points: 10, max: 30 }); }

  // Course employability
  const field = profile.field || "CS";
  if (field === "CS" || field === "Data Science") { score += 25; breakdown.push({ label: "High-Demand Field (CS/Data Science)", points: 25, max: 25 }); }
  else if (field === "MBA") { score += 22; breakdown.push({ label: "High-Demand Field (MBA)", points: 22, max: 25 }); }
  else { score += 15; breakdown.push({ label: "Field Employability", points: 15, max: 25 }); }

  // Co-applicant income
  const income = profile.coApplicantIncome || 600000;
  if (income > 1200000) { score += 25; breakdown.push({ label: "Co-applicant Income (>₹12L)", points: 25, max: 25 }); }
  else if (income > 800000) { score += 20; breakdown.push({ label: "Co-applicant Income (>₹8L)", points: 20, max: 25 }); }
  else if (income > 500000) { score += 15; breakdown.push({ label: "Co-applicant Income (>₹5L)", points: 15, max: 25 }); }
  else { score += 8; breakdown.push({ label: "Co-applicant Income (<₹5L)", points: 8, max: 25 }); }

  // Academic performance
  const cgpa = profile.cgpa || 7.5;
  if (cgpa >= 8.5) { score += 20; breakdown.push({ label: "Academic Score (CGPA 8.5+)", points: 20, max: 20 }); }
  else if (cgpa >= 7.5) { score += 15; breakdown.push({ label: "Academic Score (CGPA 7.5+)", points: 15, max: 20 }); }
  else if (cgpa >= 7.0) { score += 10; breakdown.push({ label: "Academic Score (CGPA 7.0+)", points: 10, max: 20 }); }
  else { score += 5; breakdown.push({ label: "Academic Score (Below 7.0)", points: 5, max: 20 }); }

  // Determine loan offer
  let offer;
  if (score >= 70) {
    offer = { eligible: true, maxLoan: 3500000, rate: 10.5, tier: "Premium", moratoriumMonths: 24 };
  } else if (score >= 50) {
    offer = { eligible: true, maxLoan: 2000000, rate: 11.5, tier: "Standard", moratoriumMonths: 18 };
  } else if (score >= 35) {
    offer = { eligible: true, maxLoan: 1000000, rate: 13.0, tier: "Basic", moratoriumMonths: 12 };
  } else {
    offer = { eligible: false, maxLoan: 0, rate: 0, tier: "Not Eligible", moratoriumMonths: 0 };
  }

  return { score, breakdown, offer };
}

export function calculateEMI(principal, annualRate, tenureMonths) {
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) return principal / tenureMonths;
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) / (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi);
}
