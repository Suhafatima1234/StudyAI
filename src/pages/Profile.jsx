import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const allBadges = [
  { id: 'Explorer', icon: '🗺️', label: 'Explorer', desc: 'Completed the onboarding quiz', earned: true },
  { id: 'High Achiever', icon: '🏆', label: 'High Achiever', desc: 'Readiness score above 70%', earned: true },
  { id: 'Loan Ready', icon: '💳', label: 'Loan Ready', desc: 'Checked loan eligibility', earned: false },
  { id: 'Application Pro', icon: '📋', label: 'Application Pro', desc: 'Completed document checklist', earned: false },
  { id: 'Compare Master', icon: '⚖️', label: 'Compare Master', desc: 'Compared 3 universities', earned: false },
  { id: 'SOP Writer', icon: '✍️', label: 'SOP Writer', desc: 'Generated your first SOP', earned: false },
];

const dailyChallenges = [
  { done: true, text: 'Complete your profile' },
  { done: true, text: 'Check 3 university matches' },
  { done: false, text: 'Use the ROI Calculator' },
  { done: false, text: 'Generate your SOP draft' },
];

export default function Profile() {
  const navigate = useNavigate();
  const { profile } = useApp();
  const score = profile.readinessScore || { total: 72, academic: 4, financial: 3, tests: 4, prep: 2 };

  const earned = allBadges.filter(b => profile.badges?.includes(b.id) || b.earned);
  const locked = allBadges.filter(b => !profile.badges?.includes(b.id) && !b.earned);

  return (
    <div className="page-content" style={{ paddingTop: 32, paddingBottom: 48 }}>
      {/* Profile header */}
      <div className="card card-gradient" style={{ padding: '32px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, var(--purple), var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', flexShrink: 0 }}>
          {profile.name ? profile.name[0].toUpperCase() : 'S'}
        </div>
        <div style={{ flex: 1 }}>
          <h1 className="display-md">{profile.name || 'Student Profile'}</h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
            {profile.field && <span className="badge badge-purple">{profile.field}</span>}
            {profile.country && <span className="badge badge-blue">🎯 {profile.country}</span>}
            {profile.gre && <span className="badge badge-gold">GRE {profile.gre}</span>}
            {profile.cgpa && <span className="badge badge-green">CGPA {profile.cgpa}</span>}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: 800 }}>
            <span className="gradient-text">{score.total}</span>
          </div>
          <div className="caption">Readiness Score</div>
          <button className="btn btn-ghost" style={{ fontSize: '0.8rem', marginTop: 4 }} onClick={() => navigate('/onboarding')}>Retake Quiz</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Streak */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.1), rgba(245,158,11,0.08))', border: '1px solid rgba(245,158,11,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: '3rem' }}>🔥</div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 800, color: 'var(--gold)' }}>{profile.streak}</div>
                <div className="caption">Day Streak — Keep it up!</div>
              </div>
            </div>
          </div>

          {/* Daily Challenges */}
          <div className="card">
            <h3 className="title" style={{ marginBottom: 16 }}>🎯 Daily Challenges</h3>
            {dailyChallenges.map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '1.1rem' }}>{c.done ? '✅' : '⬜'}</span>
                <span style={{ fontSize: '0.875rem', color: c.done ? 'var(--text-secondary)' : 'var(--text-primary)', textDecoration: c.done ? 'line-through' : 'none' }}>{c.text}</span>
              </div>
            ))}
          </div>

          {/* Referral */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(59,130,246,0.06))', border: '1px solid rgba(124,58,237,0.2)' }}>
            <h3 className="title" style={{ marginBottom: 8 }}>🎁 Refer a Friend</h3>
            <p className="body" style={{ fontSize: '0.875rem', marginBottom: 16 }}>Invite a friend → both get Premium access free for 1 month</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="input" style={{ flex: 1, display: 'flex', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                studypath.ai/ref/SP{Math.floor(Math.random() * 9000 + 1000)}
              </div>
              <button className="btn btn-primary btn-sm">Copy</button>
            </div>
          </div>
        </div>

        {/* Right */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Score breakdown */}
          <div className="card">
            <h3 className="title" style={{ marginBottom: 20 }}>📊 Readiness Breakdown</h3>
            {[
              { label: 'Academic Strength', value: score.academic, max: 5, color: 'var(--purple)' },
              { label: 'Financial Readiness', value: score.financial, max: 5, color: 'var(--gold)' },
              { label: 'Test Scores', value: score.tests, max: 5, color: 'var(--blue)' },
              { label: 'Application Prep', value: score.prep, max: 5, color: 'var(--green)' },
            ].map((cat, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: '0.875rem' }}>{cat.label}</span>
                  <div className="stars">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <span key={j} style={{ color: j < cat.value ? cat.color : 'var(--text-muted)', fontSize: 16 }}>★</span>
                    ))}
                  </div>
                </div>
                <div className="progress-track" style={{ height: 6 }}>
                  <div className="progress-fill" style={{ width: `${(cat.value / cat.max) * 100}%`, background: `linear-gradient(90deg, ${cat.color}, ${cat.color}88)` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Badges */}
          <div className="card">
            <h3 className="title" style={{ marginBottom: 20 }}>🏅 Badges</h3>
            <div style={{ marginBottom: 16 }}>
              <div className="caption" style={{ marginBottom: 10 }}>Earned ({earned.length})</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {earned.map(b => (
                  <div key={b.id} className="card-glass" style={{ padding: '14px', borderRadius: 12, textAlign: 'center', border: '1px solid rgba(124,58,237,0.2)' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 6 }}>{b.icon}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{b.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="caption" style={{ marginBottom: 10 }}>Locked ({locked.length})</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {locked.map(b => (
                  <div key={b.id} style={{ padding: '14px', borderRadius: 12, textAlign: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', opacity: 0.5 }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 6, filter: 'grayscale(1)' }}>{b.icon}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{b.label}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>{b.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
