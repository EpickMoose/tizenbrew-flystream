/* FlyStream TV (tizenbrew-flystream) v1.0.0
 * Target: https://flystream.net | TizenBrew packageType: mods
 * Compatibility: ES2019 / Samsung Tizen 6.5 (Chromium 85+)
 * Built: 2026-12-29T06:46:30.634Z
 */
(function () {
'use strict';
/* FlyStream TV Spatial Navigation, Player UX & Popup Shield (ES2019 / Tizen 6.5) */

if (window.__FLYSTREAM_TV_LOADED__) {
  return;
}
window.__FLYSTREAM_TV_LOADED__ = true;

var FOCUS_CLASS = 'fs-tv-focus';
var STYLE_ID = 'flystream-tv-style';
var TOAST_ID = 'flystream-tv-toast';
var ALLOWED_HOSTS = {
  'flystream.net': true,
  'www.flystream.net': true
};
var TIZEN_KEYS = [
  'MediaPlayPause',
  'MediaPlay',
  'MediaPause',
  'MediaFastForward',
  'MediaRewind',
  'MediaStop'
];
var INTERACTIVE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="tab"]:not([aria-disabled="true"])',
  'input:not([type="hidden"]):not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  'label.toggle',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');

var state = {
  booted: false,
  focused: null,
  playerControlsFocused: false,
  imeActive: false,
  lastPath: '',
  lastScopeKind: 'page',
  backExitArmedAt: 0,
  toastTimer: null,
  reconcileTimer: null,
  sweepTimer: null,
  blockedPopups: 0,
  removedOverlays: 0,
  observer: null,
  historyPatched: false
};

/* ---------- 1. Anubis / Anti-Bot Safe Passthrough ---------- */

function isBotChallenge() {
  try {
    var title = String(document.title || '');
    if (/making sure|just a moment/i.test(title)) {
      return true;
    }
    if (document.querySelector('#anubis_challenge, #anubis_version, [data-anubis], script[src*="anubis"], script[src*="main.mjs"]')) {
      return true;
    }
    if (document.body && document.body.textContent && document.body.textContent.indexOf("Making sure you're not a bot!") !== -1) {
      return true;
    }
    var appRoot = document.getElementById('fs-app');
    if (!appRoot || appRoot.children.length === 0) {
      return true;
    }
    return false;
  } catch (err) {
    return true;
  }
}

/* ---------- 2. Utility & Toast ---------- */

function isVisible(el) {
  if (!el || el.nodeType !== 1) return false;
  if (!el.isConnected) return false;
  if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false;
  if (el.hidden) return false;
  try {
    var st = window.getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) {
      return false;
    }
    var rect = el.getBoundingClientRect();
    return rect.width >= 2 && rect.height >= 2;
  } catch (err) {
    return false;
  }
}

function getRect(el) {
  var r = el.getBoundingClientRect();
  return {
    left: r.left,
    top: r.top,
    right: r.right,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2
  };
}

function showToast(text, ms) {
  try {
    var toast = document.getElementById(TOAST_ID);
    if (!toast) {
      toast = document.createElement('div');
      toast.id = TOAST_ID;
      toast.className = 'fs-tv-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-visible');
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
    }
    state.toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, ms || 1800);
  } catch (err) {
    /* ignore toast errors */
  }
}

function wakePlayerHud(playerEl) {
  if (!playerEl) return;
  try {
    var rect = playerEl.getBoundingClientRect();
    var evt = new MouseEvent('mousemove', {
      bubbles: true,
      cancelable: true,
      clientX: Math.floor(rect.left + rect.width / 2),
      clientY: Math.floor(rect.top + rect.height / 2)
    });
    playerEl.dispatchEvent(evt);
  } catch (err) {
    /* ignore */
  }
}

function getPlayerRoot() {
  var rp = document.querySelector('.reel-player-mount .rp, .rp');
  if (rp && isVisible(rp)) return rp;
  return null;
}

function getVideo() {
  var rp = getPlayerRoot();
  if (rp) {
    var v = rp.querySelector('video');
    if (v) return v;
  }
  return document.querySelector('video');
}

function isEditable(el) {
  if (!el || el.nodeType !== 1) return false;
  var tag = el.tagName.toUpperCase();
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    var type = String(el.getAttribute('type') || 'text').toLowerCase();
    return type !== 'checkbox' && type !== 'radio' && type !== 'range' && type !== 'button' && type !== 'submit' && type !== 'reset';
  }
  return !!el.isContentEditable;
}

