import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';

const quickChips = [
  'What is the F1 visa process?',
  'How to write a strong SOP?',
  'Best scholarships for CS students',
  'Part-time work rules in USA',
  'Average living cost in Boston',
  'When should I apply for GRE?',
];

const demoResponses = {
  'What is the F1 visa process?': `Great question! Here's the F1 visa process for Indian students:\n\n**Step 1: Get your I-20** — Your university sends this after you pay the deposit.\n\n**Step 2: Pay SEVIS fee** — $350 at fmjfee.com before your interview.\n\n**Step 3: Fill DS-160** — Online visa application form. Take 1–2 hours.\n\n**Step 4: Schedule interview** — Book at ustraveldocs.com. Pune & Mumbai consulates are best for Maharashtrians.\n\n**Step 5: Attend interview** — Dress professionally. Be confident about your study plan and funding.\n\n💡 **Pro tip:** Carry bank statements showing 1.5x your first-year total cost.\n\nNeed help preparing for your visa interview? I can give you a mock Q&A! 🎯`,
  'How to write a strong SOP?': `A strong Statement of Purpose follows this proven structure:\n\n**1. Hook (1 paragraph)** — Start with a specific experience that led you here, not "Since childhood I was fascinated..."\n\n**2. Academic Journey** — Your undergrad, key projects, GPA. Connect it to your MS/MBA goals.\n\n**3. Professional Experience** — Internships, research, work. Keep it specific.\n\n**4. Why this program?** — Name specific professors, labs, electives. Show you've done real research.\n\n**5. Career Goals** — Short-term (1-3 yrs) and long-term. Be specific.\n\n**6. Why you're a fit** — Bring it full circle.\n\n📝 Want me to draft a personalised SOP for you? Click the **SOP Generator** tab above!\n\n✨ Aim for 500-700 words. Proofread obsessively.`,
  'Best scholarships for CS students': `Here are the top scholarships for Indian CS students abroad:\n\n**USA 🇺🇸**\n• Fulbright-Nehru Fellowship (full funding)\n• NSF Graduate Fellowship\n• University-specific TA/RA positions\n\n**Canada 🇨🇦**\n• Vanier Canada Graduate Scholarships\n• University of Toronto Fellowship\n\n**UK 🇬🇧**\n• Chevening Scholarship (full funding — highly competitive)\n• Commonwealth Scholarships\n\n**Generic**\n• Tata Scholarships (Cornell-specific)\n• Inlaks Shivdasani Foundation\n\n💡 **Most important:** Apply for TA/RA positions directly with your department — these give fee waiver + monthly stipend!\n\nWant me to help you identify which scholarships match your profile? 🎯`,
  default: `Thanks for your question! As your StudyPath AI mentor, let me help.\n\nBased on your profile (CS, targeting USA, GRE 315), here's my take:\n\nThe key things to focus on right now are:\n\n1. **Application timeline** — December deadlines are 4-5 months away. Start your SOP now.\n\n2. **University list** — With your profile, you should have 3-4 target schools and 2 safe schools.\n\n3. **Loan planning** — Your total estimated cost is ₹40-45L. Poonawalla Finance can cover up to ₹35L at 10.5% p.a.\n\n4. **Documents** — Get your transcripts attested and start LOR conversations with professors early.\n\nIs there a specific topic you'd like me to deep-dive on? 🎓`
};

const sopTemplates = {
  intro: (data) => `My journey into ${data.field || 'computer science'} began not from a textbook, but from a problem I could not stop thinking about. As an undergraduate at ${data.college || 'a leading institution'}, I realised that the questions that fascinated me most — ${data.whyField || 'how intelligent systems learn from data'} — were precisely what a graduate degree could help me answer.`,

  academic: (data) => `During my Bachelor's in ${data.undergrad || 'Engineering'}, I maintained a CGPA of ${data.cgpa || '8.0'}/10 while pursuing research in ${data.research || 'machine learning and distributed systems'}. My thesis on ${data.thesis || 'optimising neural network architectures for edge devices'} taught me the value of systematic thinking and empirical rigour.`,

  experience: (data) => `Beyond academics, I have ${data.experience || 'completed internships at two technology firms'}, where I applied my skills to real-world problems. At ${data.company || 'my most recent internship'}, I ${data.achievement || 'built a recommendation pipeline that improved click-through rates by 23%'} — an experience that reinforced my conviction that theoretical knowledge must be validated through practice.`,

  whyUniversity: (data) => `I am drawn to ${data.university || 'this university'} because of its ${data.whyProgram || 'interdisciplinary approach to computing and its strong ties to industry'}. ${data.faculty ? `I am particularly interested in working with Professor ${data.faculty}, whose work on ${data.facultyWork || 'large-scale systems'} aligns closely with my research interests.` : ''} The programme's emphasis on ${data.emphasis || 'cutting-edge research and collaborative learning'} is exactly what I need at this stage.`,

  goal: (data) => `In five years, I see myself as ${data.goal || 'a senior engineer or researcher, contributing to AI systems that have real societal impact'}. This degree is not simply a credential — it is the foundation I need to bridge the gap between where I am and where I aim to be. I am ready to contribute to the ${data.university || ''} community with the same dedication and curiosity that have defined my academic life so far.`,
};

