import { useState } from 'react';
import '../styles/components.css';
import '../styles/layout.css';

const EXAMPLES = [
  {
    label: 'Python traceback',
    value: `Traceback (most recent call last):\n  File "app/services/payment.py", line 142, in process_payment\n    result = stripe.charge.create(amount=total, currency="usd", source=token)\nstripe.error.AuthenticationError: No API key provided.`,
  },
  {
    label: 'JS TypeError',
    value: `TypeError: Cannot read properties of undefined (reading 'map')\n    at UserList (src/components/UserList.jsx:24:18)\nThe component received null from the API instead of an array.`,
  },
  {
    label: 'DB timeout',
    value: `[ERROR] DatabaseError: Connection pool timeout after 30000ms\nQuery: SELECT * FROM orders WHERE user_id = ? AND status = 'pending'\nPool size: 5, Checked out connections: 5, Waiting threads: 12`,
  },
];

export default function TriageInput({ onSubmit, isLoading }) {
  const [value, setValue] = useState('');

  return (
    <div className="card" style={{ marginBottom: 32 }}>
      <div className="section-label">Stack Trace or Issue Description</div>
      <textarea
        className="input-field"
        style={{ minHeight: 180, marginBottom: 16, fontFamily: 'monospace', fontSize: 13 }}
        placeholder="Paste your stack trace, error log, or describe the bug..."
        value={value}
        onChange={e => setValue(e.target.value)}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {EXAMPLES.map(ex => (
            <button key={ex.label} className="btn-ghost" style={{ fontSize: 13, padding: '5px 12px' }} onClick={() => setValue(ex.value)}>
              {ex.label}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => value.trim() && !isLoading && onSubmit(value)} disabled={!value.trim() || isLoading}>
          {isLoading ? 'Analyzing…' : 'Run Triage →'}
        </button>
      </div>
    </div>
  );
}