function safeClick(el) {
  if (!el) return;
  try {
    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
    if (typeof el.click === 'function') {
      el.click();
    } else {
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  } catch (err) {
    try { el.click(); } catch (e2) { /* ignore */ }
  }
}

/* ---------- 3. Tizen Hardware Key Registration ---------- */

function registerTizenKeys() {
  try {
    if (window.tizen && window.tizen.tvinputdevice) {
      var dev = window.tizen.tvinputdevice;
      if (typeof dev.registerKeyBatch === 'function') {
        dev.registerKeyBatch(TIZEN_KEYS, function () {}, function () {});
      } else if (typeof dev.registerKey === 'function') {
        for (var i = 0; i < TIZEN_KEYS.length; i++) {
          try { dev.registerKey(TIZEN_KEYS[i]); } catch (e) { /* ignore */ }
        }
      }
    }
  } catch (err) {
    /* non-Tizen browser environment */
  }
}

/* ---------- 4. TV CSS Injection ---------- */

function injectCss() {
  if (document.getElementById(STYLE_ID)) return;
  var css = [
    'html, body { scroll-behavior: smooth; }',
    '.' + FOCUS_CLASS + ' {',
    '  outline: 3px solid #38f2ff !important;',
    '  outline-offset: 3px !important;',
    '  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.92), 0 0 24px rgba(56, 242, 255, 0.78) !important;',
    '  border-radius: 10px;',
    '  position: relative !important;',
    '  z-index: 25 !important;',
    '}',
    'a.poster.' + FOCUS_CLASS + ', .ep a.still.' + FOCUS_CLASS + ', button.tile.' + FOCUS_CLASS + ', .card > a.' + FOCUS_CLASS + ' {',
    '  transform: scale(1.045) !important;',
    '  transition: transform 140ms ease, box-shadow 140ms ease !important;',
    '}',
    'button.round.' + FOCUS_CLASS + ', .rp__btn.' + FOCUS_CLASS + ', .hdr-btn.' + FOCUS_CLASS + ' {',
    '  border-radius: 999px !important;',
    '  transform: scale(1.08) !important;',
    '  transition: transform 120ms ease, box-shadow 120ms ease !important;',
    '}',
    'input.' + FOCUS_CLASS + ', textarea.' + FOCUS_CLASS + ', label.toggle.' + FOCUS_CLASS + ' {',
    '  outline-offset: 4px !important;',
    '}',
    'div.banner.info[role="status"], aside.welcome[aria-label="Welcome"], .install-banner, [data-install-banner], .mobile-banner, .app-download-banner {',
    '  display: none !important;',
    '}',
    'html.season-fx::before, html.season-fx::after {',
    '  display: none !important;',
    '  animation: none !important;',
    '}',
    '.fs-tv-toast {',
    '  position: fixed;',
    '  left: 50%;',
    '  bottom: 64px;',
    '  transform: translateX(-50%) translateY(16px);',
    '  background: rgba(8, 14, 22, 0.94);',
    '  color: #f4fbff;',
    '  border: 2px solid rgba(56, 242, 255, 0.65);',
    '  border-radius: 999px;',
    '  padding: 12px 28px;',
    '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
    '  font-size: 24px;',
    '  font-weight: 600;',
    '  letter-spacing: 0.02em;',
    '  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.55), 0 0 18px rgba(56, 242, 255, 0.25);',
    '  pointer-events: none;',
    '  opacity: 0;',
    '  transition: opacity 160ms ease, transform 160ms ease;',
    '  z-index: 2147483640;',
    '  white-space: nowrap;',
    '}',
    '.fs-tv-toast.is-visible {',
    '  opacity: 1;',
    '  transform: translateX(-50%) translateY(0);',
    '}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = STYLE_ID;
  style.type = 'text/css';
  style.appendChild(document.createTextNode(css));
  (document.head || document.documentElement).appendChild(style);
}

/* ---------- 5. Popup & Click-Hijack Shield ---------- */

function isAllowedPopupUrl(url) {
  if (!url) return false;
  var s = String(url).trim();
  if (!s || s === 'about:blank' || s.toLowerCase().indexOf('javascript:') === 0) {
    return false;
  }
  try {
    var parsed = new URL(s, window.location.href);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    return !!ALLOWED_HOSTS[parsed.hostname.toLowerCase()];
  } catch (err) {
    return false;
  }
}

function installPopupShield() {
  try {
    var origOpen = window.open;
    if (origOpen && !origOpen.__fsShielded) {
      var wrappedOpen = function (url) {
        if (!isAllowedPopupUrl(url)) {
          state.blockedPopups += 1;
          showToast('Blocked popup', 1200);
          return null;
        }
        return origOpen.apply(window, arguments);
      };
      wrappedOpen.__fsShielded = true;
      window.open = wrappedOpen;
    }
  } catch (err) {
    /* ignore if read-only */
  }
}

function isProtectedContainer(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.id === 'fs-app' || el.id === TOAST_ID) return true;
  if (el.closest && el.closest('#fs-app, .reel-player-mount, .rp, .sheet, .pm, .fs-player-menu, [role="dialog"]')) {
    return true;
  }
  var tag = el.tagName.toUpperCase();
  if (tag === 'VIDEO' || tag === 'AUDIO' || tag === 'IFRAME' || tag === 'SCRIPT' || tag === 'STYLE') {
    return true;
  }
  var src = String(el.getAttribute('src') || '');
  if (src.indexOf('challenges.cloudflare.com') !== -1 || src.indexOf('ddos-guard') !== -1) {
    return true;
  }
  if (el.querySelector && el.querySelector('iframe[src*="challenges.cloudflare.com"], iframe[src*="ddos-guard"], video')) {
    return true;
  }
  return false;
}

function sweepClickHijackOverlays() {
  try {
    if (!document.body) return;
    var vw = window.innerWidth || 1920;
    var vh = window.innerHeight || 1080;
    var kids = document.body.children;
    for (var i = kids.length - 1; i >= 0; i--) {
      var el = kids[i];
      if (isProtectedContainer(el)) continue;
      var st = window.getComputedStyle(el);
      if (st.position !== 'fixed' && st.position !== 'absolute') continue;
      var r = el.getBoundingClientRect();
      var coversScreen = r.width >= vw * 0.85 && r.height >= vh * 0.85;
      if (!coversScreen) continue;
      var bg = st.backgroundColor || '';
      var isTransparentBg = bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)';
      var isInvisible = Number(st.opacity) <= 0.05 || (isTransparentBg && !String(el.textContent || '').trim());
      var z = Number(st.zIndex) || 0;
      if (isInvisible && z >= 10 && st.pointerEvents !== 'none') {
        el.parentNode.removeChild(el);
        state.removedOverlays += 1;
      }
    }
  } catch (err) {
    /* ignore sweep errors */
  }
}

