import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { calculateROI, formatINR } from '../utils/roiCalculator.js';
import universities from '../data/universities.json';

export default function ROICalculator() {
  const { profile } = useApp();
  const defaultU = profile.selectedUniversity || universities[0];

  const [selectedId, setSelectedId] = useState(defaultU.id);
  const [loanPct, setLoanPct] = useState(70);
  const [conversionRate, setConversionRate] = useState(83);
  const [tenure, setTenure] = useState(84);

  const u = useMemo(() => universities.find(u => u.id === selectedId) || universities[0], [selectedId]);
  const totalCost = u.fees_inr + u.living_inr;
  const loanAmount = Math.round(totalCost * loanPct / 100);

  const roi = useMemo(() => calculateROI(u, loanAmount, conversionRate), [u, loanAmount, conversionRate]);

  // What-if simulator
  const [whatIfGRE, setWhatIfGRE] = useState(0);
  const [whatIfCountry, setWhatIfCountry] = useState('');

  const baseAdmit = (() => {
    let p = u.admit_base;
    if (profile.gre && u.gre_cutoff > 0) p = Math.min(0.97, Math.max(0.05, p + (profile.gre - u.gre_cutoff) / 20 * 0.15));
    return Math.round(p * 100);
  })();

  const whatIfAdmit = (() => {
    let p = u.admit_base;
    const gre = (profile.gre || 315) + whatIfGRE;
    if (u.gre_cutoff > 0) p = Math.min(0.97, Math.max(0.05, p + (gre - u.gre_cutoff) / 20 * 0.15));
    return Math.round(p * 100);
  })();

  return (
    <div className="page-content" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 className="display-md">ROI Calculator 💰</h1>
        <p className="body" style={{ marginTop: 4 }}>Simulate your exact financial returns before committing</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <h3 className="title" style={{ marginBottom: 20 }}>Configuration</h3>

            <div style={{ marginBottom: 20 }}>
              <label className="label">Select University</label>
              <select className="input" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                {universities.map(u => <option key={u.id} value={u.id}>{u.name} — {u.program}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <label className="label" style={{ marginBottom: 0 }}>Loan Coverage</label>
                <span style={{ fontWeight: 700, color: 'var(--purple-light)' }}>{loanPct}% = {formatINR(loanAmount)}</span>
              </div>
              <input type="range" className="slider" min={20} max={95} step={5} value={loanPct} onChange={e => setLoanPct(Number(e.target.value))} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="caption">20%</span>
                <span className="caption">95%</span>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <label className="label" style={{ marginBottom: 0 }}>USD → INR Rate</label>
                <span style={{ fontWeight: 700, color: 'var(--blue-light)' }}>₹{conversionRate}</span>
              </div>
              <input type="range" className="slider" min={75} max={95} step={1} value={conversionRate} onChange={e => setConversionRate(Number(e.target.value))} />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <label className="label" style={{ marginBottom: 0 }}>Loan Tenure</label>
                <span style={{ fontWeight: 700, color: 'var(--gold)' }}>{tenure} months ({(tenure / 12).toFixed(1)} yrs)</span>
              </div>
              <input type="range" className="slider" min={36} max={120} step={12} value={tenure} onChange={e => setTenure(Number(e.target.value))} />
            </div>
          </div>

          {/* What-If Simulator */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(124,58,237,0.08))', border: '1px solid rgba(59,130,246,0.2)' }}>
            <h3 className="title" style={{ marginBottom: 4 }}>🎯 What-If Simulator</h3>
            <p className="body" style={{ fontSize: '0.85rem', marginBottom: 20 }}>See how changes affect your admit probability</p>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <label className="label" style={{ marginBottom: 0 }}>GRE Improvement</label>
                <span style={{ fontWeight: 700, color: 'var(--green)' }}>+{whatIfGRE} pts</span>
              </div>
              <input type="range" className="slider" min={0} max={20} step={1} value={whatIfGRE} onChange={e => setWhatIfGRE(Number(e.target.value))} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="card-glass" style={{ padding: '14px', borderRadius: 12, textAlign: 'center' }}>
                <div className="caption">Current Admit</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--blue)' }}>{baseAdmit}%</div>
              </div>
              <div className="card-glass" style={{ padding: '14px', borderRadius: 12, textAlign: 'center' }}>
                <div className="caption">After Improvement</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: whatIfAdmit > baseAdmit ? 'var(--green)' : 'var(--text-primary)' }}>
                  {whatIfAdmit}% {whatIfAdmit > baseAdmit ? `↑+${whatIfAdmit - baseAdmit}%` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <span style={{ fontSize: '1.8rem' }}>{u.logo}</span>
              <div>
                <h3 className="title">{u.name}</h3>
                <p className="caption">{u.program} · {u.duration_months} months</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                { label: 'Total Investment', value: formatINR(totalCost), big: true },
                { label: 'Loan Amount', value: formatINR(loanAmount), color: 'var(--gold)' },
                { label: 'Self Funding', value: formatINR(totalCost - loanAmount), color: 'var(--text-secondary)' },
                { label: 'Annual Salary (USD)', value: `$${(u.avg_salary_usd / 1000).toFixed(0)}K`, color: 'var(--green)' },
                { label: 'Annual Salary (INR)', value: formatINR(roi.annualSalaryINR), color: 'var(--green)', big: true },
                { label: 'Monthly EMI', value: `₹${roi.emi.toLocaleString('en-IN')}`, color: 'var(--purple-light)' },
                { label: 'EMI % of Salary', value: `${roi.emiPctOfSalary}%`, color: roi.emiPctOfSalary < 20 ? 'var(--green)' : roi.emiPctOfSalary < 35 ? 'var(--gold)' : 'var(--red)' },
                { label: 'Break-even after joining', value: `${roi.breakEvenMonths} months`, color: 'var(--blue)' },
                { label: '10-Year Net Gain', value: formatINR(roi.tenYearGain), color: 'var(--purple-light)', big: true },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span style={{ fontWeight: row.big ? 800 : 600, fontSize: row.big ? '1.1rem' : '0.95rem', color: row.color || 'var(--text-primary)' }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Verdict */}
          <div className="card" style={{ background: roi.emiPctOfSalary < 20 ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)', border: `1px solid ${roi.emiPctOfSalary < 20 ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}` }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>{roi.emiPctOfSalary < 20 ? '🟢' : roi.emiPctOfSalary < 35 ? '🟡' : '🔴'}</div>
            <h3 className="title" style={{ marginBottom: 8 }}>
              {roi.emiPctOfSalary < 20 ? 'Excellent ROI — Highly Recommended' : roi.emiPctOfSalary < 35 ? 'Good ROI — Worth Considering' : 'High EMI Burden — Plan Carefully'}
            </h3>
            <p className="body" style={{ fontSize: '0.875rem' }}>
              Your EMI of ₹{roi.emi.toLocaleString('en-IN')}/month is {roi.emiPctOfSalary}% of your starting salary. You'll break even in just {roi.breakEvenMonths} months and earn {formatINR(roi.tenYearGain)} net over 10 years.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
