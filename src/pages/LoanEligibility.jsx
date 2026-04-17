import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { checkEligibility, calculateEMI } from '../utils/loanEngine.js';
import { formatINR } from '../utils/roiCalculator.js';

/**
 * Build a personalised document checklist based on the student's profile.
 * Key rules:
 *  - Under 18 → no PAN card (not issued below 18 by default in India)
 *  - Under 18 → guardian consent letter required
 *  - Students (not working) → no IT returns / salary slips
 *  - Working professionals → IT returns + salary slips instead of student ID
 *  - Domestic universities → no forex declaration
 *  - All → Aadhaar, passport, transcripts, bank statements (co-applicant)
 */
function buildDocList(profile) {
  const age = Number(profile.age) || 21;
  const isStudent = !['Working Professional'].includes(profile.yearOfStudy);
  const isAbroad = profile.country && profile.country !== 'India';
  const hasAdmit = !!profile.selectedUniversity;

  const docs = [];

  // Identity — universal
  docs.push({ id: 'aadhaar', label: 'Aadhaar Card', done: true, auto: 'Verified from profile', required: true });

  // PAN card — only from 18+
  if (age >= 18) {
    docs.push({ id: 'pan', label: 'PAN Card', done: true, auto: 'Verified from profile', required: true });
  } else {
    docs.push({
      id: 'pan_guardian',
      label: 'Guardian / Parent PAN Card',
      done: false,
      note: `You are ${age} — PAN card is not mandatory below 18. Guardian's PAN is required instead.`,
      required: true,
    });
  }

  // Passport — required for abroad
  if (isAbroad) {
    docs.push({ id: 'passport', label: 'Passport (valid)', done: false, required: true });
  }

  // Under-18 guardian consent
  if (age < 18) {
    docs.push({ id: 'guardian_consent', label: 'Guardian Consent & Co-borrower Letter', done: false, note: 'Required for applicants under 18', required: true });
  }

  // Academic documents
  docs.push({ id: 'transcripts', label: 'Academic Transcripts & Marksheets', done: true, auto: 'Verified from onboarding', required: true });

  if (isStudent) {
    docs.push({ id: 'student_id', label: 'Current Student ID / Bonafide Certificate', done: false, required: true });
  } else {
    // Working professional
    docs.push({ id: 'relieving', label: 'Relieving / Experience Letter from Employer', done: false, required: true });
    docs.push({ id: 'salary', label: 'Last 3 Months Salary Slips', done: false, required: true });
    docs.push({ id: 'itr', label: 'Income Tax Returns (last 2 years)', done: false, required: false });
  }

  // Admission letter
  docs.push({
    id: 'admit',
    label: 'University Admission / Offer Letter',
    done: hasAdmit,
    auto: hasAdmit ? `${profile.selectedUniversity?.name} — selected` : undefined,
    note: !hasAdmit ? 'Can be submitted after you receive your admit' : undefined,
    required: true,
  });

  // Financial documents — co-applicant
  docs.push({ id: 'bank_stmts', label: 'Co-applicant Bank Statements (6 months)', done: false, required: true });
  docs.push({ id: 'co_income', label: `Co-applicant Income Proof${age < 18 ? ' (Guardian / Parent)' : ''}`, done: false, required: true });

  // Forex / abroad-specific
  if (isAbroad) {
    docs.push({ id: 'forex', label: 'Foreign Exchange Requirement Declaration', done: false, required: false });
    docs.push({ id: 'visa_docs', label: 'Visa Application Documents (after admit)', done: false, required: false, note: 'Submit after receiving admit letter' });
  }

  // Collateral (optional, for larger loans)
  docs.push({ id: 'collateral', label: 'Collateral / Security Documents (if applicable)', done: false, required: false, note: 'Required for loans above ₹20L without co-applicant income proof' });

  return docs;
}

