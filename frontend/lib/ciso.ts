// ── "Explain Like I'm the CISO" Translator ──

interface CisoExplanation {
  headline: string;
  impact: string;
  actionRequired: string;
}

export function translateToCiso(reason: string, source: string, target: string): CisoExplanation {
  const lower = reason.toLowerCase();

  if (lower.includes('graph-unreachable') || lower.includes('historical path')) {
    return {
      headline: `Unauthorized Lateral Movement Attempt`,
      impact: `Service "${source}" attempted a direct connection to "${target}" outside of any approved architectural call path.`,
      actionRequired: `Request blocked immediately. Microservice isolated to prevent network pivoting.`,
    };
  }

  if (lower.includes('trust score') || lower.includes('quarantine threshold')) {
    return {
      headline: `Service Trust Score Degraded`,
      impact: `Service "${source}" accumulated multiple anomalous behaviors, dropping its confidence score below security policy minimums.`,
      actionRequired: `Service privileges restricted. Automatic token rotation initiated.`,
    };
  }

  if (lower.includes('anomaly score') || lower.includes('policy block threshold')) {
    return {
      headline: `Statistical Payload Anomaly Detected`,
      impact: `Traffic pattern from "${source}" to "${target}" deviated significantly from historical baseline parameters.`,
      actionRequired: `High-risk request intercepted and flagged for behavioral inspection.`,
    };
  }

  if (lower.includes('replayed') || lower.includes('jti')) {
    return {
      headline: `Token Replay / Hijack Attempt`,
      impact: `An expired or previously used cryptographic access token was presented by "${source}".`,
      actionRequired: `Token rejected instantly. Potential credential theft alert logged.`,
    };
  }

  if (lower.includes('off-hours') || lower.includes('time')) {
    return {
      headline: `Out-of-Hours Policy Enforcement`,
      impact: `API request from "${source}" was initiated outside authorized operational hours.`,
      actionRequired: `Blocked per time-window access control policy.`,
    };
  }

  if (lower.includes('payload size') || lower.includes('exceeds')) {
    return {
      headline: `Excessive Payload Size (Data Exfiltration Risk)`,
      impact: `Data payload from "${source}" exceeded the max allowed threshold, posing a potential exfiltration risk.`,
      actionRequired: `Request truncated and blocked at sidecar proxy.`,
    };
  }

  if (lower.includes('geographic') || lower.includes('ip')) {
    return {
      headline: `Unusual Location / IP Origin`,
      impact: `Origin region for "${source}" changed unexpectedly within a short time window.`,
      actionRequired: `Re-authentication enforced across caller credentials.`,
    };
  }

  if (lower.includes('mtls') || lower.includes('certificate')) {
    return {
      headline: `Transport Encryption Failure`,
      impact: `mTLS handshake failed between "${source}" and "${target}" due to missing or expired certs.`,
      actionRequired: `Encrypted connection terminated before application processing.`,
    };
  }

  return {
    headline: `Policy Enforcement Triggered`,
    impact: `Call from "${source}" to "${target}" violated configured zero-trust security policy rules.`,
    actionRequired: `Traffic policy enforced by NullTrust sidecar proxy.`,
  };
}
