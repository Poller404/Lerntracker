/* Tools-Switcher: Knopf oben rechts, der zu den anderen eigenen Apps wechselt (wie der App-Starter von Office, aber eigenes System).
   Eine Datei für alle Apps. Die Liste der Apps kommt von https://tools.timoschmid.ch/apps.json und wird lokal zwischengespeichert;
   ohne Netz gilt die eingebaute Liste unten. Neue App = ein Eintrag in apps.json im Portal, die Apps selbst bleiben unverändert.
   Einbinden: ein script-Tag mit src="https://tools.timoschmid.ch/switcher.js", data-current="workboard" und defer (siehe portal/README.md),
   oder vorher window.TOOLS_SWITCHER = {current:'lerntracker'} setzen und die Datei inline einfügen.
   Optionen (data-… am Script-Tag oder in window.TOOLS_SWITCHER): current (id der eigenen App), position ("fixed" Standard oder "inline"
   mit target = CSS-Selektor, in den der Knopf eingesetzt wird). Setzt auf <html> die Klasse "has-tools-switcher". */
(function () {
  'use strict';
  if (window.__toolsSwitcher) return;
  window.__toolsSwitcher = true;
  if (window.claude) return; // nicht in der claude.ai-Vorschau
  if (window.self !== window.top) return; // nicht in iframes

  var PORTAL = 'https://tools.timoschmid.ch/';
  var APPS_URL = PORTAL + 'apps.json';
  var CACHE_KEY = 'tools-switcher:apps';
  var ICON_BOOK = 'M3.5 6.2c2.9-1.5 5.7-1.5 8.5 0v12.6c-2.8-1.5-5.6-1.5-8.5 0zM12 6.2c2.8-1.5 5.6-1.5 8.5 0v12.6c-2.9-1.5-5.7-1.5-8.5 0z';
  var ICON_BOARD = 'M4 4h5v16H4zM10.5 4h5v10h-5zM17 4h3v7h-3z';
  var ICON_BINGO = 'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16';
  var ICON_WIDGETS = 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z';
  var DEFAULT_APPS = [
    { id: 'lerntracker', name: 'Lerntracker', description: 'Module, Aufträge, Noten, Notizen', url: 'https://tools.timoschmid.ch/Lerntracker/', color: '#4f46e5', icon: ICON_BOOK },
    { id: 'workboard', name: 'Work Board', description: 'Aufgaben und Boards für die Arbeit', url: 'https://tools.timoschmid.ch/work-board/', color: '#2f5bea', icon: ICON_BOARD },
    { id: 'itbingo', name: 'IT-Bingo', description: 'Meeting-Bingo für die IT', url: 'https://tools.timoschmid.ch/IT-Bingo/', color: '#0d9488', icon: ICON_BINGO },
    { id: 'hfwidgets', name: 'HF Widgets', description: 'Uhr, Fokus, Heute und mehr', url: 'https://tools.timoschmid.ch/hf-widgets/', color: '#ea580c', icon: ICON_WIDGETS }
  ];

  var me = document.currentScript;
  var cfg = window.TOOLS_SWITCHER || {};
  var opt = function (k, d) { return cfg[k] != null ? cfg[k] : (me && me.dataset && me.dataset[k] != null ? me.dataset[k] : d); };
  var current = String(opt('current', '')).toLowerCase();
  var position = opt('position', 'fixed');
  var target = opt('target', '');

  var store = {
    get: function () { try { var v = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); return v && Array.isArray(v.apps) ? v.apps : null; } catch (e) { return null; } },
    set: function (apps) { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ apps: apps, at: Date.now() })); } catch (e) {} }
  };
  var valid = function (a) { return a && typeof a.name === 'string' && typeof a.url === 'string' && /^https?:\/\//.test(a.url); };
  var apps = (store.get() || DEFAULT_APPS).filter(valid);

  var norm = function (u) { try { var x = new URL(u, location.href); return x.origin + x.pathname.replace(/index\.html$/, ''); } catch (e) { return ''; } };
  var isCurrent = function (a) {
    if (current) return String(a.id || '').toLowerCase() === current;
    var here = norm(location.href), there = norm(a.url);
    return !!there && here.indexOf(there) === 0;
  };

  var host = document.createElement('div');
  host.className = 'tools-switcher';
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  var css =
    ':host{all:initial;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;--ts-bg:#ffffff;--ts-fg:#15171c;--ts-muted:#686c76;--ts-line:#e5e2db;--ts-hover:#f2f1ee;--ts-ring:#4f46e5;color-scheme:light}' +
    '@media (prefers-color-scheme:dark){:host{--ts-bg:#17181f;--ts-fg:#eceef3;--ts-muted:#9a9fac;--ts-line:#2a2c37;--ts-hover:#20222b;--ts-ring:#8b83ff;color-scheme:dark}}' +
    ':host([data-theme="light"]){--ts-bg:#ffffff;--ts-fg:#15171c;--ts-muted:#686c76;--ts-line:#e5e2db;--ts-hover:#f2f1ee;--ts-ring:#4f46e5;color-scheme:light}' +
    ':host([data-theme="dark"]){--ts-bg:#17181f;--ts-fg:#eceef3;--ts-muted:#9a9fac;--ts-line:#2a2c37;--ts-hover:#20222b;--ts-ring:#8b83ff;color-scheme:dark}' +
    '.wrap{position:relative}' +
    '.wrap.fixed{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:calc(env(safe-area-inset-right,0px) + 12px);z-index:65}' +
    '.btn{width:38px;height:38px;border-radius:12px;border:1px solid var(--ts-line);background:color-mix(in srgb,var(--ts-bg) 86%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:var(--ts-fg);display:grid;place-items:center;cursor:pointer;padding:0;box-shadow:0 6px 18px -10px rgb(0 0 0 / .35);transition:background .15s}' +
    '.btn:hover,.btn[aria-expanded="true"]{background:var(--ts-hover)}' +
    '.btn:focus-visible,.app:focus-visible,.all:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}' +
    '.btn svg{width:20px;height:20px}' +
    '.wrap.inline{display:inline-block;vertical-align:middle}.wrap.inline .btn{width:34px;height:34px;border-radius:9px;box-shadow:none;background:transparent}.wrap.inline .btn:hover,.wrap.inline .btn[aria-expanded="true"]{background:var(--ts-hover)}.wrap.inline .pop{top:42px;z-index:1000}' +
    '.pop{position:absolute;top:46px;right:0;width:min(330px,calc(100vw - 24px));background:var(--ts-bg);color:var(--ts-fg);border:1px solid var(--ts-line);border-radius:18px;box-shadow:0 24px 60px -20px rgb(0 0 0 / .45);padding:14px;transform-origin:top right;animation:in .14s ease-out}' +
    '@keyframes in{from{opacity:0;transform:scale(.96) translateY(-4px)}}' +
    '@media (prefers-reduced-motion:reduce){.pop{animation:none}}' +
    '.pop[hidden]{display:none}' +
    '.hd{display:flex;align-items:baseline;justify-content:space-between;padding:2px 4px 10px;font-size:13px;font-weight:650;letter-spacing:-.01em}' +
    '.hd span{font-weight:500;font-size:11px;color:var(--ts-muted)}' +
    '.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}' +
    '.app{display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 4px 10px;border-radius:14px;text-decoration:none;color:var(--ts-fg);font-size:12px;font-weight:550;text-align:center;line-height:1.2;position:relative}' +
    '.app:hover{background:var(--ts-hover)}' +
    '.app .ic{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;color:#fff;box-shadow:0 1px 0 rgb(255 255 255 / .28) inset,0 8px 16px -10px rgb(0 0 0 / .6)}' +
    '.app .ic svg{width:22px;height:22px}' +
    '.app .ic b{font-size:18px;font-weight:700}' +
    '.app.cur{background:var(--ts-hover)}' +
    '.app.cur::after{content:"";position:absolute;bottom:5px;width:5px;height:5px;border-radius:50%;background:var(--ts-ring)}' +
    '.all{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:10px;padding:10px;border-radius:12px;border:1px solid var(--ts-line);color:var(--ts-fg);text-decoration:none;font-size:12.5px;font-weight:600}' +
    '.all:hover{background:var(--ts-hover)}';

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safeColor = function (c) { return /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#64748b'; };
  var iconHtml = function (a) {
    if (a.icon && /^[MmLlHhVvCcSsQqTtAaZz0-9 .,\-]+$/.test(a.icon)) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + a.icon + '"/></svg>';
    return '<b aria-hidden="true">' + esc((a.name || '?').charAt(0).toUpperCase()) + '</b>';
  };
  var dots = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="19" r="2"/></svg>';

  root.innerHTML = '<style>' + css + '</style><div class="wrap ' + (position === 'inline' ? 'inline' : 'fixed') + '">' +
    '<button class="btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Zu einer anderen App wechseln" title="Meine Tools">' + dots + '</button>' +
    '<div class="pop" role="menu" aria-label="Meine Tools" hidden></div></div>';
  var btn = root.querySelector('.btn'), pop = root.querySelector('.pop');

  function render() {
    pop.innerHTML = '<div class="hd">Meine Tools<span>tools.timoschmid.ch</span></div><div class="grid">' +
      apps.map(function (a) {
        var cur = isCurrent(a);
        return '<a class="app' + (cur ? ' cur' : '') + '" role="menuitem" href="' + esc(a.url) + '"' + (cur ? ' aria-current="page"' : '') +
          ' title="' + esc(a.description || a.name) + '"><span class="ic" style="background:' + safeColor(a.color) + '">' + iconHtml(a) + '</span>' + esc(a.name) + '</a>';
      }).join('') +
      '</div><a class="all" role="menuitem" href="' + PORTAL + '">Alle Tools anzeigen</a>';
  }
  function open(kbd) { render(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = pop.querySelector('.app:not(.cur)') || pop.querySelector('a'); if (f && kbd) f.focus({ preventScroll: true }); refresh(); }
  function close(focus) { if (pop.hidden) return; pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus({ preventScroll: true }); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); pop.hidden ? open(e.detail === 0) : close(); }); // detail 0 = per Tastatur geöffnet
  pop.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.cur');
    if (a) { e.preventDefault(); close(true); } // aktuelle App: nur schliessen
  });
  document.addEventListener('click', function (e) { if (!e.composedPath || e.composedPath().indexOf(host) < 0) close(); }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); close(true); }
  }, true);
  pop.addEventListener('keydown', function (e) {
    var items = [].slice.call(pop.querySelectorAll('a')), i = items.indexOf(root.activeElement || document.activeElement);
    var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step && items.length) { e.preventDefault(); items[(i + step + items.length) % items.length].focus(); }
    if (e.key === 'Tab' && items.length) { // Fokus bleibt im Menü
      var first = items[0], last = items[items.length - 1], act = root.activeElement;
      if (e.shiftKey && act === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus(); }
    }
  });

  var fetched = 0;
  function refresh() {
    if (Date.now() - fetched < 60000 || !window.fetch) return;
    fetched = Date.now();
    fetch(APPS_URL, { cache: 'no-cache', credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var list = d && Array.isArray(d.apps) ? d.apps.filter(valid) : null;
      if (!list || !list.length) return;
      apps = list; store.set(list);
      if (!pop.hidden) render();
    }).catch(function () {});
  }

  function syncTheme() { var t = document.documentElement.getAttribute('data-theme'); if (t) host.setAttribute('data-theme', t); else host.removeAttribute('data-theme'); }
  function mount() {
    var t = position === 'inline' && target ? document.querySelector(target) : null;
    (t || document.body).appendChild(host);
    if (!t && position === 'inline') root.querySelector('.wrap').className = 'wrap fixed';
    document.documentElement.classList.add('has-tools-switcher');
    syncTheme();
    try { new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) {}
    setTimeout(refresh, 1500);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
