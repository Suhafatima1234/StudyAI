import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { calculateROI, formatINR } from '../utils/roiCalculator.js';
import universities from '../data/universities.json';

const categoryColor = { dream: '#ef4444', target: '#3b82f6', safe: '#10b981' };

function AdmitProb(profile, u) {
  let p = u.admit_base;
  if (profile.gre && u.gre_cutoff > 0) p = Math.min(0.97, Math.max(0.05, p + (profile.gre - u.gre_cutoff) / 20 * 0.15));
  if (profile.cgpa) p = Math.min(0.97, Math.max(0.05, p + (profile.cgpa - u.cgpa_cutoff) / 3 * 0.1));
  return Math.round(p * 100);
}

export default function Compare() {
  const navigate = useNavigate();
  const { profile, addToCompare, removeFromCompare } = useApp();
  const list = profile.compareList;

  const rows = list.map(u => {
    const roi = calculateROI(u, (u.fees_inr + u.living_inr) * 0.7);
    const admit = AdmitProb(profile, u);
    const category = admit < 50 ? 'dream' : admit < 78 ? 'target' : 'safe';
    return { u, roi, admit, category };
  });

  const bestFees = list.length ? Math.min(...list.map(u => u.fees_inr)) : null;
  const bestSalary = list.length ? Math.max(...list.map(u => u.avg_salary_usd)) : null;
  const bestRank = list.length ? Math.min(...list.map(u => u.rank)) : null;
  const bestAdmit = rows.length ? Math.max(...rows.map(r => r.admit)) : null;
  const bestROI = rows.length ? Math.max(...rows.map(r => r.roi.tenYearGain)) : null;

  if (list.length === 0) {
    return (
      <div className="page-content" style={{ paddingTop: 80, textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: 20 }}>⚖️</div>
        <h2 className="display-md" style={{ marginBottom: 12 }}>No Universities to Compare</h2>
        <p className="body" style={{ marginBottom: 28 }}>Go to University Explorer and click "Compare" on up to 3 universities.</p>
        <button className="btn btn-primary" onClick={() => navigate('/universities')}>Browse Universities →</button>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ paddingTop: 32, paddingBottom: 48, overflowX: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 className="display-md">University Comparison</h1>
          <p className="body" style={{ marginTop: 4 }}>Side-by-side analysis of your shortlisted universities</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/universities')}>+ Add More</button>
      </div>

      <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
        <table className="compare-table" style={{ minWidth: 600 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '20px 24px' }}>Metric</th>
              {rows.map(({ u, category }) => (
                <th key={u.id} style={{ padding: '20px 16px', minWidth: 180 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '1.8rem' }}>{u.logo}</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{u.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.program}</span>
                    <span className="badge" style={{ background: `${categoryColor[category]}22`, color: categoryColor[category], border: `1px solid ${categoryColor[category]}44`, textTransform: 'capitalize' }}>{category}</span>
                    <button className="btn btn-ghost" style={{ fontSize: '0.75rem', color: 'var(--red)', padding: '2px 8px' }} onClick={() => removeFromCompare(u.id)}>✕ Remove</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              {
                label: '🏆 World Ranking', key: (r) => `#${r.u.rank}`,
                best: (r) => r.u.rank === bestRank,
              },
              {
                label: '💰 Tuition Fees', key: (r) => formatINR(r.u.fees_inr),
                best: (r) => r.u.fees_inr === bestFees,
                bestLabel: '✓ Most Affordable',
              },
              {
                label: '🏠 Living Cost', key: (r) => formatINR(r.u.living_inr),
              },
              {
                label: '📦 Total Investment', key: (r) => formatINR(r.u.fees_inr + r.u.living_inr),
              },
              {
                label: '💼 Avg Starting Salary', key: (r) => `$${(r.u.avg_salary_usd / 1000).toFixed(0)}K`,
                best: (r) => r.u.avg_salary_usd === bestSalary,
                bestLabel: '✓ Highest Salary',
              },
              {
                label: '✅ Admit Chance', key: (r) => `${r.admit}%`,
                best: (r) => r.admit === bestAdmit,
                bestLabel: '✓ Best Chance',
              },
              {
                label: '📅 Duration', key: (r) => `${r.u.duration_months} months`,
              },
              {
                label: '⏱ Break-even', key: (r) => `${r.roi.breakEvenMonths} months`,
              },
              {
                label: '📈 10-Year Net Gain', key: (r) => formatINR(r.roi.tenYearGain),
                best: (r) => r.roi.tenYearGain === bestROI,
                bestLabel: '✓ Best ROI',
              },
              {
                label: '💳 Monthly EMI', key: (r) => `₹${r.roi.emi.toLocaleString('en-IN')}`,
              },
              {
                label: '📊 EMI % of Salary', key: (r) => `${r.roi.emiPctOfSalary}%`,
              },
            ].map((row, i) => (
              <tr key={i}>
                <td style={{ textAlign: 'left', padding: '14px 24px', fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{row.label}</td>
                {rows.map(r => {
                  const isBest = row.best && row.best(r);
                  return (
                    <td key={r.u.id} className={isBest ? 'best-value' : ''} style={{ position: 'relative' }}>
                      <div style={{ fontWeight: isBest ? 700 : 400, color: isBest ? 'var(--green)' : 'var(--text-primary)' }}>
                        {row.key(r)}
                      </div>
                      {isBest && row.bestLabel && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--green)', marginTop: 2 }}>{row.bestLabel}</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <td style={{ textAlign: 'left', padding: '20px 24px' }}></td>
              {rows.map(r => (
                <td key={r.u.id} style={{ padding: '20px 16px' }}>
                  <button className="btn btn-primary btn-sm w-full" onClick={() => navigate(`/universities/${r.u.id}`)}>View Details</button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