/* ---------- 6. Scope & Focusable Discovery ---------- */

function getActiveDialog() {
  var menus = document.querySelectorAll('.fs-player-menu div.pm[role="dialog"], div.pm[role="dialog"]');
  for (var i = menus.length - 1; i >= 0; i--) {
    if (isVisible(menus[i])) return menus[i];
  }
  var modals = document.querySelectorAll('div.sheet div.card[role="dialog"][aria-modal="true"], div.card[role="dialog"][aria-modal="true"]');
  for (var j = modals.length - 1; j >= 0; j--) {
    if (isVisible(modals[j])) return modals[j];
  }
  var generic = document.querySelectorAll('[role="dialog"]');
  for (var k = generic.length - 1; k >= 0; k--) {
    if (isVisible(generic[k])) return generic[k];
  }
  return null;
}

function getActiveScope() {
  var dialog = getActiveDialog();
  if (dialog) {
    return { kind: 'dialog', el: dialog };
  }
  var rp = getPlayerRoot();
  if (rp) {
    return { kind: 'player', el: rp };
  }
  return { kind: 'page', el: document.getElementById('fs-app') || document.body };
}

function shouldSkipElement(el) {
  if (!isVisible(el)) return true;
  if (el.matches && el.matches('button.arrow.left, button.arrow.right, button.arrow[aria-label^="Scroll "]')) {
    return true;
  }
  /* Skip checkbox inside label.toggle because the label itself is the focus target */
  if (el.tagName && el.tagName.toUpperCase() === 'INPUT' && el.getAttribute('type') === 'checkbox' && el.closest && el.closest('label.toggle')) {
    return true;
  }
  /* Skip nested interactive controls inside posters/cards unless it's a distinct button in .ep */
  var parent = el.parentElement;
  while (parent && parent !== document.body) {
    if (parent.matches && parent.matches('a.poster, a.still, label.toggle, button, a[href]')) {
      return true;
    }
    parent = parent.parentElement;
  }
  return false;
}

function getFocusables(scopeEl) {
  if (!scopeEl) return [];
  var nodes = scopeEl.querySelectorAll(INTERACTIVE_SELECTOR);
  var list = [];
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    if (!shouldSkipElement(el)) {
      list.push(el);
    }
  }
  return list;
}

function findPlayerControls(rp) {
  if (!rp) return [];
  var result = [];
  var groups = rp.querySelectorAll('.rp__top, .rp__controls');
  for (var g = 0; g < groups.length; g++) {
    var items = groups[g].querySelectorAll(INTERACTIVE_SELECTOR);
    for (var i = 0; i < items.length; i++) {
      if (!shouldSkipElement(items[i])) {
        result.push(items[i]);
      }
    }
  }
  /* Also catch floating Skip Intro button inside player */
  var allBtns = rp.querySelectorAll('button:not([disabled])');
  for (var b = 0; b < allBtns.length; b++) {
    var btn = allBtns[b];
    if (result.indexOf(btn) !== -1) continue;
    var txt = String(btn.textContent || '').toLowerCase();
    if (txt.indexOf('skip intro') !== -1 || txt.indexOf('skip recap') !== -1) {
      if (isVisible(btn)) result.push(btn);
    }
  }
  return result;
}

