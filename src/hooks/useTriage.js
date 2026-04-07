import { useState } from 'react';
import { parseInput } from '../utils/logParser';
import { classifySeverity, suggestOwner } from '../utils/issueClassifier';
import { triageWithGroq } from '../services/groqService';

export function useTriage() {
  const [status, setStatus] = useState('idle');
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  async function runTriage(input) {
    if (!input.trim()) return;
    setStatus('loading');
    setError(null);
    setReport(null);

    try {
      const parsed = parseInput(input);
      const severity = classifySeverity(parsed.errorType, input);
      const owner = suggestOwner(parsed.module);

      const groqReport = await triageWithGroq(parsed);

      setReport({
        ...groqReport,
        severity: groqReport.severity || severity,
        suggestedOwner: groqReport.suggestedOwner || owner,
        parsedMeta: parsed,
      });
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }

  function reset() {
    setStatus('idle');
    setReport(null);
    setError(null);
  }

  return { status, report, error, runTriage, reset };
}