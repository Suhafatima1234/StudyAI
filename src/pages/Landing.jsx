import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const stats = [
  { value: '12,000+', label: 'Students Placed' },
  { value: '₹847Cr', label: 'Loans Disbursed' },
  { value: '98%', label: 'Visa Success Rate' },
  { value: '340+', label: 'Partner Universities' },
];

const features = [
  { icon: '🎯', title: 'Readiness Score', desc: 'Know exactly where you stand with your personalised AI study-abroad readiness score.' },
  { icon: '🎓', title: 'Smart University Match', desc: 'Get Dream, Target & Safe university picks based on your real profile and GRE scores.' },
  { icon: '💰', title: 'ROI Calculator', desc: 'See exact break-even timelines, 10-year salary gains, and EMI affordability side by side.' },
  { icon: '🤖', title: 'AI Mentor Chat', desc: 'Claude-powered 24/7 chatbot for visa tips, SOP drafts, scholarships, and deadlines.' },
  { icon: '💳', title: 'Loan Eligibility', desc: 'Get instant Poonawalla loan offers up to ₹35L with just your student profile.' },
  { icon: '📝', title: 'SOP Generator', desc: 'AI writes your first Statement of Purpose draft in seconds — personalised just for you.' },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="page" style={{ paddingTop: 64 }}>
      <div className="hero-bg" />

      {/* Orbs */}
      <div className="hero-orb animate-float" style={{ width: 500, height: 500, background: 'rgba(124,58,237,0.15)', top: '10%', left: '-10%' }} />
      <div className="hero-orb animate-float" style={{ width: 400, height: 400, background: 'rgba(59,130,246,0.1)', bottom: '20%', right: '-8%', animationDelay: '2s' }} />

      {/* Hero */}
      <section style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 24px', textAlign: 'center', position: 'relative' }}>
        <div style={{ maxWidth: 800 }}>
          <div className="badge badge-purple animate-fade-in-up" style={{ marginBottom: 24, display: 'inline-flex' }}>
            ✦ AI-Powered Study Abroad Platform
          </div>
          <h1 className="display-xl animate-fade-in-up" style={{ marginBottom: 24, animationDelay: '0.1s' }}>
            Your{' '}
            <span className="gradient-text">Dream University</span>
            <br />is One Score Away
          </h1>
          <p className="body animate-fade-in-up" style={{ fontSize: '1.15rem', maxWidth: 580, margin: '0 auto 40px', animationDelay: '0.2s' }}>
            StudyPath AI matches Indian students to the best universities worldwide, calculates your exact ROI, and connects you with education loans — all powered by AI.
          </p>
          <div className="flex justify-center gap-4 animate-fade-in-up" style={{ flexWrap: 'wrap', animationDelay: '0.3s' }}>
            <button className="btn btn-primary btn-lg animate-glow" onClick={() => navigate('/onboarding')}>
              🚀 Start My Journey
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/dashboard')}>
              View Demo Dashboard
            </button>
          </div>

          {/* Stats */}
          <div className="animate-fade-in-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 24, marginTop: 72, animationDelay: '0.5s' }}>
            {stats.map((s, i) => (
              <div key={i} className="card" style={{ padding: '20px 16px', textAlign: 'center' }}>
                <div className="stat-number gradient-text-purple">{s.value}</div>
                <div className="caption" style={{ marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <div className="text-center" style={{ marginBottom: 56 }}>
          <h2 className="display-lg">Everything You Need,</h2>
          <span className="display-lg gradient-text"> In One Platform</span>
          <p className="body" style={{ marginTop: 16 }}>Six AI-powered tools that work together to maximise your chances of success.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 24 }}>
          {features.map((f, i) => (
            <div key={i} className="card" style={{ animationDelay: `${i * 0.1}s` }}>
              <div style={{ fontSize: '2rem', marginBottom: 16 }}>{f.icon}</div>
              <h3 className="title" style={{ marginBottom: 8 }}>{f.title}</h3>
              <p className="body" style={{ fontSize: '0.9rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ padding: '60px 24px', maxWidth: 900, margin: '0 auto 60px' }}>
        <div className="card-gradient" style={{ padding: '56px 48px', textAlign: 'center', borderRadius: 28 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎓</div>
          <h2 className="display-md" style={{ marginBottom: 12 }}>Ready to find your perfect university?</h2>
          <p className="body" style={{ marginBottom: 32 }}>Take our 2-minute quiz and get your personalised Study Abroad Readiness Score — completely free.</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/onboarding')}>
            Get My Readiness Score →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '28px 24px', textAlign: 'center' }}>
        <p className="caption">© 2025 StudyPath AI · Powered by Poonawalla Finance · Built with Claude AI</p>
      </footer>
    </div>
  );
}