/* ---------- 7. Focus Management & Auto-Scroll ---------- */

function clearFocusVisual() {
  var prev = document.querySelectorAll('.' + FOCUS_CLASS);
  for (var i = 0; i < prev.length; i++) {
    prev[i].classList.remove(FOCUS_CLASS);
  }
}

function scrollElementIntoTvView(el) {
  if (!el) return;
  try {
    el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  } catch (err) {
    try { el.scrollIntoView(false); } catch (e2) { /* ignore */ }
  }
  /* Keep horizontal poster carousels centered nicely */
  try {
    var scroller = el.closest ? el.closest('.track, .row, .carousel') : null;
    if (scroller && scroller.scrollWidth > scroller.clientWidth) {
      var er = el.getBoundingClientRect();
      var sr = scroller.getBoundingClientRect();
      var targetLeft = scroller.scrollLeft + (er.left - sr.left) - (sr.width - er.width) / 2;
      if (targetLeft < 0) targetLeft = 0;
      if (typeof scroller.scrollTo === 'function') {
        scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
      } else {
        scroller.scrollLeft = targetLeft;
      }
    }
  } catch (err) {
    /* ignore */
  }
}

function setFocus(el, opts) {
  opts = opts || {};
  clearFocusVisual();
  if (!el || !el.isConnected) {
    state.focused = null;
    return false;
  }
  state.focused = el;
  el.classList.add(FOCUS_CLASS);

  var rp = getPlayerRoot();
  if (rp && !getActiveDialog()) {
    state.playerControlsFocused = rp.contains(el) && !!(el.closest && el.closest('.rp__controls, .rp__top'));
    if (state.playerControlsFocused) {
      wakePlayerHud(rp);
    }
  } else {
    state.playerControlsFocused = false;
  }

  if (!opts.noScroll) {
    scrollElementIntoTvView(el);
  }

  if (opts.nativeFocus && typeof el.focus === 'function') {
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} }
  } else if (document.activeElement && isEditable(document.activeElement) && document.activeElement !== el) {
    try { document.activeElement.blur(); } catch (e3) {}
    state.imeActive = false;
  }
  return true;
}

function clearPlayerControlFocus() {
  clearFocusVisual();
  state.focused = null;
  state.playerControlsFocused = false;
}

function pickDefaultElement(scope) {
  if (!scope || !scope.el) return null;
  var el = scope.el;

  if (scope.kind === 'dialog') {
    var preferredDialog = el.querySelectorAll('.tiles button.tile, button.option.on, button.option, button.row[data-node], button.pill.on, button.pill');
    for (var i = 0; i < preferredDialog.length; i++) {
      if (!shouldSkipElement(preferredDialog[i])) return preferredDialog[i];
    }
    var df = getFocusables(el);
    return df.length ? df[0] : null;
  }

  if (scope.kind === 'player') {
    /* Start in playback/seek mode so Left/Right seek immediately; ArrowDown wakes controls */
    return null;
  }

  var path = window.location.pathname || '/';
  var selectors = [];
  if (path.indexOf('/search') === 0) {
    selectors = ['input[type="search"]', 'input[type="text"]', 'input:not([type="hidden"])', 'a.poster'];
  } else if (path.indexOf('/tv/') === 0 || path.indexOf('/movie/') === 0 || path.indexOf('/anime/') === 0) {
    selectors = ['article.detail button.play:not([disabled])', '.hero .actions button.play', '.ep a.still', 'article.detail button.back'];
  } else {
    selectors = ['section.hero .slide.shown a.btn', 'section.shelf a.poster', 'a.poster', 'header.top a.tab'];
  }

  for (var s = 0; s < selectors.length; s++) {
    var matches = el.querySelectorAll(selectors[s]);
    for (var m = 0; m < matches.length; m++) {
      if (!shouldSkipElement(matches[m])) return matches[m];
    }
  }
  var all = getFocusables(el);
  return all.length ? all[0] : null;
}

/* ---------- 8. Geometric Spatial Navigation Scoring ---------- */

function getRowContainer(el) {
  if (!el || !el.closest) return null;
  return el.closest('.track, .rp__row, .rp__top, .tiles, nav[aria-label="Primary"], .nav-cluster, .buttons, .actions, [role="tablist"], [role="group"], .choice-pills, .tools, .list.carousel');
}

