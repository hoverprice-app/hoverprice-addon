(() => {
  let rates = null, enabled = true, cfg = { lang: 'en', target: 'USD', dollar: 'auto', highlight: true }, RE, CUR, timer = 0, frame = 0;
  const records = new Set(), byNode = new WeakMap(), queue = new Set();
  const ignored = new Set(); // restored prices, kept until reload or until conversion is toggled
  let marks = null;
  try { marks = new Highlight(); CSS.highlights.set('cc-price', marks); } catch { marks = null; }
  const SKIP = 'script,style,noscript,textarea,input,option,code,pre,[contenteditable]:not([contenteditable="false"])';
  const tld = location.hostname.split('.').pop();

  const SYMBOLS = { 'US$':'USD','CA$':'CAD','C$':'CAD','AU$':'AUD','A$':'AUD','NZ$':'NZD','HK$':'HKD','S$':'SGD','R$':'BRL','MX$':'MXN',
    '€':'EUR','£':'GBP','₹':'INR','₩':'KRW','₺':'TRY','₴':'UAH','₽':'RUB','₪':'ILS','₫':'VND','฿':'THB','₱':'PHP','₦':'NGN' };
  const SUFFIX_ONLY = { 'zł':'PLN','Kč':'CZK','lei':'RON','лв':'BGN','元':'CNY','euro':'EUR','euros':'EUR','Euro':'EUR', 'Ft':'HUF', 'forint':'HUF' };
  // Also common uppercase words, so they count as codes only AFTER a number.
  const AMBIGUOUS = ['ALL','TOP','CUP','MOP','GEL','TRY','MAD'];

  function codeOf(s) {
    if (s === '$') return cfg.dollar !== 'auto' ? cfg.dollar : { au:'AUD', ca:'CAD', nz:'NZD', hk:'HKD', sg:'SGD', mx:'MXN' }[tld] || 'USD';
    if (s === '¥') return tld === 'cn' ? 'CNY' : 'JPY';
    if (/^kr\.?$/.test(s)) {
      const lang = (document.documentElement.lang || '').slice(0, 2);
      return { se:'SEK', no:'NOK', dk:'DKK', is:'ISK' }[tld] || { sv:'SEK', nb:'NOK', no:'NOK', da:'DKK', is:'ISK' }[lang] || 'SEK';
    }
    return SYMBOLS[s] || SUFFIX_ONLY[s.replace(/\.$/, '')] || s;
  }

  function buildRegex() {
    const esc = s => s.replace(/[$]/g, '\\$&');
    const codes = Object.keys(rates);
    const symbols = [...Object.keys(SYMBOLS), '$', '¥'].sort((a, b) => b.length - a.length).map(esc);
    const pre = [...symbols, ...codes.filter(c => !AMBIGUOUS.includes(c))].join('|');
    const suf = [...symbols, ...codes, 'zł', 'Kč', 'lei', 'kr\\.?', 'лв\\.?', '元', '[Ee]uros?', 'Ft', 'forint'].join('|');
    const num = "(?:\\d{1,3}(?:[ \\u00a0\\u202f.,'’]\\d{3})+(?!\\d)(?:[.,]\\d{1,2}(?!\\d))?|\\d+(?:[.,]\\d+)?)(?:[.,][-–—])?";
    const mult = '(\\s?(?:k|K|M|B|bn|thousand|million|billion)(?!\\p{L}))?';
    const sp = '[ \\u00a0\\u202f]?';
    RE = new RegExp(`(?<![\\p{L}\\d])(${pre})${sp}(${num})${mult}|(?<![\\d.,])(${num})${mult}${sp}(${suf})(?![\\p{L}\\d])`, 'gu');
    CUR = new RegExp(suf, 'u');
  }

  function parseNum(s) {
    s = s.replace(/[.,][-–—]$/, '').replace(/[\s'’]/g, '');
    const dot = s.lastIndexOf('.'), comma = s.lastIndexOf(',');
    let dec = -1;
    if (dot >= 0 && comma >= 0) dec = Math.max(dot, comma);
    else {
      const i = Math.max(dot, comma);
      const single = i >= 0 && s.indexOf(s[i]) === i;
      if (single && (s.length - i - 1 !== 3 || s.startsWith('0'))) dec = i;
    }
    const digits = x => x.replace(/[.,]/g, '');
    return dec < 0 ? Number(digits(s)) : Number(digits(s.slice(0, dec)) + '.' + s.slice(dec + 1));
  }

  const MULT = { k:1e3, K:1e3, thousand:1e3, M:1e6, million:1e6, B:1e9, bn:1e9, billion:1e9 };
  function format(v) {
    const c = cfg.target, locale = localeOf(cfg.lang);
    const opts = { style: 'currency', currency: c };
    if (v >= 100 && ['HUF','JPY','KRW','ISK','CLP','VND','IDR'].includes(c))
      Object.assign(opts, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const out = new Intl.NumberFormat(locale, opts).format(v);
    // If "$" means something else on this site, the currency code is clearer.
    if (out.includes('$') && !/[A-Z]\$/.test(out) && codeOf('$') !== c)
      return new Intl.NumberFormat(locale, { ...opts, currencyDisplay: 'code' }).format(v);
    return out;
  }

  function convert(text) {
    let out = '', last = 0;
    const hits = [];
    for (const m of text.matchAll(RE)) {
      const [all, pre, n1, m1, n2, m2, suf] = m;
      const code = codeOf(pre || suf);
      if (code === cfg.target || !rates[code] || ignored.has(all.trim())) continue;
      const value = parseNum(n1 || n2) * (MULT[(m1 || m2 || '').trim()] || 1);
      out += text.slice(last, m.index);
      const start = out.length;
      out += format(value / rates[code] * rates[cfg.target]);
      hits.push({ start, end: out.length, orig: all.trim() });
      last = m.index + all.length;
    }
    return hits.length ? { out: out + text.slice(last), hits } : null;
  }

  // Only text node contents are rewritten, so the page structure stays intact.
  function apply(root, nodes, values, hits, main = 0) {
    const rec = { root, nodes, orig: nodes.map(n => n.nodeValue), conv: values, hits, main };
    nodes.forEach((n, i) => { byNode.set(n, rec); n.nodeValue = values[i]; });
    rec.ranges = hits.map(h => {
      const r = new Range();
      r.setStart(nodes[main], h.start);
      r.setEnd(nodes[main], h.end);
      try { if (cfg.highlight) marks?.add(r); } catch {}
      return r;
    });
    records.add(rec);
  }
  function revert(rec) {
    rec.nodes.forEach((n, i) => { if (n.nodeValue === rec.conv[i]) n.nodeValue = rec.orig[i]; byNode.delete(n); });
    rec.ranges.forEach(r => { try { marks?.delete(r); } catch {} });
    records.delete(rec);
  }

  function textNodes(root) {
    if (root.nodeType === 3) return [root];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) list.push(w.currentNode);
    return list;
  }

  // Price split across several elements
  function trySplit(t) {
    let el = t.parentElement;
    for (let level = 0; level < 4 && el && el !== document.body; level++, el = el.parentElement) {
      if (el.textContent.replace(/\s+/g, ' ').trim().length > 40) return;
      const nodes = textNodes(el);
      if (nodes.length < 2) continue;
      if (nodes.some(n => byNode.has(n))) return;
      let joined = '';
      for (const n of nodes) {
        const p = n.parentElement;
        const cents = /^\d{2}$/.test(n.nodeValue.trim()) && /\d\s*$/.test(joined) &&
          (p.tagName === 'SUP' || /cent|fraction|decimal/i.test(p.getAttribute('class') || ''));
        joined += (cents ? ',' : '') + n.nodeValue;
      }
      joined = joined.replace(/\s+/g, ' ').trim();
      const r = convert(joined);
      if (r && r.hits.length === 1 && r.hits[0].orig === joined) {
        const count = n => n.nodeValue.replace(/\D/g, '').length;
        const main = nodes.reduce((best, n, i) => count(n) > count(nodes[best]) ? i : best, 0);
        apply(el, nodes, nodes.map((_, i) => i === main ? r.out : ''), r.hits, main);
        return;
      }
    }
  }

  function scan(root) {
    if (!root.isConnected) return;
    for (const t of textNodes(root)) {
      const p = t.parentElement;
      if (!p || tip.contains(p) || byNode.has(t) || !CUR.test(t.nodeValue) || p.closest(SKIP)) continue;
      const r = convert(t.nodeValue);
      if (r) apply(p, [t], [r.out], r.hits);
      else trySplit(t);
    }
  }

  function enqueue(node) { queue.add(node); timer ||= setTimeout(flush, 150); }
  function flush() {
    timer = 0;
    if (!rates || !enabled || document.designMode === 'on') return queue.clear();
    for (const rec of records) {
      if (rec.nodes.every(n => n.isConnected)) continue;
      revert(rec);
      if (rec.root.isConnected) queue.add(rec.root);
    }
    queue.forEach(scan);
    queue.clear();
  }

  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(enqueue);
      else {
        const rec = byNode.get(m.target);
        if (!rec) enqueue(m.target);
        else if (m.target.nodeValue !== rec.conv[rec.nodes.indexOf(m.target)]) { revert(rec); enqueue(rec.root); }
      }
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true });

  const tip = document.createElement('div');
  tip.style.cssText = 'all:initial;position:fixed;z-index:2147483647;display:none;grid-template-columns:auto auto;align-items:center;gap:2px 8px;white-space:nowrap;background:#111;color:#fff;font:13px system-ui,sans-serif;padding:6px 8px;border-radius:6px;box-shadow:0 2px 8px #0006';
  const label = document.createElement('span'), button = document.createElement('button');
  button.type = 'button';
  button.style.cssText = 'all:initial;cursor:pointer;background:#444;color:#fff;font:12px system-ui,sans-serif;padding:3px 8px;border-radius:4px';
  const credit = document.createElement('a'); // attribution required by the rate provider
  credit.href = 'https://www.exchangerate-api.com';
  credit.target = '_blank';
  credit.rel = 'noopener noreferrer';
  credit.textContent = 'Rates By Exchange Rate API';
  credit.style.cssText = 'all:initial;cursor:pointer;grid-column:1/-1;justify-self:end;color:#777;font:9px system-ui,sans-serif';
  tip.append(label, button, credit);
  let current = null, hideTimer = 0;
  function hide() { clearTimeout(hideTimer); hideTimer = 0; tip.style.display = 'none'; current = null; }

  button.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    if (!current) return;
    const orig = current;
    hide();
    ignored.add(orig);
    for (const rec of [...records]) {
      if (!rec.hits.some(h => h.orig === orig)) continue;
      revert(rec);
      enqueue(rec.root);
    }
  });

  function hover(x, y) {
    for (const el of document.elementsFromPoint(x, y).slice(0, 8)) {
      for (const n of el.childNodes) {
        const rec = byNode.get(n);
        if (!rec || rec.nodes[rec.main] !== n || n.nodeValue !== rec.conv[rec.main]) continue;
        for (let i = 0; i < rec.hits.length; i++) {
          const rect = [...rec.ranges[i].getClientRects()].find(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
          if (!rect) continue;
          clearTimeout(hideTimer);
          hideTimer = 0;
          current = rec.hits[i].orig;
          const t = tr(cfg.lang);
          label.textContent = t.original + ': ' + current;
          button.textContent = t.restore;
          if (!tip.isConnected) document.documentElement.appendChild(tip);
          tip.style.display = 'grid';
          // placed right next to the price so the pointer can reach it
          tip.style.left = Math.max(4, Math.min(rect.left, innerWidth - tip.offsetWidth - 4)) + 'px';
          tip.style.top = (rect.top >= tip.offsetHeight ? rect.top - tip.offsetHeight : rect.bottom) + 'px';
          return;
        }
      }
    }
    if (current) hideTimer ||= setTimeout(hide, 400);
  }
  addEventListener('mousemove', e => {
    if (e.composedPath().includes(tip)) { clearTimeout(hideTimer); hideTimer = 0; return; }
    frame ||= requestAnimationFrame(() => { frame = 0; hover(e.clientX, e.clientY); });
  }, { passive: true, capture: true });
  addEventListener('scroll', hide, { passive: true, capture: true });

  function restart(s) {
    [...records].forEach(revert);
    hide();
    enabled = s.enabled !== false;
    rates = s.data?.rates || null;
    cfg = { lang: s.lang || 'en', target: s.target || 'USD', dollar: s.dollar || 'auto', highlight: s.highlight !== false };
    if (rates && enabled && document.body && document.designMode !== 'on') { buildRegex(); scan(document.body); }
  }
  const load = () => chrome.storage.local.get(['data', 'enabled', 'lang', 'target', 'dollar', 'highlight']).then(s => {
    restart(s);
    if (!s.data || Date.now() >= s.data.next) chrome.runtime.sendMessage('refresh').catch(() => {});
  });
  chrome.storage.onChanged.addListener(c => { if ('enabled' in c) ignored.clear(); if (['data', 'enabled', 'lang', 'target', 'dollar', 'highlight'].some(k => k in c)) load(); });
  load();
})();
