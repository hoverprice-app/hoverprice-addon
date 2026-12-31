const HOUR = 36e5;
let running = null;
const refresh = () => running ||= update().finally(() => { running = null; });

async function update() {
  const { data, retryAt = 0 } = await chrome.storage.local.get(['data', 'retryAt']);
  const now = Date.now();
  if (now < retryAt || (data && now < data.next)) return;
  // Saved BEFORE the request: no retry within an hour even if it fails.
  await chrome.storage.local.set({ retryAt: now + HOUR });
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    if (res.status === 429) return chrome.storage.local.set({ retryAt: now + 24 * HOUR });
    const j = await res.json();
    if (j.result !== 'success') return;
    await chrome.storage.local.set({ data: {
      rates: Object.fromEntries(Object.entries(j.rates).filter(([c, r]) => /^[A-Z]{3}$/.test(c) && r > 0)),
      updated: j.time_last_update_unix * 1000,
      // random delay so that users do not all request at once
      next: Math.max(j.time_next_update_unix * 1000, now + HOUR) + Math.random() * HOUR / 2
    } });
  } catch (e) { console.warn('Rate request failed', e); }
}
function init() { chrome.alarms.create('rates', { periodInMinutes: 60 }); refresh(); }
chrome.runtime.onInstalled.addListener(init);
chrome.runtime.onStartup.addListener(init);
chrome.alarms.onAlarm.addListener(refresh);
chrome.runtime.onMessage.addListener(m => { if (m === 'refresh') refresh(); });