function findNext(current, dir, candidates) {
  if (!candidates || candidates.length === 0) return null;
  if (!current || !isVisible(current)) {
    return candidates[0];
  }
  var from = getRect(current);
  var fromRow = getRowContainer(current);
  var isHoriz = dir === 'left' || dir === 'right';
  var best = null;
  var bestScore = Infinity;
  var bestFallback = null;
  var bestFallbackScore = Infinity;

  for (var i = 0; i < candidates.length; i++) {
    var cand = candidates[i];
    if (cand === current) continue;
    var to = getRect(cand);
    var dx = to.cx - from.cx;
    var dy = to.cy - from.cy;

    var primary = 0;
    var ortho = 0;
    var inDir = false;

    if (dir === 'right') {
      primary = dx;
      ortho = Math.abs(dy);
      inDir = dx > 4;
    } else if (dir === 'left') {
      primary = -dx;
      ortho = Math.abs(dy);
      inDir = dx < -4;
    } else if (dir === 'down') {
      primary = dy;
      ortho = Math.abs(dx);
      inDir = dy > 4;
    } else if (dir === 'up') {
      primary = -dy;
      ortho = Math.abs(dx);
      inDir = dy < -4;
    }

    if (!inDir) continue;

    /* Same-row horizontal preference keeps D-pad smoothly inside carousels / button rows */
    var sameRow = fromRow && getRowContainer(cand) === fromRow;
    var overlapY = Math.min(from.bottom, to.bottom) - Math.max(from.top, to.top);
    var overlapX = Math.min(from.right, to.right) - Math.max(from.left, to.left);

    var score;
    if (isHoriz) {
      if (sameRow || overlapY > 6) {
        score = primary + ortho * 2.2 - (sameRow ? 180 : 0);
        if (score < bestScore) {
          bestScore = score;
          best = cand;
        }
      } else {
        var fb = primary * 1.4 + ortho * 3.5;
        if (fb < bestFallbackScore) {
          bestFallbackScore = fb;
          bestFallback = cand;
        }
      }
    } else {
      if (sameRow && primary < 60 && overlapX <= 0) {
        continue;
      }
      var alignBonus = overlapX > 0 ? -Math.min(overlapX, 120) * 0.8 : 0;
      score = primary * 1.15 + ortho * 0.85 + alignBonus;
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
      var fbV = primary * 1.2 + ortho * 1.4;
      if (fbV < bestFallbackScore) {
        bestFallbackScore = fbV;
        bestFallback = cand;
      }
    }
  }

  return best || bestFallback;
}

/* ---------- 9. Video Player Control Helpers ---------- */

function seekVideoBy(deltaSec) {
  var rp = getPlayerRoot();
  wakePlayerHud(rp);
  var video = getVideo();
  if (video && isFinite(video.duration) && video.duration > 0) {
    var nextTime = Math.max(0, Math.min(video.duration, (video.currentTime || 0) + deltaSec));
    video.currentTime = nextTime;
    showToast((deltaSec > 0 ? '+' : '') + deltaSec + 's', 1000);
    return true;
  }
  if (rp) {
    var sel = deltaSec > 0 ? 'button.rp__skip-fwd[aria-label*="Forward"], button.rp__skip-fwd' : 'button.rp__skip-back[aria-label*="Back"], button.rp__skip-back';
    var btn = rp.querySelector(sel);
    if (btn) {
      safeClick(btn);
      showToast((deltaSec > 0 ? '+' : '') + deltaSec + 's', 1000);
      return true;
    }
  }
  if (video) {
    try { video.currentTime = Math.max(0, (video.currentTime || 0) + deltaSec); } catch (e) {}
    showToast((deltaSec > 0 ? '+' : '') + deltaSec + 's', 1000);
    return true;
  }
  return false;
}

