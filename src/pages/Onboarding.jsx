import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

// ─── Step definitions ───────────────────────────────────────────────────────

const steps = [
  // Step 0 — Personal basics (text inputs)
  {
    id: 'personal',
    type: 'form',
    question: "Let's start with the basics 👋",
    subtitle: 'Your profile is private and only used to personalise your matches.',
    fields: [
      { key: 'name',    label: 'Full Name',            placeholder: 'e.g. Ananya Singh',         type: 'text',   required: true },
      { key: 'age',     label: 'Age',                   placeholder: 'e.g. 21',                   type: 'number', required: true, min: 15, max: 35 },
      { key: 'phone',   label: 'Mobile Number',         placeholder: '10-digit number',           type: 'tel',    required: false },
      { key: 'city',    label: 'City / State',          placeholder: 'e.g. Pune, Maharashtra',   type: 'text',   required: false },
    ],
  },
  // Step 1 — Current academic status
  {
    id: 'academic',
    type: 'form',
    question: 'Tell us about your current studies 📚',
    subtitle: 'We use this to tailor university matches and loan documents specific to you.',
    fields: [
      { key: 'currentDegree',    label: 'Current Degree / Course',      placeholder: 'e.g. BTech Computer Science',   type: 'text',   required: true },
      { key: 'currentCollege',   label: 'Current College / University',  placeholder: 'e.g. COEP, Pune',              type: 'text',   required: true },
      { key: 'yearOfStudy',      label: 'Year of Study',                 placeholder: '',                              type: 'select', required: true,
        options: ['1st Year', '2nd Year', '3rd Year', '4th Year / Final Year', 'Graduated', 'Working Professional'] },
      { key: 'cgpa',             label: 'Current CGPA / Percentage',     placeholder: 'e.g. 8.2 or 78%',              type: 'text',   required: true },
    ],
  },
  // Step 2 — Target field (choice)
  {
    id: 'field',
    type: 'choice',
    question: 'What field do you want to pursue? 🎯',
    subtitle: 'Choose the area that aligns with your career goals.',
    options: [
      { value: 'CS',           label: '💻 Computer Science',  desc: 'Software, AI, Systems, Cybersecurity' },
      { value: 'Data Science', label: '📊 Data Science',      desc: 'ML, Analytics, Business Intelligence' },
      { value: 'MBA',          label: '💼 MBA',               desc: 'Management, Finance, Marketing, Strategy' },
      { value: 'Healthcare',   label: '⚕️ Healthcare',        desc: 'Medicine, Pharma, Public Health' },
      { value: 'Engineering',  label: '⚙️ Engineering',       desc: 'Mechanical, Civil, Electrical, Chemical' },
      { value: 'Design/Arts',  label: '🎨 Design / Arts',     desc: 'UX, Architecture, Fine Arts' },
    ],
  },
  // Step 3 — Target country (choice)
  {
    id: 'country',
    type: 'choice',
    question: 'Which country are you targeting? 🌍',
    subtitle: 'You can explore all countries later — pick your top preference.',
    options: [
      { value: 'USA',       label: '🇺🇸 USA',              desc: 'OPT/STEM OPT, top research universities' },
      { value: 'Canada',    label: '🇨🇦 Canada',           desc: 'PR-friendly, PGWP work permit' },
      { value: 'UK',        label: '🇬🇧 UK',               desc: '1-year MS programs, Graduate Route visa' },
      { value: 'Australia', label: '🇦🇺 Australia',        desc: 'Post-study work rights, quality lifestyle' },
      { value: 'Germany',   label: '🇩🇪 Germany / Europe', desc: 'Very low tuition, Schengen access' },
      { value: 'India',     label: '🇮🇳 Domestic (India)', desc: 'IIMs, IITs, Top domestic PG programs' },
    ],
  },
  // Step 4 — Budget slider
  {
    id: 'budget',
    type: 'range',
    question: 'What is your total budget? 💰',
    subtitle: "Include fees + living expenses. We'll factor in education loan options.",
    min: 5, max: 100, step: 5, unit: 'L',
    defaultValue: 30,
    hint: '30L–50L is typical for US/UK · 5L–20L for domestic / Germany',
  },
  // Step 5 — Test scores (form)
  {
    id: 'tests',
    type: 'form',
    question: 'Academic scores & test prep 📝',
    subtitle: 'Enter what you have — leave blank if not yet attempted.',
    fields: [
      { key: 'gre',   label: 'GRE Score (if attempted)',         placeholder: 'e.g. 315  (out of 340)',  type: 'number', required: false, min: 260, max: 340 },
      { key: 'ielts', label: 'IELTS Score (if attempted)',       placeholder: 'e.g. 7.5  (out of 9)',   type: 'number', required: false, min: 0,   max: 9   },
      { key: 'toefl', label: 'TOEFL Score (if attempted)',       placeholder: 'e.g. 105  (out of 120)', type: 'number', required: false, min: 0,   max: 120 },
      { key: 'gmat',  label: 'GMAT Score (MBA applicants)',      placeholder: 'e.g. 680  (out of 800)', type: 'number', required: false, min: 200, max: 800 },
    ],
  },
  // Step 6 — Persona / stage (choice)
  {
    id: 'stage',
    type: 'choice',
    question: 'Where are you in your journey? 🗺️',
    subtitle: "This helps us give you the most relevant guidance right now.",
    options: [
      { value: 'exploring',    label: '🔭 Just Exploring',        desc: 'Still deciding if I want to go abroad' },
      { value: 'researching',  label: '📖 Actively Researching',  desc: 'Comparing universities and countries' },
      { value: 'preparing',    label: '✏️ Preparing to Apply',    desc: 'Working on SOP, LORs, test scores' },
      { value: 'applied',      label: '📬 Applications Sent',     desc: 'Waiting for decisions / have an admit' },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parseCGPA(raw) {
  const n = parseFloat(raw);
  if (isNaN(n)) return 7.0;
  // If percentage, convert to 10-point scale
  if (n > 10) return Math.min(10, (n / 100) * 10);
  return n;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Onboarding() {
  const navigate = useNavigate();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ budget: 30, gre: 315 });
  const [formErrors, setFormErrors] = useState({});
  const [showScore, setShowScore] = useState(false);
  const [score, setScore] = useState(null);

  const currentStep = steps[step];

  // ── Choice handler (auto-advance)
  const handleChoice = (value) => {
    const updated = { ...answers, [currentStep.id]: value };
    setAnswers(updated);
    setTimeout(() => advance(updated), 280);
  };

  // ── Range handler
  const handleRange = (value) => {
    setAnswers(prev => ({ ...prev, [currentStep.id]: Number(value) }));
  };

  // ── Form field handler
  const handleField = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
    setFormErrors(prev => ({ ...prev, [key]: '' }));
  };

  // ── Validate form step
  const validateForm = () => {
    const errors = {};
    if (currentStep.type === 'form') {
      currentStep.fields.forEach(f => {
        if (f.required && !answers[f.key]) errors[f.key] = 'This field is required';
      });
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ── Advance to next step or finalize
  const advance = (data = answers) => {
    if (step < steps.length - 1) {
      setStep(s => s + 1);
    } else {
      finalize(data);
    }
  };

  const handleNext = () => {
    if (currentStep.type === 'form' || currentStep.type === 'range') {
      if (!validateForm()) return;
    }
    advance();
  };

  // ── Finalize — compute readiness score & save
  const finalize = (finalAnswers) => {
    const cgpa = parseCGPA(finalAnswers.cgpa || '7.5');
    const gre = Number(finalAnswers.gre) || 0;
    const ielts = Number(finalAnswers.ielts) || 0;
    const age = Number(finalAnswers.age) || 21;

    const academic = cgpa >= 9.0 ? 5 : cgpa >= 8.5 ? 4 : cgpa >= 7.5 ? 3 : cgpa >= 6.5 ? 2 : 1;
    // Test score: use whichever is most favourable
    const greScore = gre >= 325 ? 5 : gre >= 318 ? 4 : gre >= 310 ? 3 : gre >= 295 ? 2 : gre > 0 ? 1 : 0;
    const ieltsScore = ielts >= 8.0 ? 5 : ielts >= 7.5 ? 4 : ielts >= 7.0 ? 3 : ielts > 0 ? 2 : 0;
    const tests = Math.max(greScore, ieltsScore) || 2; // default 2 if no scores yet
    const financial = finalAnswers.budget >= 50 ? 5 : finalAnswers.budget >= 35 ? 4 : finalAnswers.budget >= 20 ? 3 : finalAnswers.budget >= 10 ? 2 : 1;
    const stage = finalAnswers.stage;
    const prep = stage === 'applied' ? 5 : stage === 'preparing' ? 4 : stage === 'researching' ? 3 : 2;

    const total = Math.round(((academic + financial + tests + prep) / 20) * 100);
    const sc = { total, academic, financial, tests, prep };
    const profile = { ...finalAnswers, cgpaNum: cgpa, gre: gre || 315, age };
    setScore(sc);
    completeOnboarding({ ...profile, readinessScore: sc });
    setShowScore(true);
  };

  if (showScore && score) {
    return <ScoreReveal score={score} answers={answers} navigate={navigate} />;
  }

  return (
    <div className="page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px' }}>
      <div className="hero-bg" />

      {/* Progress dots */}
      <div className="progress-dots" style={{ marginBottom: 32 }}>
        {steps.map((_, i) => (
          <div key={i} className={`progress-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
        ))}
      </div>

      <div className="quiz-card" key={step} style={{ width: '100%' }}>
        <div style={{ marginBottom: 8, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Step {step + 1} of {steps.length}
        </div>
        <h2 className="display-md" style={{ marginBottom: 8 }}>{currentStep.question}</h2>
        <p className="body" style={{ marginBottom: 28, fontSize: '0.9rem' }}>{currentStep.subtitle}</p>

        {/* ── CHOICE ── */}
        {currentStep.type === 'choice' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {currentStep.options.map(opt => (
              <button
                key={opt.value}
                className={`quiz-option ${answers[currentStep.id] === opt.value ? 'selected' : ''}`}
                onClick={() => handleChoice(opt.value)}
              >
                <span style={{ fontSize: '1.4rem' }}>{opt.label.split(' ')[0]}</span>
                <div>
                  <div style={{ fontWeight: 600 }}>{opt.label.slice(opt.label.indexOf(' ') + 1)}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{opt.desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ── FORM ── */}
        {currentStep.type === 'form' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {currentStep.fields.map(f => (
              <div key={f.key}>
                <label className="label">
                  {f.label}
                  {!f.required && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> (optional)</span>}
                </label>
                {f.type === 'select' ? (
                  <select
                    className="input"
                    value={answers[f.key] || ''}
                    onChange={e => handleField(f.key, e.target.value)}
                  >
                    <option value="">Select…</option>
                    {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    className="input"
                    type={f.type}
                    placeholder={f.placeholder}
                    min={f.min} max={f.max}
                    value={answers[f.key] || ''}
                    onChange={e => handleField(f.key, e.target.value)}
                  />
                )}
                {formErrors[f.key] && <p style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: 4 }}>⚠ {formErrors[f.key]}</p>}
              </div>
            ))}
            <button className="btn btn-primary w-full" style={{ marginTop: 8 }} onClick={handleNext}>
              Continue →
            </button>
          </div>
        )}

        {/* ── RANGE ── */}
        {currentStep.type === 'range' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <span className="display-md gradient-text">{answers[currentStep.id] || currentStep.defaultValue}{currentStep.unit}</span>
              {answers.budget <= 10 && <p className="caption" style={{ marginTop: 6, color: 'var(--gold)' }}>💡 Consider education loans — Poonawalla Finance covers up to ₹35L</p>}
            </div>
            <input
              type="range" className="slider" style={{ width: '100%' }}
              min={currentStep.min} max={currentStep.max} step={currentStep.step}
              value={answers[currentStep.id] || currentStep.defaultValue}
              onChange={e => handleRange(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span className="caption">{currentStep.min}{currentStep.unit}</span>
              <span className="caption">{currentStep.max}{currentStep.unit}</span>
            </div>
            {currentStep.hint && <p className="caption" style={{ marginTop: 12, textAlign: 'center' }}>{currentStep.hint}</p>}
            <button className="btn btn-primary w-full" style={{ marginTop: 32 }} onClick={handleNext}>
              Continue →
            </button>
          </div>
        )}
      </div>

      {/* Back button */}
      {step > 0 && (
        <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => setStep(s => s - 1)}>
          ← Back
        </button>
      )}
    </div>
  );
}

// ─── Score Reveal Screen ──────────────────────────────────────────────────────

function ScoreReveal({ score, answers, navigate }) {
  const [animated, setAnimated] = React.useState(0);

  React.useEffect(() => {
    let start = 0;
    const timer = setInterval(() => {
      start += 2;
      setAnimated(Math.min(start, score.total));
      if (start >= score.total) clearInterval(timer);
    }, 20);
    return () => clearInterval(timer);
  }, [score.total]);

  const categories = [
    { label: 'Academic Strength',    value: score.academic,  color: 'var(--purple)' },
    { label: 'Financial Readiness',  value: score.financial, color: 'var(--gold)'   },
    { label: 'Test Score Prep',      value: score.tests,     color: 'var(--blue)'   },
    { label: 'Application Readiness',value: score.prep,      color: 'var(--green)'  },
  ];

  const tier = score.total >= 80
    ? { label: 'Excellent', color: 'var(--green)', emoji: '🏆' }
    : score.total >= 65
    ? { label: 'Good',      color: 'var(--blue)',  emoji: '⭐' }
    : { label: 'Building',  color: 'var(--gold)',  emoji: '💪' };

  const stageLabel = {
    exploring:   'Welcome! Great time to start exploring 🔭',
    researching: 'You\'re actively researching — great momentum! 📖',
    preparing:   'You\'re in prep mode — let\'s accelerate! ✏️',
    applied:     'You\'re ahead of the curve! 🎉',
  }[answers.stage] || '';

  return (
    <div className="page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 24px' }}>
      <div className="hero-bg" />
      <div className="quiz-card animate-fade-in" style={{ width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 8 }}>{tier.emoji}</div>
        <p className="body" style={{ marginBottom: 4 }}>Hey {answers.name || 'there'} 👋 — Your Study Abroad Readiness Score</p>
        {stageLabel && <p className="caption" style={{ marginBottom: 16, color: 'var(--purple-light)' }}>{stageLabel}</p>}

        <div className="animate-count" style={{ marginBottom: 4 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '5rem', fontWeight: 800, color: tier.color }}>
            {animated}
          </span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--text-secondary)' }}>/100</span>
        </div>
        <div className="badge badge-purple" style={{ marginBottom: 28 }}>{tier.label} Profile</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28, textAlign: 'left' }}>
          {categories.map((cat, i) => (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{cat.label}</span>
                <div className="stars">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <span key={j} style={{ color: j < cat.value ? cat.color : 'var(--text-muted)', fontSize: 16 }}>★</span>
                  ))}
                </div>
              </div>
              <div className="progress-track" style={{ height: 6 }}>
                <div className="progress-fill" style={{ width: `${(cat.value / 5) * 100}%`, background: `linear-gradient(90deg, ${cat.color}, ${cat.color}88)` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Quick facts recap */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28 }}>
          {[
            { label: 'Target',   value: `${answers.field || 'CS'} in ${answers.country || 'USA'}` },
            { label: 'Budget',   value: `₹${answers.budget || 30}L` },
            { label: 'Stage',    value: answers.yearOfStudy || 'Final Year' },
            { label: 'College',  value: answers.currentCollege || '—' },
          ].map((item, i) => (
            <div key={i} className="card-glass" style={{ padding: '10px 14px', borderRadius: 10, textAlign: 'left' }}>
              <div className="caption">{item.label}</div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: 2 }}>{item.value}</div>
            </div>
          ))}
        </div>

        <button className="btn btn-primary btn-lg w-full" onClick={() => navigate('/dashboard')}>
          View My University Matches →
        </button>
        <p className="caption" style={{ marginTop: 12 }}>Powered by StudyPath AI & Poonawalla Finance</p>
      </div>
    </div>
  );
}
