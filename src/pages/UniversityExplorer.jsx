import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { matchUniversities } from '../utils/universityMatcher.js';
import { formatINR } from '../utils/roiCalculator.js';

const countries = ['Any', 'USA', 'Canada', 'UK', 'Australia', 'Germany', 'Singapore'];
const fields = ['Any', 'CS', 'Data Science', 'MBA', 'Healthcare', 'Engineering'];
const categoryColor = { dream: '#ef4444', target: '#3b82f6', safe: '#10b981' };
const categoryClass = { dream: 'admit-dream', target: 'admit-target', safe: 'admit-safe' };

export default function UniversityExplorer() {
  const navigate = useNavigate();
  const { profile, addToCompare } = useApp();
  const [tab, setTab] = useState('all');
  const [country, setCountry] = useState('Any');
  const [field, setField] = useState('Any');
  const [search, setSearch] = useState('');

  const all = useMemo(() => matchUniversities({ ...profile, country: country === 'Any' ? profile.country : country, field: field === 'Any' ? profile.field : field }), [profile, country, field]);

  const filtered = all.filter(u => {
    const catMatch = tab === 'all' || u.category === tab;
    const searchMatch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.program.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  const counts = { dream: all.filter(u => u.category === 'dream').length, target: all.filter(u => u.category === 'target').length, safe: all.filter(u => u.category === 'safe').length };

  return (
    <div className="page-content" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 className="display-md">University Explorer 🎓</h1>
        <p className="body" style={{ marginTop: 4 }}>Matched to your profile — {all.length} universities found</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <input className="input" placeholder="Search universities..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 240 }} />
        <select className="input" value={country} onChange={e => setCountry(e.target.value)} style={{ maxWidth: 160 }}>
          {countries.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input" value={field} onChange={e => setField(e.target.value)} style={{ maxWidth: 160 }}>
          {fields.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        {profile.compareList.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/compare')}>
            ⚖️ Compare ({profile.compareList.length})
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 28, width: 'fit-content' }}>
        {[['all', `All (${all.length})`], ['dream', `🔴 Dream (${counts.dream})`], ['target', `🔵 Target (${counts.target})`], ['safe', `🟢 Safe (${counts.safe})`]].map(([val, label]) => (
          <button key={val} className={`tab ${tab === val ? 'active' : ''}`} onClick={() => setTab(val)}>{label}</button>
        ))}
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: 20 }}>
        {filtered.map(u => (
          <UniversityCard key={u.id} u={u} onView={() => navigate(`/universities/${u.id}`)} onCompare={() => addToCompare(u)} isInCompare={profile.compareList.some(c => c.id === u.id)} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
          <p>No universities found. Try adjusting your filters.</p>
        </div>
      )}
    </div>
  );
}

function UniversityCard({ u, onView, onCompare, isInCompare }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', border: '1px solid rgba(124,58,237,0.2)' }}>
            {u.logo}
          </div>
          <div>
            <div className="title" style={{ fontSize: '0.95rem' }}>{u.name}</div>
            <div className="caption">{u.program}</div>
          </div>
        </div>
        <div className="badge" style={{ background: `${categoryColor[u.category]}22`, color: categoryColor[u.category], border: `1px solid ${categoryColor[u.category]}44`, textTransform: 'capitalize', flexShrink: 0 }}>
          {u.category}
        </div>
      </div>

      {/* Admit bar */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span className="caption">Admit Probability</span>
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: categoryColor[u.category] }}>{u.admitProb}%</span>
        </div>
        <div className="admit-bar-track" style={{ height: 8 }}>
          <div className={`admit-bar-fill ${categoryClass[u.category]}`} style={{ width: `${u.admitProb}%`, height: '100%', borderRadius: 4 }} />
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 16 }}>
        <div style={{ textAlign: 'center' }}>
          <div className="caption">Fees</div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{formatINR(u.fees_inr)}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className="caption">Rank</div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>#{u.rank}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className="caption">Salary</div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>${(u.avg_salary_usd / 1000).toFixed(0)}K</div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={onView}>View Details</button>
        <button className={`btn btn-sm ${isInCompare ? 'btn-secondary' : 'btn-secondary'}`} onClick={onCompare} style={{ background: isInCompare ? 'rgba(124,58,237,0.2)' : undefined, borderColor: isInCompare ? 'var(--purple)' : undefined }}>
          {isInCompare ? '✓ Added' : '⚖️ Compare'}
        </button>
      </div>
    </div>
  );
}
