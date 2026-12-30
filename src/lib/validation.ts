// Synchronized verbatim with firebase-blueprint.json
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const URL_PATTERN = /^https?:\/\/.+/;

export const LIMITS = {
  workspaceName: 80,
  inviteCodeMin: 8,
  inviteCodeMax: 32,
  displayName: 120,
  eventName: 120,
  eventCity: 80,
  eventVenue: 160,
  eventDateLabel: 40,
  eventNotes: 2000,
  eventLeadCrewIds: 10,
  crewName: 120,
  crewRole: 80,
  crewAssignedEventIds: 20,
  crewNotes: 1000,
  crewPhone: 40,
  crewEmail: 160,
  crewEmergencyNote: 300,
  inventoryName: 140,
  inventoryUnit: 24,
  inventoryStorage: 120,
  inventoryNotes: 1000,
  inventoryQtyMax: 100000,
  linkNotes: 500,
  docTitle: 160,
  docUrlMin: 8,
  docUrlMax: 1000,
  docNotes: 1500,
} as const;

export const CREW_DEPARTMENTS = ['Design', 'Console', 'Rigging', 'Power', 'Tech', 'Production'] as const;
export const CREW_STATUSES = ['Available', 'On Call', 'Booked'] as const;
export const INVENTORY_CATEGORIES = [
  'Moving Heads',
  'LED Pars & Washes',
  'Blinders & Strobes',
  'DMX & Control',
  'Truss & Rigging',
  'Power & Cabling',
] as const;
export const DOC_TYPES = ['Plot', 'Rider', 'Call Sheet', 'Patch List', 'Invoice', 'Other'] as const;

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampQty(value: number, min: number = 0, max: number = LIMITS.inventoryQtyMax): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function isValidUrl(raw: string): boolean {
  const trimmed = raw.trim();
  return (
    trimmed.length >= LIMITS.docUrlMin &&
    trimmed.length <= LIMITS.docUrlMax &&
    URL_PATTERN.test(trimmed)
  );
}

export function isValidInviteCode(raw: string): boolean {
  const trimmed = raw.trim().toUpperCase();
  return (
    trimmed.length >= LIMITS.inviteCodeMin &&
    trimmed.length <= LIMITS.inviteCodeMax &&
    ID_PATTERN.test(trimmed)
  );
}

export function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${rand}`;
}

export function makeInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `LUME-${suffix}`;
}

export function linkDocId(eventId: string, inventoryItemId: string): string {
  return `${eventId}__${inventoryItemId}`;
}

export function safeUrlHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Link';
  }
}

export function formatReadableError(err: unknown): string {
  if (!(err instanceof Error)) return 'Something went wrong. Please try again.';
  if (err.message.includes('Quota exceeded')) {
    return 'Cloud quota reached for today. It resets at midnight Pacific.';
  }
  try {
    const parsed = JSON.parse(err.message) as { error?: string };
    if (parsed.error) {
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'Permission denied for this action.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return err.message;
}
