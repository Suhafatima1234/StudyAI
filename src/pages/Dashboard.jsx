import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { matchUniversities } from '../utils/universityMatcher.js';
import { formatINR } from '../utils/roiCalculator.js';

const nudges = [
  { icon: '⏰', text: 'GRE December attempt registration closes in 18 days. Book your slot now.' },
  { icon: '💡', text: '3 students from your city with similar profiles got into ASU last cycle.' },
  { icon: '📄', text: 'Your UT Austin application window opens in 47 days. Start your SOP prep.' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile } = useApp();
  const universities = useMemo(() => matchUniversities(profile), [profile]);
  const topThree = universities.slice(0, 3);
  const score = profile.readinessScore || { total: 72, academic: 4, financial: 3, tests: 4, prep: 2 };
  const nudge = nudges[Math.floor(Date.now() / 10000) % nudges.length];

  const categoryColor = { dream: 'var(--red)', target: 'var(--blue)', safe: 'var(--green)' };
  const categoryClass = { dream: 'admit-dream', target: 'admit-target', safe: 'admit-safe' };

  return (
    <div className="page-content" style={{ paddingTop: 32, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 className="display-md">Welcome back, {profile.name || 'Student'} 👋</h1>
        <p className="body" style={{ marginTop: 4 }}>Here's your study abroad overview for today.</p>
      </div>

      {/* Nudge */}
      <div className="nudge" style={{ marginBottom: 28 }}>
        <span style={{ fontSize: '1.4rem' }}>{nudge.icon}</span>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Daily Insight</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: 2 }}>{nudge.text}</div>
        </div>
      </div>

      {/* Top row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20, marginBottom: 28 }}>
        {/* Readiness Score */}
        <div className="card card-gradient" style={{ gridColumn: '1/2', display: 'flex', alignItems: 'center', gap: 20 }}>
          <ScoreRing value={score.total} />
          <div>
            <div className="caption" style={{ marginBottom: 4 }}>Readiness Score</div>
            <div className="display-md gradient-text">{score.total}/100</div>
            <button className="btn btn-ghost" style={{ padding: '4px 0', fontSize: '0.8rem' }} onClick={() => navigate('/onboarding')}>Retake Quiz →</button>
          </div>
        </div>

        {/* Stats */}
        <div className="card stat-card">
          <div className="stat-number" style={{ color: 'var(--gold)' }}>{universities.length}</div>
          <div className="stat-label">University Matches</div>
        </div>
        <div className="card stat-card">
          <div className="stat-number" style={{ color: 'var(--green)' }}>₹{profile.budget}L</div>
          <div className="stat-label">Total Budget</div>
        </div>
        <div className="card stat-card">
          <div className="stat-number" style={{ color: 'var(--purple-light)' }}>{profile.gre}</div>
          <div className="stat-label">GRE Score</div>
        </div>
      </div>

      {/* Application Progress */}
      <div className="card" style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h3 className="title">Application Progress</h3>
            <p className="body" style={{ fontSize: '0.85rem' }}>Complete your profile to unlock better loan offers</p>
          </div>
          <span className="display-md gradient-text">{profile.applicationProgress}%</span>
        </div>
        <div className="progress-track" style={{ height: 10 }}>
          <div className="progress-fill" style={{ width: `${profile.applicationProgress}%` }} />
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 16, flexWrap: 'wrap' }}>
          {[
            { label: 'Profile complete', done: true },
            { label: 'University selected', done: !!profile.selectedUniversity },
            { label: 'Documents uploaded', done: false },
            { label: 'Loan applied', done: false },
          ].map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem' }}>
              <span style={{ color: step.done ? 'var(--green)' : 'var(--text-muted)' }}>{step.done ? '✅' : '⬜'}</span>
              <span style={{ color: step.done ? 'var(--text-primary)' : 'var(--text-muted)' }}>{step.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Matches */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 className="display-md">Your Top Matches</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/universities')}>See All →</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: 20 }}>
          {topThree.map(u => (
            <div key={u.id} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/universities/${u.id}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: '1.5rem' }}>{u.logo}</span>
                    <span className="title">{u.name}</span>
                  </div>
                  <p className="caption">{u.program} · {u.city}</p>
                </div>
                <div className="badge" style={{ background: `${categoryColor[u.category]}22`, color: categoryColor[u.category], border: `1px solid ${categoryColor[u.category]}55`, textTransform: 'capitalize' }}>
                  {u.category}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div className="admit-bar-track" style={{ flex: 1, height: 8 }}>
                  <div className={`admit-bar-fill ${categoryClass[u.category]}`} style={{ width: `${u.admitProb}%`, height: '100%', borderRadius: 4, transition: 'width 1s ease' }} />
                </div>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: categoryColor[u.category], minWidth: 36 }}>{u.admitProb}%</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="card-glass" style={{ padding: '10px 14px', borderRadius: 10 }}>
                  <div className="caption">Total Cost</div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{formatINR(u.fees_inr + u.living_inr)}</div>
                </div>
                <div className="card-glass" style={{ padding: '10px 14px', borderRadius: 10 }}>
                  <div className="caption">Avg Salary</div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>${(u.avg_salary_usd / 1000).toFixed(0)}K/yr</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Loan CTA */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(249,115,22,0.08))', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h3 className="title" style={{ color: 'var(--gold-light)' }}>💳 Get your loan offer in 60 seconds</h3>
          <p className="body" style={{ fontSize: '0.875rem', marginTop: 4 }}>Poonawalla Finance offers up to ₹35 Lakhs at 10.5% p.a. with 2-year moratorium.</p>
        </div>
        <button className="btn btn-gold" onClick={() => navigate('/loan')}>Check Eligibility →</button>
      </div>
    </div>
  );
}

function ScoreRing({ value }) {
  const r = 44, cx = 56, cy = 56;
  const circumference = 2 * Math.PI * r;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="score-ring" style={{ width: 112, height: 112 }}>
      <svg width="112" height="112" viewBox="0 0 112 112">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <circle cx={cx} cy={cy} r={r} fill="none"
          stroke="url(#grad)" strokeWidth="8"
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.5s ease' }}
        />
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="score-ring-value">
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem' }}>{value}</span>
        <span className="caption" style={{ fontSize: '0.65rem' }}>/ 100</span>
      </div>
    </div>
  );
}
