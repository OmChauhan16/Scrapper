'use client';
import { useState } from 'react';

export default function Page() {
  const [q, setQ] = useState('');
  const [answer, setAnswer] = useState(null);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const backend = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

  const ask = async () => {
    if (!q.trim()) return;
    setLoading(true); setAnswer(null); setSources([]);
    const r = await fetch(`${backend}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q })
    });
    const data = await r.json();
    setAnswer(data.answer);
    setSources(data.sources || []);
    setLoading(false);
  };

  return (
    <main style={{ maxWidth: 720, margin: '40px auto', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <h1>Ask Your Scraped Knowledge Base</h1>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Ask anything…"
               style={{ flex: 1, padding: 12, borderRadius: 8, border: '1px solid #ccc' }} />
        <button onClick={ask} disabled={loading} style={{ padding: '12px 16px', borderRadius: 8 }}>
          {loading ? 'Thinking…' : 'Ask'}
        </button>
      </div>

      {answer && (
        <div style={{ marginTop: 24 }}>
          <h3>Answer</h3>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{answer}</div>
          {sources.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h4>Sources</h4>
              <ul>
                {sources.map((u, i) => (
                  <li key={i}><a href={u} target="_blank" rel="noreferrer">{u}</a></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
