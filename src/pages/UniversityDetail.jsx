import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import universities from '../data/universities.json';
import { calculateROI, formatINR } from '../utils/roiCalculator.js';

const alumni = [
  { name: 'Priya Sharma', year: '2023', job: 'Software Engineer @ Google', salary: '$145K', avatar: '👩‍💻' },
  { name: 'Rahul Mehta', year: '2022', job: 'Data Scientist @ Microsoft', salary: '$128K', avatar: '👨‍💻' },
  { name: 'Ananya Singh', year: '2023', job: 'ML Engineer @ Meta', salary: '$155K', avatar: '👩‍🔬' },
];

const categoryColor = { dream: '#ef4444', target: '#3b82f6', safe: '#10b981' };

export default function UniversityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile, addToCompare, updateProfile } = useApp();

  const u = useMemo(() => universities.find(u => u.id === id), [id]);
  if (!u) return <div className="page-content">University not found</div>;

  const admitProb = (() => {
    let p = u.admit_base;
    if (profile.gre && u.gre_cutoff > 0) p = Math.min(0.97, Math.max(0.05, p + (profile.gre - u.gre_cutoff) / 20 * 0.15));
    if (profile.cgpa) p = Math.min(0.97, Math.max(0.05, p + (profile.cgpa - u.cgpa_cutoff) / 3 * 0.1));
    return Math.round(p * 100);
  })();

  const category = admitProb < 50 ? 'dream' : admitProb < 78 ? 'target' : 'safe';
  const roi = calculateROI(u, (u.fees_inr + u.living_inr) * 0.7);

  return (
    <div className="page-content" style={{ paddingTop: 32, paddingBottom: 48 }}>
      {/* Back */}
      <button className="btn btn-ghost" style={{ marginBottom: 20, padding: '8px 0' }} onClick={() => navigate('/universities')}>
        ← Back to Explorer
      </button>

      {/* Hero */}
      <div className="card card-gradient" style={{ padding: '32px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', border: '1px solid rgba(124,58,237,0.2)' }}>
              {u.logo}
            </div>
            <div>
              <h1 className="display-md">{u.name}</h1>
              <p className="body" style={{ fontSize: '0.95rem' }}>{u.program}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-purple">#{u.rank} Ranked</span>
                <span className="badge badge-blue">{u.city}</span>
                <span className="badge badge-gold">{u.duration_months} months</span>
                <span className="badge" style={{ background: `${categoryColor[category]}22`, color: categoryColor[category], border: `1px solid ${categoryColor[category]}44`, textTransform: 'capitalize' }}>{category}</span>
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="caption" style={{ marginBottom: 4 }}>Your Admit Chance</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 800, color: categoryColor[category] }}>{admitProb}%</div>
          </div>
        </div>

        {/* Admit bar */}
        <div style={{ marginTop: 20 }}>
          <div className={`admit-bar-track`} style={{ height: 10 }}>
            <div className={`admit-bar-fill admit-${category}`} style={{ width: `${admitProb}%`, height: '100%', borderRadius: 5 }} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* ROI Breakdown */}
        <div className="card">
          <h2 className="display-md" style={{ marginBottom: 20, fontSize: '1.2rem' }}>💰 Financial Overview</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Tuition Fees', value: formatINR(u.fees_inr), color: 'var(--red)' },
              { label: 'Living Expenses', value: formatINR(u.living_inr), color: 'var(--gold)' },
              { label: 'Total Investment', value: formatINR(u.fees_inr + u.living_inr), color: 'var(--text-primary)', bold: true },
              { label: 'Starting Salary (USD)', value: `$${(u.avg_salary_usd / 1000).toFixed(0)}K/yr ≈ ${formatINR(u.avg_salary_usd * 83)}/yr`, color: 'var(--green)' },
              { label: 'Break-even Point', value: `${roi.breakEvenMonths} months after joining`, color: 'var(--blue)' },
              { label: '10-Year Net Gain', value: formatINR(roi.tenYearGain), color: 'var(--purple-light)', bold: true },
              { label: 'Monthly EMI (est.)', value: `₹${roi.emi.toLocaleString('en-IN')}`, color: 'var(--text-primary)' },
              { label: 'EMI as % of salary', value: `${roi.emiPctOfSalary}% ← ${roi.emiPctOfSalary < 20 ? 'Very comfortable 🟢' : roi.emiPctOfSalary < 35 ? 'Manageable 🟡' : 'High ⚠️'}`, color: 'var(--text-secondary)' },
            ].map((row, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{row.label}</span>
                <span style={{ fontWeight: row.bold ? 700 : 500, color: row.color, fontSize: row.bold ? '1rem' : '0.875rem' }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Alumni */}
          <div className="card">
            <h2 className="display-md" style={{ marginBottom: 16, fontSize: '1.2rem' }}>👥 Alumni Stories</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {alumni.map((a, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '1.8rem' }}>{a.avatar}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.name}</div>
                    <div className="caption">{a.job}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--green)' }}>{a.salary}</div>
                    <div className="caption" style={{ textAlign: 'right' }}>Batch {a.year}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Admission Timeline */}
          <div className="card">
            <h2 className="display-md" style={{ marginBottom: 16, fontSize: '1.2rem' }}>📅 Admission Timeline</h2>
            {[
              { month: 'Aug–Sep', task: 'GRE / IELTS Exam' },
              { month: 'Sep–Oct', task: 'Start SOP & LOR prep' },
              { month: 'Nov–Dec', task: 'Submit applications' },
              { month: 'Feb–Mar', task: 'Receive admit letters' },
              { month: 'Apr', task: 'Apply for education loan' },
              { month: 'Aug', task: 'Classes begin' },
            ].map((t, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <div style={{ minWidth: 60, fontSize: '0.75rem', fontWeight: 600, color: 'var(--purple-light)' }}>{t.month}</div>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--purple)', flexShrink: 0 }} />
                <div style={{ fontSize: '0.875rem' }}>{t.task}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 16, marginTop: 24, flexWrap: 'wrap' }}>
        <button className="btn btn-primary btn-lg" onClick={() => { updateProfile({ selectedUniversity: u }); navigate('/loan'); }}>
          💳 Apply for Poonawalla Loan
        </button>
        <button className="btn btn-secondary btn-lg" onClick={() => addToCompare(u)}>
          {profile.compareList.some(c => c.id === u.id) ? '✓ Added to Compare' : '⚖️ Add to Compare'}
        </button>
        <button className="btn btn-secondary btn-lg" onClick={() => navigate('/roi')}>
          💰 ROI Calculator
        </button>
      </div>
    </div>
  );
}