function togglePlayPause() {
  var rp = getPlayerRoot();
  wakePlayerHud(rp);
  var video = getVideo();
  if (video) {
    if (video.paused) {
      try {
        var p = video.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (e) {}
      showToast('Play', 1000);
    } else {
      try { video.pause(); } catch (e2) {}
      showToast('Paused', 1000);
    }
    return true;
  }
  if (rp) {
    var playBtn = rp.querySelector('button.rp__play');
    if (playBtn) {
      safeClick(playBtn);
      showToast('Play / Pause', 1000);
      return true;
    }
  }
  return false;
}

function handleRangeAdjust(inputEl, dir) {
  var min = inputEl.min !== '' ? Number(inputEl.min) : 0;
  var max = inputEl.max !== '' ? Number(inputEl.max) : 100;
  var step = inputEl.step && inputEl.step !== 'any' ? Number(inputEl.step) : (max - min) / 20;
  if (!isFinite(step) || step <= 0) step = 1;
  var val = Number(inputEl.value);
  if (!isFinite(val)) val = min;
  val = dir === 'right' ? Math.min(max, val + step) : Math.max(min, val - step);
  inputEl.value = String(Math.round(val * 100) / 100);
  try {
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    inputEl.dispatchEvent(new Event('change', { bubbles: true }));
  } catch (err) {
    /* ignore */
  }
  showToast(inputEl.value, 900);
}

/* ---------- 10. Back / Return Key Priority Chain ---------- */

function handleBackKey() {
  /* 1. Active editable input: blur and return to spatial focus */
  var active = document.activeElement;
  if (active && isEditable(active)) {
    try { active.blur(); } catch (e) {}
    state.imeActive = false;
    setFocus(active);
    return true;
  }

  /* 2. Settings submenu Back button */
  var subBack = document.querySelector('.fs-player-menu div.pm[role="dialog"] button.hdr-btn[aria-label="Back"], div.pm[role="dialog"] button.hdr-btn[aria-label="Back"]');
  if (subBack && isVisible(subBack)) {
    safeClick(subBack);
    scheduleReconcile(120);
    return true;
  }

  /* 3. Any open dialog / settings menu */
  var dialog = getActiveDialog();
  if (dialog) {
    var closeBtn = dialog.querySelector('button.hdr-btn[aria-label="Close"], button.x[aria-label="Close"], button[aria-label="Close"], button.x');
    if (closeBtn && isVisible(closeBtn)) {
      safeClick(closeBtn);
      scheduleReconcile(120);
      return true;
    }
    var expandedToggle = document.querySelector('button.rp__menu-toggle[aria-expanded="true"]');
    if (expandedToggle && isVisible(expandedToggle)) {
      safeClick(expandedToggle);
      scheduleReconcile(120);
      return true;
    }
  }

  /* 4. Open video player: exit fullscreen -> click .rp__back */
  var rp = getPlayerRoot();
  if (rp) {
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      try { document.exitFullscreen().catch(function () {}); } catch (e) {}
    }
    var playerBack = rp.querySelector('.rp__top > button.rp__back, button.rp__back[aria-label="Back"], button.rp__back');
    if (playerBack && isVisible(playerBack)) {
      clearPlayerControlFocus();
      safeClick(playerBack);
      scheduleReconcile(160);
      return true;
    }
    if (window.history && window.history.length > 1) {
      window.history.back();
      scheduleReconcile(160);
      return true;
    }
  }

  /* 5. Detail or sub-page */
  var path = window.location.pathname || '/';
  if (path !== '/' && path !== '') {
    var detailBack = document.querySelector('article.detail > button.back[aria-label="Back"], article.detail > button.back');
    if (detailBack && isVisible(detailBack)) {
      safeClick(detailBack);
    } else if (window.history && window.history.length > 1) {
      window.history.back();
    }
    scheduleReconcile(160);
    return true;
  }

  /* 6. Home root: double-tap Back within 3 seconds to exit */
  var now = Date.now();
  if (state.backExitArmedAt && now - state.backExitArmedAt < 3000) {
    state.backExitArmedAt = 0;
    try {
      if (window.tizen && window.tizen.application && typeof window.tizen.application.getCurrentApplication === 'function') {
        window.tizen.application.getCurrentApplication().exit();
      } else {
        showToast('Exiting FlyStream TV', 1500);
      }
    } catch (err) {
      showToast('Press Home to exit', 1500);
    }
  } else {
    state.backExitArmedAt = now;
    showToast('Press Back again to exit', 2800);
  }
  return true;
}

/* ---------- 11. Keyboard & Samsung Remote Handler ---------- */

function getKeyCode(e) {
  return e.keyCode || e.which || 0;
}

function getDirFromEvent(e, code) {
  if (code === 37 || e.key === 'ArrowLeft') return 'left';
  if (code === 38 || e.key === 'ArrowUp') return 'up';
  if (code === 39 || e.key === 'ArrowRight') return 'right';
  if (code === 40 || e.key === 'ArrowDown') return 'down';
  return null;
}

