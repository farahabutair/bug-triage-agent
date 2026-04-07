import '../styles/components.css';
import '../styles/layout.css';
import { AlertTriangle, Layers, User, Search, GitPullRequest, FlaskConical, GitBranch } from 'lucide-react';
const SEVERITY_CONFIG = {
  critical: { label: 'Critical', color: '#dc2626' },
  high: { label: 'High', color: '#ea580c' },
  medium: { label: 'Medium', color: '#ca8a04' },
  low: { label: 'Low', color: '#16a34a' },
};

function ConfidenceBar({ value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div className="confidence-bar" style={{ flex: 1 }}>
        <div className="confidence-bar-fill" style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
      <span style={{ fontSize: 13, color: 'var(--color-muted)', minWidth: 36 }}>
        {Math.round(value * 100)}%
      </span>
    </div>
  );
}

function Section({ icon, title, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {icon}
        {title}
      </div>
      {children}
    </div>
  );
}

export default function TriageReport({ report, onReset }) {
  const severityConfig = SEVERITY_CONFIG[report.severity] || { label: report.severity, color: '#5f5f5d' };

  function copyGithubIssue() {
    const text = `# ${report.githubIssueDraft?.title}\n\n${report.githubIssueDraft?.body}`;
    navigator.clipboard.writeText(text);
    alert('GitHub issue copied to clipboard!');
  }

  return (
    <div>
      {/* Header */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="section-label" style={{ marginBottom: 6 }}>Triage Report</div>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--color-charcoal)', maxWidth: 600 }}>
              {report.summary}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className={`badge badge-${report.severity}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
  <span style={{ width: 8, height: 8, borderRadius: '50%', background: severityConfig.color, display: 'inline-block' }} />
  {severityConfig.label}
</span>
            <button className="btn-ghost" style={{ fontSize: 13, padding: '5px 12px' }} onClick={onReset}>
              New Triage
            </button>
          </div>
        </div>
      </div>

      {/* Meta row */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Layers size={11} />
            AFFECTED MODULE
          </div>
          <div className="section-title">{report.affectedModule}</div>
        </div>
        <div className="card">
          <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <User size={11} />
            SUGGESTED OWNER
          </div>
          <div className="section-title">{report.suggestedOwner}</div>
        </div>
      </div>

      {/* Root causes */}
      <div className="card" style={{ marginBottom: 16 }}>
        <Section icon={<Search size={11} />} title="ROOT CAUSE CANDIDATES">
          {report.rootCauseCandidates?.map((rc, i) => (
            <div key={i} style={{ marginBottom: i < report.rootCauseCandidates.length - 1 ? 20 : 0 }}>
              <div style={{ marginBottom: 6 }}>
                <span style={{ fontWeight: 500, fontSize: 15, color: 'var(--color-charcoal)' }}>
                  {i + 1}. {rc.cause}
                </span>
              </div>
              <ConfidenceBar value={rc.confidence} />
              <p style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 6 }}>{rc.explanation}</p>
              {i < report.rootCauseCandidates.length - 1 && <hr className="divider" />}
            </div>
          ))}
        </Section>
      </div>

      {/* Debugging + Reproduction */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <Section icon={<AlertTriangle size={11} />} title="DEBUGGING STEPS">
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {report.debuggingSteps?.map((step, i) => (
                <li key={i} style={{ fontSize: 14, color: 'var(--color-charcoal)', lineHeight: 1.5 }}>{step}</li>
              ))}
            </ol>
          </Section>
        </div>
        <div className="card">
          <Section icon={<GitPullRequest size={11} />} title="REPRODUCTION STEPS">
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {report.reproductionSteps?.map((step, i) => (
                <li key={i} style={{ fontSize: 14, color: 'var(--color-charcoal)', lineHeight: 1.5 }}>{step}</li>
              ))}
            </ol>
          </Section>
        </div>
      </div>

      {/* Suggested tests */}
      {report.suggestedTests?.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <Section icon={<FlaskConical size={11} />} title="SUGGESTED TESTS TO REPRODUCE">
            <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {report.suggestedTests.map((t, i) => (
                <li key={i} style={{ fontSize: 14, color: 'var(--color-charcoal)' }}>{t}</li>
              ))}
            </ul>
          </Section>
        </div>
      )}

      {/* GitHub issue */}
      {report.githubIssueDraft && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 0 }}>
  <GitBranch size={11} />
  GITHUB ISSUE DRAFT
</div>
            <button className="btn-primary" style={{ fontSize: 13, padding: '6px 14px' }} onClick={copyGithubIssue}>
              Copy to Clipboard
            </button>
          </div>
          <div style={{
            background: 'rgba(28,28,28,0.03)',
            border: '1px solid var(--color-border-passive)',
            borderRadius: 8,
            padding: '16px 20px',
          }}>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 10 }}>{report.githubIssueDraft.title}</div>
            <pre style={{
              fontSize: 13,
              color: 'var(--color-muted)',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.6,
              fontFamily: 'monospace',
            }}>
              {report.githubIssueDraft.body}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}