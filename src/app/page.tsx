'use client';
import React, { useState } from 'react';

export default function Home() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setStatus('loading');
    
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setStatus('success');
        setEmail('');
      } else {
        alert(data.error || 'Something went wrong. Please try again.');
        setStatus('idle');
      }
    } catch (err) {
      alert('An error occurred. Please try again.');
      setStatus('idle');
    }
  };

  return (
    <main className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Navigation */}
      <nav style={{ padding: '1.5rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid var(--border-color)', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-1px' }}>
          Tavyn<span style={{ color: 'var(--accent-color)' }}>Newsletter</span>
        </div>
        <a 
          href="https://tavyn.in" 
          target="_blank"
          rel="noopener noreferrer"
          style={{ 
            color: 'var(--text-primary)', 
            textDecoration: 'none', 
            fontWeight: 700,
            textTransform: 'uppercase',
            border: '3px solid var(--border-color)',
            padding: '0.4rem 1rem',
            background: '#FFFFFF',
            boxShadow: '2px 2px 0px var(--border-color)',
            transition: 'transform 0.1s, box-shadow 0.1s'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translate(-2px, -2px)';
            e.currentTarget.style.boxShadow = '4px 4px 0px var(--border-color)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'none';
            e.currentTarget.style.boxShadow = '2px 2px 0px var(--border-color)';
          }}
        >
          Tavyn AI &rarr;
        </a>
      </nav>

      {/* Hero Section */}
      <section style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', paddingBottom: '3rem' }}>
        <div className="tag">
          HIGH SIGNAL. ZERO NOISE.
        </div>
        
        <h1>
          The AI <br/>
          <span className="highlight-bg">Newsletter</span><br/>
          For Builders.
        </h1>
        
        <p style={{ maxWidth: '600px', marginBottom: '2.5rem', borderLeft: '4px solid var(--accent-color)', paddingLeft: '1.5rem' }}>
          Join 5,000+ AI founders and engineers getting the most important research, tools, and insights delivered every week. 
          Curated by Krishna Yadav.
        </p>

        <form 
          onSubmit={handleSubscribe}
          style={{ 
            display: 'flex', 
            gap: '1rem', 
            maxWidth: '650px', 
            width: '100%',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ flex: '1 1 250px' }}>
            <input 
              type="email" 
              placeholder="ENTER EMAIL..." 
              className="brutal-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={status === 'loading' || status === 'success'}
              required
            />
          </div>
          <button 
            type="submit" 
            className="brutal-btn"
            disabled={status === 'loading' || status === 'success'}
            style={{ flex: '1 1 auto', minWidth: '180px' }}
          >
            {status === 'loading' ? 'WAIT...' : status === 'success' ? 'BOOM! DONE.' : 'SUBSCRIBE'}
          </button>
        </form>
      </section>

      {/* Recent Issues Preview */}
      <section style={{ padding: '4rem 0 6rem 0', borderTop: '3px solid var(--border-color)' }}>
        <h3 style={{ marginBottom: '3rem', fontSize: '2rem' }}>RECENT TRANSMISSIONS</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
          
          {[1, 2, 3].map((item) => (
            <div key={item} className="brutal-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'inline-block', background: 'var(--border-color)', color: '#FFFFFF', padding: '0.25rem 0.5rem', fontWeight: 700, fontSize: '0.875rem', alignSelf: 'flex-start', marginBottom: '1rem', textTransform: 'uppercase' }}>
                ISSUE #{42 - item} // AUG 2026
              </div>
              
              <h4 style={{ fontSize: '1.25rem', marginBottom: '1rem', flex: 1 }}>
                {item === 1 ? 'THE RISE OF AGENTIC FRAMEWORKS' : item === 2 ? 'OPTIMIZING RAG PIPELINES' : 'OPEN SOURCE LLMS VS CLOSED API'}
              </h4>
              
              <p style={{ fontSize: '1rem', marginBottom: '1.5rem', background: 'transparent' }}>
                A deep dive into how builders are shifting from static prompts to multi-agent architectures using tools like Tavyn AI.
              </p>
              
              <div style={{ 
                color: 'var(--accent-color)', 
                fontWeight: 900, 
                fontSize: '1rem', 
                textTransform: 'uppercase',
                borderBottom: '3px solid var(--accent-color)',
                display: 'inline-block',
                alignSelf: 'flex-start',
                cursor: 'pointer'
              }}>
                READ ISSUE &rarr;
              </div>
            </div>
          ))}

        </div>
      </section>

    </main>
  );
}
