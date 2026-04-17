export function calculateROI(university, loanAmount, conversionRate = 83) {
  const totalInvestment = university.fees_inr + university.living_inr;
  const annualSalaryINR = university.avg_salary_usd * conversionRate;
  const monthlySalaryINR = annualSalaryINR / 12;

  // EMI calc (84 months = 7 years tenure)
  const principal = loanAmount || totalInvestment * 0.7;
  const annualRate = 10.5;
  const monthlyRate = annualRate / 12 / 100;
  const tenure = 84;
  const emi = Math.round(principal * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1));
  const totalInterest = emi * tenure - principal;

  const totalCostWithInterest = totalInvestment + totalInterest;
  const breakEvenMonths = Math.ceil(totalCostWithInterest / monthlySalaryINR);
  const tenYearGain = annualSalaryINR * 10 - totalCostWithInterest;
  const emiPctOfSalary = Math.round((emi / monthlySalaryINR) * 100);

  return {
    totalInvestment,
    annualSalaryINR,
    monthlySalaryINR,
    emi,
    totalInterest,
    breakEvenMonths,
    tenYearGain,
    emiPctOfSalary,
    loanAmount: principal,
  };
}

export function formatINR(amount) {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}