export default function LoanEligibility() {
  const navigate = useNavigate();
  const { profile } = useApp();
  const [coIncome, setCoIncome] = useState(800000);
  const [loanAmt, setLoanAmt] = useState(2500000);
  const [tenure, setTenure] = useState(84);
  const [uploadedDocs, setUploadedDocs] = useState({});
  const [applied, setApplied] = useState(false);

  const result = useMemo(() => checkEligibility({ ...profile, coApplicantIncome: coIncome }), [profile, coIncome]);
  const emi = useMemo(() => calculateEMI(Math.min(loanAmt, result.offer.maxLoan), result.offer.rate || 10.5, tenure), [loanAmt, result, tenure]);
  const monthlySalary = (profile.selectedUniversity?.avg_salary_usd || 90000) * 83 / 12;
  const emiPct = Math.round((emi / monthlySalary) * 100);

  // Build personalised doc list every time profile changes
  const docs = useMemo(() => buildDocList(profile), [profile]);
  const docsDone = docs.filter(d => d.done || uploadedDocs[d.id]).length;
  const docsPct = Math.round((docsDone / docs.length) * 100);
  const requiredDocs = docs.filter(d => d.required);
  const optionalDocs = docs.filter(d => !d.required);

  if (applied) {
    return (
      <div className="page-content" style={{ paddingTop: 80, textAlign: 'center' }}>
        <div style={{ fontSize: '5rem', marginBottom: 20 }}>🎉</div>
        <h2 className="display-md" style={{ marginBottom: 12 }}>Application Submitted!</h2>
        <p className="body" style={{ marginBottom: 8, maxWidth: 480, margin: '0 auto 24px' }}>
          Your Poonawalla Finance loan application is under review. You'll receive a call within 24 hours.
        </p>
        <div className="card" style={{ maxWidth: 400, margin: '0 auto 28px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="caption">Application Ref</span>
              <span style={{ fontWeight: 700 }}>PFIN-{Math.floor(Math.random() * 900000 + 100000)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="caption">Loan Applied For</span>
              <span style={{ fontWeight: 700, color: 'var(--green)' }}>{formatINR(Math.min(loanAmt, result.offer.maxLoan))}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="caption">Interest Rate</span>
              <span style={{ fontWeight: 700 }}>{result.offer.rate}% p.a.</span>
            </div>
          </div>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 className="display-md">Loan Eligibility 💳</h1>
        <p className="body" style={{ marginTop: 4 }}>Check your Poonawalla Finance education loan offer instantly</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Score breakdown */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 className="title">Eligibility Score</h3>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800 }}>
                <span className="gradient-text">{result.score}</span>
                <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/100</span>
              </div>
            </div>

            {result.breakdown.map((item, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.825rem', color: 'var(--purple-light)' }}>{item.points}/{item.max}</span>
                </div>
                <div className="progress-track" style={{ height: 6 }}>
                  <div className="progress-fill" style={{ width: `${(item.points / item.max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Co-applicant income slider */}
          <div className="card">
            <h3 className="title" style={{ marginBottom: 16 }}>🎯 Adjust Profile</h3>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <label className="label" style={{ marginBottom: 0 }}>Co-applicant Annual Income</label>
                <span style={{ fontWeight: 700, color: 'var(--gold)' }}>₹{(coIncome / 100000).toFixed(1)}L</span>
              </div>
              <input type="range" className="slider" min={200000} max={2000000} step={100000} value={coIncome} onChange={e => setCoIncome(Number(e.target.value))} />
              <p className="caption" style={{ marginTop: 4 }}>Higher income → better loan terms</p>
            </div>
          </div>

          {/* Document checklist */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 className="title">📋 Document Checklist</h3>
              <span className="badge badge-blue">{docsDone}/{docs.length} Done</span>
            </div>

            {/* Context line — who this list is built for */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              {profile.age && (
                <span className="badge badge-purple">Age {profile.age}</span>
              )}
              <span className="badge badge-blue">
                {profile.yearOfStudy === 'Working Professional' ? '💼 Professional' : `🎓 ${profile.yearOfStudy || 'Student'}`}
              </span>
              <span className="badge badge-gold">
                {profile.country === 'India' ? '🇮🇳 Domestic' : `✈️ ${profile.country || 'Abroad'}`}
              </span>
            </div>

            <div className="progress-track" style={{ height: 6, marginBottom: 20 }}>
              <div className="progress-fill progress-fill-green" style={{ width: `${docsPct}%` }} />
            </div>

            {/* Required docs */}
            <div className="caption" style={{ marginBottom: 8, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Required ({requiredDocs.filter(d => d.done || uploadedDocs[d.id]).length}/{requiredDocs.length})</div>
            {requiredDocs.map(doc => <DocRow key={doc.id} doc={doc} uploadedDocs={uploadedDocs} setUploadedDocs={setUploadedDocs} />)}

            {/* Optional docs */}
            {optionalDocs.length > 0 && (
              <>
                <div className="caption" style={{ margin: '16px 0 8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Optional / Situational ({optionalDocs.filter(d => d.done || uploadedDocs[d.id]).length}/{optionalDocs.length})</div>
                {optionalDocs.map(doc => <DocRow key={doc.id} doc={doc} uploadedDocs={uploadedDocs} setUploadedDocs={setUploadedDocs} />)}
              </>
            )}
          </div>
        </div>

        {/* Right — Loan offer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {result.offer.eligible ? (
            <div className="card card-gradient animate-glow" style={{ padding: '32px' }}>
              <div style={{ textAlign: 'center', marginBottom: 28 }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🏦</div>
                <div className="badge badge-green" style={{ marginBottom: 12 }}>Pre-approved Offer</div>
                <h2 className="display-md">Poonawalla Finance</h2>
                <p className="caption">Education Loan — {result.offer.tier} Tier</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 }}>
                {[
                  { label: 'Maximum Loan Amount', value: formatINR(result.offer.maxLoan), highlight: true },
                  { label: 'Interest Rate', value: `${result.offer.rate}% p.a.`, color: 'var(--blue-light)' },
                  { label: 'Moratorium Period', value: `${result.offer.moratoriumMonths} months (no EMI while studying)`, color: 'var(--green)' },
                  { label: 'EMI starts', value: 'After course completion', color: 'var(--text-secondary)' },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{row.label}</span>
                    <span style={{ fontWeight: row.highlight ? 800 : 600, fontSize: row.highlight ? '1.2rem' : '0.9rem', color: row.highlight ? 'var(--gold-light)' : (row.color || 'var(--text-primary)') }}>{row.value}</span>
                  </div>
                ))}
              </div>

              {/* EMI Calculator */}
              <div className="card-glass" style={{ padding: '20px', borderRadius: 14, marginBottom: 20 }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 16 }}>EMI Calculator</h4>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span className="caption">Loan Amount</span>
                    <span style={{ fontWeight: 700, color: 'var(--purple-light)' }}>{formatINR(Math.min(loanAmt, result.offer.maxLoan))}</span>
                  </div>
                  <input type="range" className="slider" min={500000} max={result.offer.maxLoan} step={100000} value={Math.min(loanAmt, result.offer.maxLoan)} onChange={e => setLoanAmt(Number(e.target.value))} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span className="caption">Tenure</span>
                    <span style={{ fontWeight: 700, color: 'var(--blue-light)' }}>{tenure} months</span>
                  </div>
                  <input type="range" className="slider" min={36} max={120} step={12} value={tenure} onChange={e => setTenure(Number(e.target.value))} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="card-glass" style={{ padding: '12px', borderRadius: 10, textAlign: 'center' }}>
                    <div className="caption">Monthly EMI</div>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--purple-light)' }}>₹{emi.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="card-glass" style={{ padding: '12px', borderRadius: 10, textAlign: 'center' }}>
                    <div className="caption">EMI % of Salary</div>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', color: emiPct < 20 ? 'var(--green)' : emiPct < 35 ? 'var(--gold)' : 'var(--red)' }}>{emiPct}%</div>
                  </div>
                </div>
              </div>

              <button className="btn btn-gold w-full btn-lg" onClick={() => setApplied(true)}>
                Apply Now — Poonawalla Finance 🚀
              </button>
              <p className="caption" style={{ textAlign: 'center', marginTop: 10 }}>No hidden charges · Moratorium during studies · Quick disbursal</p>
            </div>
          ) : (
            <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔄</div>
              <h3 className="title" style={{ marginBottom: 8 }}>Improve Your Profile</h3>
              <p className="body" style={{ marginBottom: 20 }}>Your current score ({result.score}/100) needs to be above 35 for loan eligibility.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left' }}>
                <div className="nudge"><span>💡</span><span style={{ fontSize: '0.875rem' }}>Choose a top-100 ranked university to boost your score by +10 points</span></div>
                <div className="nudge"><span>💡</span><span style={{ fontSize: '0.875rem' }}>Add a co-applicant with ₹8L+ income for maximum loan eligibility</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── DocRow sub-component ────────────────────────────────────────────────────
function DocRow({ doc, uploadedDocs, setUploadedDocs }) {
  const isDone = doc.done || uploadedDocs[doc.id];
  return (
    <div className="doc-item" style={{ alignItems: 'flex-start' }}>
      {/* Check indicator */}
      <div className={`doc-check ${isDone ? 'done' : ''}`} style={{ marginTop: 2 }}>
        {isDone && <span style={{ color: '#fff', fontSize: 12 }}>✓</span>}
      </div>

      {/* Label + notes */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 500, color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)', textDecoration: isDone ? 'none' : undefined }}>
            {doc.label}
          </span>
          <span className="badge" style={{
            background: doc.required ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.05)',
            color: doc.required ? 'var(--red)' : 'var(--text-muted)',
            border: `1px solid ${doc.required ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.08)'}`,
            fontSize: '0.65rem', padding: '2px 8px',
          }}>
            {doc.required ? 'Required' : 'Optional'}
          </span>
        </div>
        {doc.auto && (
          <div className="caption" style={{ marginTop: 2, color: 'var(--green)' }}>✓ {doc.auto}</div>
        )}
        {doc.note && (
          <div className="caption" style={{ marginTop: 3, color: 'var(--gold)', display: 'flex', alignItems: 'flex-start', gap: 4 }}>
            <span>ℹ</span><span>{doc.note}</span>
          </div>
        )}
      </div>

      {/* Upload / Done button */}
      {!isDone ? (
        <button
          className="btn btn-secondary btn-sm"
          style={{ flexShrink: 0, marginLeft: 8 }}
          onClick={() => setUploadedDocs(prev => ({ ...prev, [doc.id]: true }))}
        >
          Upload
        </button>
      ) : !doc.auto && (
        <span style={{ fontSize: '0.75rem', color: 'var(--green)', flexShrink: 0, marginLeft: 8 }}>Done ✓</span>
      )}
    </div>
  );
}