export default function AIMentor() {
  const { profile } = useApp();
  const [tab, setTab] = useState('chat');
  const [messages, setMessages] = useState([
    { role: 'ai', text: `Hello ${profile.name || 'there'}! 👋 I'm your StudyPath AI mentor, powered by Claude. I'm here to help you navigate every step of your study abroad journey — from SOP tips to visa prep to loan planning.\n\nWhat would you like to explore today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // SOP form state
  const [sopData, setSopData] = useState({ field: profile.field || 'Computer Science', college: '', cgpa: profile.cgpa || '', company: '', university: profile.selectedUniversity?.name || '', experience: '', whyField: '', goal: '', thesis: '', research: '' });
  const [sopResult, setSopResult] = useState('');
  const [sopLoading, setSopLoading] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));

    const response = demoResponses[text] || demoResponses.default;
    setMessages(prev => [...prev, { role: 'ai', text: response }]);
    setLoading(false);
  };

  const generateSOP = async () => {
    setSopLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    const sop = [
      sopTemplates.intro(sopData),
      sopTemplates.academic(sopData),
      sopTemplates.experience(sopData),
      sopTemplates.whyUniversity(sopData),
      sopTemplates.goal(sopData),
    ].join('\n\n');
    setSopResult(sop);
    setSopLoading(false);
  };

  const renderText = (text) => {
    return text.split('\n').map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return <div key={i} dangerouslySetInnerHTML={{ __html: bold || '&nbsp;' }} style={{ lineHeight: 1.6 }} />;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
      {/* Header */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-secondary)' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700 }}>🤖 AI Mentor</h1>
          <p className="caption" style={{ marginTop: 2 }}>Powered by Claude AI · Demo Mode</p>
        </div>
        <div className="tabs">
          <button className={`tab ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>💬 Chat</button>
          <button className={`tab ${tab === 'sop' ? 'active' : ''}`} onClick={() => setTab('sop')}>📝 SOP Generator</button>
        </div>
      </div>

      {tab === 'chat' ? (
        <>
          {/* Messages */}
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble chat-bubble-${msg.role}`}>
                {msg.role === 'ai' && <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: 6, color: 'var(--purple-light)' }}>✦ StudyPath AI</div>}
                <div style={{ fontSize: '0.9rem' }}>{renderText(msg.text)}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-bubble chat-bubble-ai" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--purple)', animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick chips */}
          <div style={{ padding: '12px 16px', display: 'flex', gap: 8, overflowX: 'auto', borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
            {quickChips.map((chip, i) => (
              <button key={i} className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap', fontSize: '0.8rem' }} onClick={() => sendMessage(chip)}>
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="chat-input-row">
            <input
              className="input" placeholder="Ask me anything about studying abroad..."
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary" onClick={() => sendMessage()} disabled={loading || !input.trim()}>Send →</button>
          </div>
        </>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <div style={{ marginBottom: 28 }}>
              <h2 className="display-md" style={{ fontSize: '1.4rem' }}>📝 SOP Generator</h2>
              <p className="body" style={{ fontSize: '0.875rem', marginTop: 4 }}>Fill in 5 details — our AI writes your complete 500-word Statement of Purpose draft.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              {[
                { key: 'field', label: 'Field of Study', placeholder: 'e.g. Computer Science / AI' },
                { key: 'college', label: 'Your Undergrad College', placeholder: 'e.g. BITS Pilani' },
                { key: 'cgpa', label: 'Your CGPA', placeholder: 'e.g. 8.2' },
                { key: 'university', label: 'Target University', placeholder: 'e.g. UT Austin' },
                { key: 'company', label: 'Internship / Company', placeholder: 'e.g. Infosys / TCS' },
                { key: 'whyField', label: 'Why this field?', placeholder: 'e.g. fascination with AI systems' },
                { key: 'goal', label: 'Career goal (5 years)', placeholder: 'e.g. ML engineer at a product company' },
                { key: 'achievement', label: 'Key Achievement', placeholder: 'e.g. reduced latency by 40% in API' },
              ].map(f => (
                <div key={f.key}>
                  <label className="label">{f.label}</label>
                  <input className="input" placeholder={f.placeholder} value={sopData[f.key] || ''} onChange={e => setSopData(prev => ({ ...prev, [f.key]: e.target.value }))} />
                </div>
              ))}
            </div>

            <button className="btn btn-primary btn-lg w-full" onClick={generateSOP} disabled={sopLoading} style={{ marginBottom: 28 }}>
              {sopLoading ? '✨ Generating your SOP...' : '✨ Generate My SOP Draft'}
            </button>

            {sopResult && (
              <div className="card" style={{ background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h3 className="title">Your SOP Draft</h3>
                  <button className="btn btn-secondary btn-sm" onClick={() => { navigator.clipboard.writeText(sopResult); }}>📋 Copy</button>
                </div>
                <div style={{ lineHeight: 1.8, fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                  {sopResult}
                </div>
                <p className="caption" style={{ marginTop: 16 }}>💡 This is an AI-generated draft. Personalise it further before submitting.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
