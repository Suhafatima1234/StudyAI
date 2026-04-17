import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const items = [
  { path: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { path: '/universities', icon: '🎓', label: 'Universities' },
  { path: '/compare', icon: '⚖️', label: 'Compare' },
  { path: '/roi', icon: '💰', label: 'ROI Calculator' },
  { path: '/mentor', icon: '🤖', label: 'AI Mentor' },
  { path: '/loan', icon: '💳', label: 'Loan Eligibility' },
  { path: '/profile', icon: '👤', label: 'Profile' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar-section">Navigation</div>
      {items.map(item => (
        <button
          key={item.path}
          className={`sidebar-item ${location.pathname === item.path || (item.path === '/universities' && location.pathname.startsWith('/universities/')) ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span style={{fontSize:'1rem'}}>{item.icon}</span>
          {item.label}
        </button>
      ))}

      <div style={{marginTop:'auto', paddingTop:24}}>
        <div className="sidebar-section">Application</div>
        <div className="card" style={{padding:'14px', marginTop:4}}>
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:8}}>
            <span style={{fontSize:'0.8rem', color:'var(--text-secondary)'}}>Progress</span>
            <span style={{fontSize:'0.8rem', fontWeight:600, color:'var(--purple-light)'}}>{profile.applicationProgress}%</span>
          </div>
          <div className="progress-track" style={{height:6}}>
            <div className="progress-fill" style={{width:`${profile.applicationProgress}%`}}></div>
          </div>
        </div>

        <button className="btn btn-gold w-full" style={{marginTop:12}} onClick={() => navigate('/loan')}>
          💳 Apply for Loan
        </button>
      </div>
    </aside>
  );
}
