const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function triageWithGroq(parsedInput) {
  const { rawInput, signals, fileRefs, errorType, module, lineRefs } = parsedInput;

  const systemPrompt = `You are an expert software engineer specializing in bug triage and root cause analysis. 
You produce structured, actionable triage reports. Always respond with valid JSON only — no markdown, no explanation outside JSON.`;

  const userPrompt = `Analyze this bug report and produce a structured triage report.

ERROR TYPE: ${errorType}
AFFECTED MODULE: ${module}
KEY SIGNALS: ${signals.join(' | ')}
FILE REFS: ${fileRefs.join(', ') || 'none detected'}
LINE REFS: ${lineRefs.join(', ') || 'none detected'}

RAW INPUT:
${rawInput}

Respond with this exact JSON structure:
{
  "rootCauseCandidates": [
    { "cause": "string", "confidence": 0.0-1.0, "explanation": "string" },
    { "cause": "string", "confidence": 0.0-1.0, "explanation": "string" }
  ],
  "affectedModule": "string",
  "severity": "critical|high|medium|low",
  "debuggingSteps": ["step 1", "step 2", "step 3", "step 4", "step 5"],
  "reproductionSteps": ["step 1", "step 2", "step 3"],
  "suggestedOwner": "string (team or role)",
  "githubIssueDraft": {
    "title": "string",
    "body": "string (markdown)"
  },
  "suggestedTests": ["test description 1", "test description 2"],
  "summary": "2-3 sentence plain English summary of the issue"
}`;

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.2,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error: ${response.status} — ${err}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';

  try {
    const clean = content.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    throw new Error('Failed to parse Groq response as JSON. Raw: ' + content.slice(0, 300));
  }
}