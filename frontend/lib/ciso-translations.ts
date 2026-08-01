// ── NullTrust — CISO Mode Translations ──
// Maps technical denial messages to plain-English CISO-level explanations.

export interface CisoTranslation {
  match: string;        // substring to match in the technical reason
  plain: string;        // plain-english replacement
}

export const CISO_TRANSLATIONS: CisoTranslation[] = [
  {
    match: 'Graph-unreachable edge',
    plain: 'inventory-svc just tried to talk to a service it has never spoken to before — not once in its entire history. In a zero-trust mesh, that\'s not a glitch. That\'s a red flag.',
  },
  {
    match: 'structurally unreachable lateral movement',
    plain: 'This service tried to reach another service through a path that doesn\'t exist in the network map. It\'s like trying to drive from New York to LA through a road that was never built.',
  },
  {
    match: 'Trust score',
    plain: 'This service has behaved suspiciously enough times that its trust score fell below our safety floor. We\'re no longer willing to let it talk to other services without review.',
  },
  {
    match: 'Anomaly score',
    plain: 'The pattern of this request looks nothing like what this service normally does. Not a little different — dramatically different. We blocked it.',
  },
  {
    match: 'Token replayed',
    plain: 'This access credential was already used seconds ago. Someone is trying to replay an old token — a classic credential theft move. Blocked.',
  },
  {
    match: 'Off-hours request',
    plain: 'This service doesn\'t make payments at 2 AM. Nobody authorized that. This request arrived at a time this service has never operated before — and we don\'t let it.',
  },
  {
    match: 'Payload size',
    plain: 'That message was 8× larger than anything this service has ever sent before. Large payloads at unusual times are the fingerprint of data exfiltration. Stopped.',
  },
  {
    match: 'Geographic anomaly',
    plain: 'This service was in New York one second and Russia the next. That\'s physically impossible. Someone else is using these credentials.',
  },
  {
    match: 'mTLS handshake failed',
    plain: 'The service couldn\'t prove who it was. Its security certificate had expired. We don\'t let unverified services speak to other services — no exceptions.',
  },
  {
    match: 'QUARANTINED',
    plain: 'This service is already in lockdown — all its access credentials have been revoked. Every request it makes gets blocked automatically until a security engineer clears it.',
  },
  {
    match: 'High payload',
    plain: 'Something enormous just tried to move through our network. Way bigger than anything in the normal range. That\'s not a fat-finger — that\'s suspicious.',
  },
  {
    match: 'novel topology',
    plain: 'This service just tried to reach something it\'s never talked to before. Our system maps every normal communication path — this one doesn\'t exist on the map.',
  },
];

/**
 * Translate a technical denial reason to a CISO-friendly plain-English explanation.
 * Falls back to a generic explanation if no match is found.
 */
export function translateToCiso(technicalReason: string): string {
  for (const t of CISO_TRANSLATIONS) {
    if (technicalReason.toLowerCase().includes(t.match.toLowerCase())) {
      return t.plain;
    }
  }
  // Generic fallback
  return `This request was blocked because it fell outside the behavioral baseline we've established for this service. Something about the request — timing, size, destination, or pattern — didn't match what we'd expect from normal operations.`;
}
