import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, onboardingDone } = useApp();
  const isLanding = location.pathname === '/' || location.pathname === '/onboarding';

  return (
    <nav className="navbar">
      <span className="navbar-brand" style={{cursor:'pointer'}} onClick={() => navigate('/')}>
        ✦ StudyPath AI
      </span>

      {!isLanding && (
        <div className="navbar-nav">
          <button className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`} onClick={() => navigate('/dashboard')}>Dashboard</button>
          <button className={`nav-link ${location.pathname.startsWith('/universities') ? 'active' : ''}`} onClick={() => navigate('/universities')}>Universities</button>
          <button className={`nav-link ${location.pathname === '/roi' ? 'active' : ''}`} onClick={() => navigate('/roi')}>ROI</button>
          <button className={`nav-link ${location.pathname === '/mentor' ? 'active' : ''}`} onClick={() => navigate('/mentor')}>AI Mentor</button>
          <button className={`nav-link ${location.pathname === '/loan' ? 'active' : ''}`} onClick={() => navigate('/loan')}>Loan</button>
        </div>
      )}

      <div className="navbar-actions">
        {isLanding ? (
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/onboarding')}>Get Started</button>
        ) : (
          <div style={{display:'flex', alignItems:'center', gap:10}}>
            <span style={{fontSize:'0.85rem', color:'var(--text-secondary)'}}>🔥 {profile.streak} day streak</span>
            <div
              onClick={() => navigate('/profile')}
              style={{
                width:36, height:36, borderRadius:'50%', cursor:'pointer',
                background:'linear-gradient(135deg, var(--purple), var(--blue))',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'0.9rem', fontWeight:700,
              }}
            >
              {profile.name ? profile.name[0].toUpperCase() : 'S'}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
