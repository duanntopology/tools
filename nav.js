/* Bits to Atoms experimental tools: the index bar each tool shows along its top edge, and the hand-off
   of a file from one tool to the next.

   A tool loads it with one line:   <script src="/tools/nav.js" data-tool="its-id"></script>
   and leaves room for the bar with the CSS variable --b2a-nav-h (unset when this file did not load).

   To add a tool: add it to TOOLS. Nothing else in the other tools changes. */
(() => {
  'use strict';
  const HUB = 'https://bits-to-atoms.com/experimental-tools/';
  /* site: where it lives on duanntopology.github.io · page: its page on bits-to-atoms.com · takes: what it accepts */
  const TOOLS = [
    { id: 'hatchlab', name: 'hatchlab', site: '/hatchlab/ui/', page: 'https://bits-to-atoms.com/hatchlab/', takes: ['3mf', 'image'],
      blurb: 'Shading and hatching for pen plotters, lasers and FDM printers.' },
    { id: 'kirigami-object', name: 'Kirigami object', site: '/kirigami/object.html', page: 'https://bits-to-atoms.com/kirigami-object-maker/', takes: ['3mf'],
      blurb: 'Unfolds a 3MF model into one sheet that you cut, crease and fold into the whole object.' },
    { id: 'kirigami-popup', name: 'Kirigami pop-up', site: '/kirigami/', page: 'https://bits-to-atoms.com/kirigami-popup-maker/', takes: ['3mf'],
      blurb: 'Turns a 3MF model into a 90° pop-up card cut from one sheet.' },
    { id: 'cookie-cutter', name: 'Cookie cutter', site: '/photo-cookie-cutter-maker/app/', page: 'https://bits-to-atoms.com/cookie-cutter-maker-9t4x/', takes: [],
      blurb: 'Turns a photo of a person or a pet, or a word, into a 3D-printable cookie cutter.' },
  ];
  const LOCAL = { 'kirigami-popup': '/', 'kirigami-object': '/object.html' };   /* the kirigami helper on this computer */
  const BAR = 34, KEEP_MS = 15 * 60 * 1000;

  const me = document.currentScript;
  const here = (me && me.dataset.tool) || '';

  /* ---------- where this copy is running ---------- */
  let framed = false;
  try { framed = window.top !== window.self; } catch { framed = true; }
  let parent = '';
  if (framed) {
    try {
      parent = location.ancestorOrigins && location.ancestorOrigins.length ? location.ancestorOrigins[0]
        : document.referrer ? new URL(document.referrer).origin : '';
    } catch { parent = ''; }
  }
  const onSite = framed && /^https:\/\/([a-z0-9-]+\.)?bits-to-atoms\.com$/.test(parent);     /* inside a Bits to Atoms page */
  const pages = /^\/(tools|kirigami|hatchlab|photo-cookie-cutter-maker)\//.test(location.pathname);                    /* the GitHub Pages layout */
  const helper = !pages && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  /* same: the other tool opens in the same browser storage, so a file can be handed to it */
  function link(t) {
    if (onSite) return { href: t.page, target: '_top', same: true };
    if (pages) return { href: t.site, target: '', same: true };
    if (helper && LOCAL[t.id] && LOCAL[here]) return { href: LOCAL[t.id], target: '', same: true };
    return { href: t.page, target: '_blank', same: false };
  }

  /* ---------- the bar ---------- */
  let root = null, row = null;
  const CSS = `
    :host{all:initial;position:fixed;left:0;right:0;top:0;height:${BAR}px;z-index:2147483000;display:block;
      background:#15171c;color:#b9bdc7;font:500 12.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;
      border-bottom:1px solid #000;-webkit-font-smoothing:antialiased}
    .row{display:flex;align-items:stretch;height:100%;overflow-x:auto;scrollbar-width:none;white-space:nowrap}
    .row::-webkit-scrollbar{display:none}
    a{color:inherit;text-decoration:none;display:flex;align-items:center;padding:0 12px;border-bottom:2px solid transparent;border-top:2px solid transparent}
    a:hover{color:#fff}
    a:focus-visible{outline:2px solid #8ab4ff;outline-offset:-3px}
    .home{color:#fff;font-weight:650;letter-spacing:.02em;padding-left:14px}
    .home span{color:#8d919c;font-weight:500;margin-left:7px}
    .sep{width:1px;background:#2c2f37;margin:8px 4px}
    a[aria-current]{color:#fff;border-bottom-color:#fff}
    .msg{display:flex;align-items:center;gap:10px;padding:0 14px;color:#fff}
    .msg a{padding:5px 10px;border:1px solid #fff;border-radius:5px}
    .msg button{all:unset;cursor:pointer;color:#b9bdc7;padding:5px 6px}
    @media (max-width:560px){.home span{display:none}a{padding:0 9px}.home{padding-left:10px}}
  `;
  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const k in props || {}) { if (props[k] != null && props[k] !== '') e.setAttribute(k, props[k]); }
    e.append(...kids);
    return e;
  }
  function drawLinks() {
    row.replaceChildren();
    const hubTarget = onSite ? '_top' : (pages || here === '') ? '' : '_blank';
    const home = el('a', { class: 'home', href: HUB, target: hubTarget, rel: hubTarget === '_blank' ? 'noopener' : null }, 'Bits to Atoms', el('span', {}, 'experimental tools'));
    row.append(home, el('span', { class: 'sep', 'aria-hidden': 'true' }));
    for (const t of TOOLS) {
      const l = link(t), cur = t.id === here;
      row.append(el('a', { href: l.href, target: l.target, rel: l.target === '_blank' ? 'noopener' : null, title: t.blurb, 'aria-current': cur ? 'page' : null }, t.name));
    }
  }
  function mount() {
    if (root || !document.body) return;
    const host = el('div', { id: 'b2a-tools' });
    root = host.attachShadow({ mode: 'open' });
    row = el('nav', { class: 'row', 'aria-label': 'Bits to Atoms experimental tools' });
    root.append(el('style', {}, CSS), row);
    drawLinks();
    document.body.prepend(host);
  }
  /* a line in the bar with one link, used when the browser will not move to the other tool by itself */
  function say(text, href, target, label) {
    mount(); if (!row) return;
    const back = el('button', { type: 'button', 'aria-label': 'Close' }, '✕');
    back.onclick = drawLinks;
    row.replaceChildren(el('span', { class: 'msg' }, text, href ? el('a', { href, target }, label || 'Open') : '', back));
  }

  document.documentElement.style.setProperty('--b2a-nav-h', BAR + 'px');
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* ---------- hand-off: one waiting file for each tool, kept in this browser only ---------- */
  function store(mode, fn) {
    return new Promise((ok, no) => {
      let q;
      try { q = indexedDB.open('b2a-tools', 1); } catch (e) { no(e); return; }
      q.onupgradeneeded = () => q.result.createObjectStore('handoff');
      q.onerror = () => no(q.error);
      q.onsuccess = () => {
        const db = q.result;
        let out;
        try {
          const tx = db.transaction('handoff', mode);
          const r = fn(tx.objectStore('handoff'));
          if (r) r.onsuccess = () => { out = r.result; };
          tx.oncomplete = () => { db.close(); ok(out); };
          tx.onerror = tx.onabort = () => { db.close(); no(tx.error); };
        } catch (e) { db.close(); no(e); }
      };
    });
  }
  async function bytes(data) {
    if (data instanceof ArrayBuffer) return data;
    if (ArrayBuffer.isView(data)) return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
    return await new Response(data).arrayBuffer();
  }
  const tool = id => TOOLS.find(t => t.id === id) || null;

  /* tools a file of this kind can be handed to from here */
  function targets(kind) {
    return TOOLS.filter(t => t.id !== here && t.takes.includes(kind) && link(t).same).map(t => ({ id: t.id, name: t.name }));
  }
  function go(id) {
    const t = tool(id); if (!t) return;
    const l = link(t);
    try {
      if (l.target === '_top') window.top.location.href = l.href;
      else if (l.target === '_blank') window.open(l.href, '_blank', 'noopener');
      else location.href = l.href;
    } catch {
      say('Ready in ' + t.name + '.', l.href, l.target, 'Open ' + t.name);
    }
  }
  /* item: {kind: '3mf' | 'image', name, type, data: Blob | ArrayBuffer | typed array, meta: {...}} */
  async function send(id, item) {
    const t = tool(id);
    if (!t || !link(t).same) throw new Error('That tool cannot take a file from here.');
    const data = await bytes(item.data);
    await store('readwrite', s => s.put({ kind: item.kind, name: item.name || 'file', type: item.type || '', data, meta: item.meta || {}, from: here, t: Date.now() }, id));
    go(id);
  }
  /* the file waiting for this tool, once: null when there is none or it is old */
  async function receive(id) {
    id = id || here;
    let item = null;
    try {
      item = await store('readwrite', s => { const r = s.get(id); s.delete(id); return r; });
    } catch { return null; }
    if (!item || Date.now() - item.t > KEEP_MS) return null;
    return item;
  }

  window.B2ATools = { here, tools: TOOLS.map(t => ({ ...t })), hub: HUB, targets, send, receive, go, onSite, barHeight: BAR };
})();
