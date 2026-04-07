/**
 * Extracts key error signals from a stack trace or issue description.
 */
export function parseInput(input) {
  const lines = input.split('\n').map(l => l.trim()).filter(Boolean);

  const errorPatterns = [
    /(?:Error|Exception|Traceback|FATAL|WARN|TypeError|SyntaxError|ReferenceError|ValueError|NullPointerException)[\s:]([^\n]+)/i,
    /at\s+([\w.<>]+)\s*\(([^)]+)\)/,
    /File "([^"]+)", line (\d+)/,
    /line (\d+), in (\w+)/,
  ];

  const signals = [];
  const fileRefs = [];
  const lineRefs = [];

  for (const line of lines) {
    for (const pattern of errorPatterns) {
      const match = line.match(pattern);
      if (match) signals.push(match[0]);
    }

    const fileMatch = line.match(/(?:at|in|File)\s+["']?([/\w.-]+\.\w+)["']?/i);
    if (fileMatch) fileRefs.push(fileMatch[1]);

    const lineMatch = line.match(/(?:line|ln)\s*:?\s*(\d+)/i);
    if (lineMatch) lineRefs.push(parseInt(lineMatch[1]));
  }

  const errorType = detectErrorType(input);
  const module = detectModule(input, fileRefs);

  return {
    rawInput: input,
    signals: [...new Set(signals)].slice(0, 5),
    fileRefs: [...new Set(fileRefs)].slice(0, 5),
    lineRefs: [...new Set(lineRefs)].slice(0, 3),
    errorType,
    module,
    lineCount: lines.length,
  };
}

function detectErrorType(input) {
  const types = [
    [/null\s*pointer|nullpointerexception|cannot read prop/i, 'Null Pointer / Undefined Access'],
    [/timeout|timed out|deadline exceeded/i, 'Timeout'],
    [/memory|heap|out of memory|oom/i, 'Memory Error'],
    [/network|connection refused|ECONNREFUSED|fetch failed/i, 'Network / Connection Error'],
    [/syntax\s*error|unexpected token|invalid syntax/i, 'Syntax Error'],
    [/permission|access denied|forbidden|401|403/i, 'Auth / Permission Error'],
    [/import|module not found|cannot find module/i, 'Module Import Error'],
    [/type\s*error/i, 'Type Error'],
    [/index\s*error|out of range|bounds/i, 'Index / Bounds Error'],
    [/database|sql|query|connection pool/i, 'Database Error'],
  ];
  for (const [pattern, label] of types) {
    if (pattern.test(input)) return label;
  }
  return 'Unknown Error';
}

function detectModule(input, fileRefs) {
  if (fileRefs.length > 0) {
    const parts = fileRefs[0].split('/');
    return parts[parts.length - 1].replace(/\.\w+$/, '');
  }
  const modulePatterns = [
    [/auth|login|jwt|token|session/i, 'auth'],
    [/payment|billing|stripe|invoice/i, 'payments'],
    [/database|db|sql|mongo|redis/i, 'database'],
    [/api|endpoint|route|controller/i, 'api'],
    [/ui|component|render|react|vue/i, 'frontend'],
    [/worker|queue|job|task|cron/i, 'background-jobs'],
    [/file|upload|storage|s3|bucket/i, 'storage'],
  ];
  for (const [pattern, mod] of modulePatterns) {
    if (pattern.test(input)) return mod;
  }
  return 'core';
}