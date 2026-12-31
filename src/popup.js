const DEFAULTS = { enabled: true, lang: 'en', target: 'USD', dollar: 'auto', highlight: true };
const $ = id => document.getElementById(id);

async function show() {
  const s = { ...DEFAULTS, ...await chrome.storage.local.get(null) };
  const t = tr(s.lang), locale = localeOf(s.lang);
  const native = l => new Intl.DisplayNames(l, { type: 'language' }).of(l);
  $('lang').replaceChildren(...Object.keys(I18N).map(l => [native(l), l])
    .sort((a, b) => a[0].localeCompare(b[0])).map(([name, l]) => new Option(name, l)));
  const names = new Intl.DisplayNames(locale, { type: 'currency' });
  const option = c => new Option(c + ' – ' + names.of(c), c);
  document.documentElement.lang = s.lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  const codes = s.data ? Object.keys(s.data.rates).sort() : ['USD', 'HUF', 'EUR', 'GBP'];
    $('target').replaceChildren(...codes.sort().map(option));
  $('dollar').replaceChildren(new Option(t.auto, 'auto'), ...['USD','CAD','AUD','NZD','HKD','SGD','MXN'].map(option));
  $('enabled').checked = s.enabled;
  $('highlight').checked = s.highlight;
  for (const id of ['lang', 'target', 'dollar']) $(id).value = s[id];
  $('date').textContent = s.data ? t.updated + ': ' + new Date(s.data.updated).toLocaleString(locale) : t.loading;
}

$('highlight').onchange = e => chrome.storage.local.set({ highlight: e.target.checked });
$('enabled').onchange = e => chrome.storage.local.set({ enabled: e.target.checked });
for (const id of ['lang', 'target', 'dollar']) $(id).onchange = e => chrome.storage.local.set({ [id]: e.target.value });
chrome.storage.onChanged.addListener(show);
chrome.runtime.sendMessage('refresh').catch(() => {});
show();
