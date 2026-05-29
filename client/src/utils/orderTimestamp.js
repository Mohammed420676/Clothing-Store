/** Normalize Firestore / API order date fields to a JS Date */
export function parseOrderTimestamp(data) {
  const raw = data?.timestamp ?? data?.createdAt;
  if (!raw) return null;
  if (typeof raw.toDate === 'function') return raw.toDate();
  if (raw instanceof Date) return raw;
  if (typeof raw === 'string' || typeof raw === 'number') {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}
