import './styles/global.css';
import './styles/layout.css';
import Navbar from './components/Navbar';
import TriageInput from './components/TriageInput';
import TriageReport from './components/TriageReport';
import { useTriage } from './hooks/useTriage';

export default function App() {
  const { status, report, error, runTriage, reset } = useTriage();
  return (
    <div className="app-wrapper">
      <Navbar />
      <main className="main-content">
        <div className="hero">
          <h1 className="hero-title">Bug Triage Agent</h1>
          <p className="hero-subtitle">Paste a stack trace or describe your bug. Get structured root cause analysis instantly.</p>
        </div>
        {status !== 'success' && <TriageInput onSubmit={runTriage} isLoading={status === 'loading'} />}
        {status === 'loading' && (
          <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
            <p style={{ color: 'var(--color-muted)', fontSize: 15 }}> Analyzing your bug with Groq…</p>
          </div>
        )}
        {status === 'error' && (
          <div className="card" style={{ marginBottom: 16 }}>
            <p style={{ color: '#dc2626', fontSize: 14, marginBottom: 12 }}>⚠️ {error}</p>
            <button className="btn-ghost" onClick={reset}>Try Again</button>
          </div>
        )}
        {status === 'success' && report && <TriageReport report={report} onReset={reset} />}
      </main>
    </div>
  );
}
