// Bump the affected revision with changes to its AI prompt or report contract.
const revisions = {profile:'profile-1', daily:'daily-1', annual:'annual-2027-1'};
const prefix = 'saju:reading:';

const deletionKey = prefix + 'last-clear';

function read(key) {
  try {
    const record = JSON.parse(localStorage.getItem(key));
    return record?.report && typeof record.report === 'object' ? record.report : null;
  } catch {
    return null;
  }
}

export async function cachedReading(kind, body, generate, signal) {
  async function generateReport() {
    const report = await generate();
    window.sajuAiCompleted?.(kind);
    return {report, generated: true};
  }
  if (!globalThis.crypto?.subtle) return generateReport();
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
  const digest = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
  const key = prefix + revisions[kind] + ':' + digest;
  const existing = read(key);
  if (existing) return {report: existing, generated: false};

  async function load() {
    signal?.throwIfAborted();
    const saved = read(key);
    if (saved) return {report: saved, generated: false};
    let deletion;
    try { deletion = localStorage.getItem(deletionKey); } catch {}
    const delivery = await generateReport();
    try {
      if (localStorage.getItem(deletionKey) === deletion) localStorage.setItem(key, JSON.stringify({report: delivery.report}));
    } catch {
      // A full or disabled browser store must not prevent displaying the report.
    }
    return delivery;
  }
  if (!navigator.locks) return load();
  return navigator.locks.request(key, signal ? {signal} : {}, load);
}

export function clearReadings() {
  localStorage.setItem(deletionKey, crypto.randomUUID());
  for (const key of Object.keys(localStorage)) {
    if (key !== deletionKey && key.startsWith(prefix)) localStorage.removeItem(key);
  }
}
