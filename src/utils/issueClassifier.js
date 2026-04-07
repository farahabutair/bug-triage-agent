export function classifySeverity(errorType, input) {
  const critical = /crash|fatal|data loss|corruption|security|breach|injection|out of memory|production down/i;
  const high = /timeout|auth failure|payment|500 error|cannot connect|unhandled exception/i;
  const low = /warning|deprecated|typo|style|ui glitch|cosmetic/i;

  if (critical.test(input) || critical.test(errorType)) return 'critical';
  if (high.test(input) || high.test(errorType)) return 'high';
  if (low.test(input) || low.test(errorType)) return 'low';
  return 'medium';
}

export function suggestOwner(module) {
  const ownerMap = {
    auth: '@team-security',
    payments: '@team-billing',
    database: '@team-backend',
    api: '@team-backend',
    frontend: '@team-frontend',
    'background-jobs': '@team-infrastructure',
    storage: '@team-infrastructure',
    core: '@team-backend',
  };
  return ownerMap[module] || '@team-backend';
}