function handleKeyDown(e) {
  var code = getKeyCode(e);
  var key = e.key || '';

  /* Hardware Media keys always control video directly */
  if (code === 10252 || key === 'MediaPlayPause') {
    e.preventDefault();
    e.stopPropagation();
    togglePlayPause();
    return;
  }
  if (code === 415 || key === 'MediaPlay') {
    e.preventDefault();
    e.stopPropagation();
    var vp = getVideo();
    if (vp) {
      try { var pr = vp.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (err) {}
      showToast('Play', 1000);
    }
    return;
  }
  if (code === 19 || key === 'MediaPause') {
    e.preventDefault();
    e.stopPropagation();
    var vs = getVideo();
    if (vs) {
      try { vs.pause(); } catch (err2) {}
      showToast('Paused', 1000);
    }
    return;
  }
  if (code === 417 || key === 'MediaFastForward') {
    e.preventDefault();
    e.stopPropagation();
    seekVideoBy(10);
    return;
  }
  if (code === 412 || key === 'MediaRewind') {
    e.preventDefault();
    e.stopPropagation();
    seekVideoBy(-10);
    return;
  }
  if (code === 413 || key === 'MediaStop') {
    e.preventDefault();
    e.stopPropagation();
    var vstop = getVideo();
    if (vstop) { try { vstop.pause(); } catch (err3) {} }
    var rpStop = getPlayerRoot();
    if (rpStop) {
      var backStop = rpStop.querySelector('button.rp__back');
      if (backStop) safeClick(backStop);
    }
    return;
  }

  /* Samsung Return / Escape / Backspace outside editable inputs */
  var activeEl = document.activeElement;
  var editing = activeEl && isEditable(activeEl);
  if (code === 10009 || key === 'XF86Back' || key === 'GoBack' || key === 'Escape' || code === 27 || ((code === 8 || key === 'Backspace') && !editing)) {
    e.preventDefault();
    e.stopPropagation();
    handleBackKey();
    return;
  }

  /* If user is actively typing inside an input/textarea */
  if (editing) {
    if (key === 'ArrowDown' || code === 40) {
      e.preventDefault();
      e.stopPropagation();
      try { activeEl.blur(); } catch (err4) {}
      state.imeActive = false;
      var escScope = getActiveScope();
      var escList = getFocusables(escScope.el);
      var escRect = getRect(activeEl);
      var bestResult = null;
      var bestRowTop = Infinity;
      var bestLeft = Infinity;
      for (var ei = 0; ei < escList.length; ei++) {
        var ec = escList[ei];
        if (ec === activeEl) continue;
        var er = getRect(ec);
        if (er.top <= escRect.bottom - 2) continue;
        var overlapEsc = Math.min(escRect.right, er.right) - Math.max(escRect.left, er.left);
        if (overlapEsc > 0) {
          if (er.top < bestRowTop - 24 || (Math.abs(er.top - bestRowTop) <= 24 && er.left < bestLeft)) {
            bestRowTop = er.top;
            bestLeft = er.left;
            bestResult = ec;
          }
        }
      }
      var escNext = bestResult || findNext(activeEl, 'down', escList);
      if (escNext) setFocus(escNext);
      else if (escList.length) setFocus(escList[0]);
    }
    return;
  }

  var dir = getDirFromEvent(e, code);
  var isEnter = code === 13 || key === 'Enter';
  if (!dir && !isEnter) return;

  var scope = getActiveScope();

  /* Video player mode (no dialog/settings open) */
  if (scope.kind === 'player') {
    var rp = scope.el;
    if (!state.playerControlsFocused || !state.focused || !isVisible(state.focused)) {
      if (dir === 'left' || dir === 'right') {
        e.preventDefault();
        e.stopPropagation();
        seekVideoBy(dir === 'right' ? 10 : -10);
        return;
      }
      if (isEnter) {
        e.preventDefault();
        e.stopPropagation();
        togglePlayPause();
        return;
      }
      if (dir === 'down') {
        e.preventDefault();
        e.stopPropagation();
        wakePlayerHud(rp);
        var playBtn = rp.querySelector('button.rp__play, button.rp__menu-toggle[aria-label="Settings"]');
        var controls = findPlayerControls(rp);
        var target = (playBtn && isVisible(playBtn)) ? playBtn : (controls.length ? controls[0] : null);
        if (target) {
          setFocus(target, { noScroll: true });
        }
        return;
      }
      if (dir === 'up') {
        e.preventDefault();
        e.stopPropagation();
        wakePlayerHud(rp);
        var topTarget = rp.querySelector('.rp__top > button.rp__back, button.rp__back');
        if (topTarget && isVisible(topTarget)) {
          setFocus(topTarget, { noScroll: true });
        }
        return;
      }
    } else {
      /* Inside player controls bar or top bar */
      e.preventDefault();
      e.stopPropagation();
      wakePlayerHud(rp);
      if (isEnter) {
        safeClick(state.focused);
        scheduleReconcile(140);
        return;
      }
      if (dir === 'up' && state.focused.closest && state.focused.closest('.rp__top')) {
        clearPlayerControlFocus();
        return;
      }
      var playerCandidates = findPlayerControls(rp);
      var pNext = findNext(state.focused, dir, playerCandidates);
      if (pNext) {
        setFocus(pNext, { noScroll: true });
      } else if (dir === 'up') {
        clearPlayerControlFocus();
      }
      return;
    }
  }

  /* Dialog / Settings Menu or Standard Page Mode */
  e.preventDefault();
  e.stopPropagation();

  if (state.focused && state.focused.tagName && state.focused.tagName.toUpperCase() === 'INPUT' && state.focused.getAttribute('type') === 'range' && (dir === 'left' || dir === 'right')) {
    handleRangeAdjust(state.focused, dir);
    return;
  }

  if (isEnter) {
    if (!state.focused || !isVisible(state.focused)) {
      var defEl = pickDefaultElement(scope);
      if (defEl) setFocus(defEl);
      return;
    }
    if (isEditable(state.focused)) {
      state.imeActive = true;
      setFocus(state.focused, { nativeFocus: true });
      safeClick(state.focused);
      return;
    }
    if (state.focused.tagName && state.focused.tagName.toUpperCase() === 'LABEL' && state.focused.classList.contains('toggle')) {
      var cb = state.focused.querySelector('input[type="checkbox"]');
      if (cb) {
        safeClick(cb);
      } else {
        safeClick(state.focused);
      }
      scheduleReconcile(80);
      return;
    }
    safeClick(state.focused);
    scheduleReconcile(150);
    return;
  }

  var candidates = getFocusables(scope.el);
  if (!candidates.length) return;

  if (!state.focused || !isVisible(state.focused) || !scope.el.contains(state.focused)) {
    var initEl = pickDefaultElement(scope) || candidates[0];
    setFocus(initEl);
    return;
  }

  var nextEl = findNext(state.focused, dir, candidates);
  if (nextEl) {
    setFocus(nextEl);
  }
}

/* ---------- 12. SPA MutationObserver & History Reconciliation ---------- */

function reconcile() {
  if (!state.booted) return;
  sweepClickHijackOverlays();

  var scope = getActiveScope();
  var currentPath = window.location.pathname || '/';
  var scopeChanged = scope.kind !== state.lastScopeKind;
  var pathChanged = currentPath !== state.lastPath;
  var focusInvalid = state.focused && (!isVisible(state.focused) || !scope.el.contains(state.focused));

  if (scope.kind === 'player' && !getActiveDialog()) {
    if (scopeChanged || pathChanged) {
      clearPlayerControlFocus();
    } else if (focusInvalid) {
      clearPlayerControlFocus();
    }
  } else if (scopeChanged || pathChanged || focusInvalid || !state.focused) {
    var target = pickDefaultElement(scope);
    if (target) {
      setFocus(target, { noScroll: scope.kind === 'dialog' });
    }
  }

  state.lastPath = currentPath;
  state.lastScopeKind = scope.kind;
}

function scheduleReconcile(delay) {
  if (state.reconcileTimer) {
    clearTimeout(state.reconcileTimer);
  }
  state.reconcileTimer = setTimeout(reconcile, delay || 120);
}

function patchHistory() {
  if (state.historyPatched) return;
  state.historyPatched = true;
  try {
    var methods = ['pushState', 'replaceState'];
    for (var i = 0; i < methods.length; i++) {
      (function (name) {
        var orig = window.history[name];
        if (typeof orig === 'function') {
          window.history[name] = function () {
            var res = orig.apply(this, arguments);
            scheduleReconcile(140);
            return res;
          };
        }
      })(methods[i]);
    }
  } catch (err) {
    /* ignore */
  }
  window.addEventListener('popstate', function () {
    scheduleReconcile(140);
  });
}

/* ---------- 13. Boot & Debug Hook ---------- */

function boot() {
  if (state.booted) return;
  state.booted = true;
  state.lastPath = window.location.pathname || '/';

  registerTizenKeys();
  injectCss();
  installPopupShield();
  patchHistory();

  window.addEventListener('keydown', handleKeyDown, true);

  var target = document.getElementById('fs-app') || document.body;
  if (window.MutationObserver && target) {
    state.observer = new MutationObserver(function () {
      scheduleReconcile(120);
    });
    state.observer.observe(target, { childList: true, subtree: true });
    if (target !== document.body && document.body) {
      state.observer.observe(document.body, { childList: true, subtree: false });
    }
  }

  state.sweepTimer = setInterval(sweepClickHijackOverlays, 2500);
  reconcile();
}

function waitForApp() {
  if (isBotChallenge()) {
    setTimeout(waitForApp, 350);
    return;
  }
  boot();
}

/* Small read-only hook for automated audits */
window.__FLYSTREAM_TV__ = {
  isChallenge: isBotChallenge,
  getFocused: function () { return state.focused; },
  getState: function () {
    return {
      booted: state.booted,
      scope: state.lastScopeKind,
      path: window.location.pathname || '/',
      playerControlsFocused: state.playerControlsFocused,
      imeActive: state.imeActive,
      blockedPopups: state.blockedPopups,
      removedOverlays: state.removedOverlays,
      focusedTag: state.focused ? state.focused.tagName : null,
      focusedClass: state.focused ? state.focused.className : null,
      focusedText: state.focused ? String(state.focused.getAttribute('aria-label') || state.focused.textContent || '').trim().slice(0, 60) : null
    };
  },
  reconcile: reconcile
};

waitForApp();
})();
