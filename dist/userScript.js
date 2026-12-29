/* FlyStream TV (tizenbrew-flystream) v2.0.0
 * Target: https://flystream.net | TizenBrew packageType: mods
 * Compatibility: ES2019 / Samsung Tizen 6.5 (Chromium 85+)
 * Built: 2026-12-29T08:04:08.764Z
 */
(function () {
'use strict';
/* FlyStream TV v2.0.0 - Native 60fps 10-Foot 4K Cinema UI for Samsung Tizen 6.5 (Chromium 85)
 * Strict ES5 (Acorn ecmaVersion: 5 verified). Chrome-85-safe CSS only.
 * Runs same-origin on https://flystream.net with Anubis & Turnstile respect.
 */

if (window.__FLYSTREAM_TV_LOADED__) {
  return;
}
window.__FLYSTREAM_TV_LOADED__ = true;

/* ============================================================================
 * MODULE A: CHROMIUM 85 ES2021-ES2024 POLYFILLS (unconditional, no DOM touch)
 * ========================================================================== */
(function installPolyfills() {
  if (typeof Object.hasOwn !== 'function') {
    Object.defineProperty(Object, 'hasOwn', {
      configurable: true,
      writable: true,
      value: function (obj, prop) {
        if (obj === null || obj === undefined) {
          throw new TypeError('Cannot convert undefined or null to object');
        }
        return Object.prototype.hasOwnProperty.call(Object(obj), prop);
      }
    });
  }

  function atFn(n) {
    var len = this.length >>> 0;
    var num = Number(n);
    var k = Math.trunc ? Math.trunc(num) : (num < 0 ? Math.ceil(num) : Math.floor(num));
    if (isNaN(k)) k = 0;
    if (k < 0) k = len + k;
    if (k < 0 || k >= len) return undefined;
    return this[k];
  }

  if (typeof Array.prototype.at !== 'function') {
    Object.defineProperty(Array.prototype, 'at', { configurable: true, writable: true, value: atFn });
  }
  if (typeof String.prototype.at !== 'function') {
    Object.defineProperty(String.prototype, 'at', {
      configurable: true,
      writable: true,
      value: function (n) {
        var str = String(this);
        var len = str.length;
        var num = Number(n);
        var k = Math.trunc ? Math.trunc(num) : (num < 0 ? Math.ceil(num) : Math.floor(num));
        if (isNaN(k)) k = 0;
        if (k < 0) k = len + k;
        if (k < 0 || k >= len) return undefined;
        return str.charAt(k);
      }
    });
  }

  var tas = [
    'Int8Array', 'Uint8Array', 'Uint8ClampedArray',
    'Int16Array', 'Uint16Array', 'Int32Array', 'Uint32Array',
    'Float32Array', 'Float64Array'
  ];
  for (var ti = 0; ti < tas.length; ti++) {
    var TA = window[tas[ti]];
    if (TA && TA.prototype && typeof TA.prototype.at !== 'function') {
      try {
        Object.defineProperty(TA.prototype, 'at', { configurable: true, writable: true, value: atFn });
      } catch (eTa) {}
    }
  }

  if (typeof String.prototype.replaceAll !== 'function') {
    Object.defineProperty(String.prototype, 'replaceAll', {
      configurable: true,
      writable: true,
      value: function (search, replacement) {
        if (search instanceof RegExp) {
          if (!search.global) {
            throw new TypeError('replaceAll called with non-global RegExp');
          }
          return String(this).replace(search, replacement);
        }
        var str = String(this);
        var needle = String(search);
        if (typeof replacement === 'function') {
          var esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return str.replace(new RegExp(esc, 'g'), replacement);
        }
        return str.split(needle).join(String(replacement));
      }
    });
  }

  if (typeof Array.prototype.findLast !== 'function') {
    Object.defineProperty(Array.prototype, 'findLast', {
      configurable: true,
      writable: true,
      value: function (pred, thisArg) {
        if (typeof pred !== 'function') throw new TypeError('predicate must be a function');
        for (var i = (this.length >>> 0) - 1; i >= 0; i--) {
          if (pred.call(thisArg, this[i], i, this)) return this[i];
        }
        return undefined;
      }
    });
  }
  if (typeof Array.prototype.findLastIndex !== 'function') {
    Object.defineProperty(Array.prototype, 'findLastIndex', {
      configurable: true,
      writable: true,
      value: function (pred, thisArg) {
        if (typeof pred !== 'function') throw new TypeError('predicate must be a function');
        for (var i = (this.length >>> 0) - 1; i >= 0; i--) {
          if (pred.call(thisArg, this[i], i, this)) return i;
        }
        return -1;
      }
    });
  }
  if (typeof Array.prototype.toReversed !== 'function') {
    Object.defineProperty(Array.prototype, 'toReversed', {
      configurable: true,
      writable: true,
      value: function () { return Array.prototype.slice.call(this).reverse(); }
    });
  }
  if (typeof Array.prototype.toSorted !== 'function') {
    Object.defineProperty(Array.prototype, 'toSorted', {
      configurable: true,
      writable: true,
      value: function (cmp) {
        var copy = Array.prototype.slice.call(this);
        return cmp ? copy.sort(cmp) : copy.sort();
      }
    });
  }

  if (typeof window.AggregateError !== 'function') {
    var AggErr = function (errors, message) {
      var err = new Error(message || 'All promises were rejected');
      err.name = 'AggregateError';
      err.errors = Array.prototype.slice.call(errors || []);
      return err;
    };
    AggErr.prototype = Object.create(Error.prototype);
    AggErr.prototype.constructor = AggErr;
    window.AggregateError = AggErr;
  }

  if (typeof Promise !== 'undefined' && typeof Promise.any !== 'function') {
    Promise.any = function (iterable) {
      var items = Array.prototype.slice.call(iterable || []);
      return new Promise(function (resolve, reject) {
        if (!items.length) {
          reject(new window.AggregateError([], 'All promises were rejected'));
          return;
        }
        var errs = new Array(items.length);
        var rem = items.length;
        var done = false;
        function runItem(idx, val) {
          Promise.resolve(val).then(function (v) {
            if (!done) { done = true; resolve(v); }
          }, function (e) {
            errs[idx] = e;
            rem -= 1;
            if (rem === 0 && !done) {
              reject(new window.AggregateError(errs, 'All promises were rejected'));
            }
          });
        }
        for (var i = 0; i < items.length; i++) runItem(i, items[i]);
      });
    };
  }

  if (typeof window.structuredClone !== 'function') {
    window.structuredClone = function (value) {
      var sk = [];
      var sv = [];
      function clone(val) {
        if (val === null || typeof val !== 'object') return val;
        var idx = sk.indexOf(val);
        if (idx !== -1) return sv[idx];
        if (val instanceof Date) return new Date(val.getTime());
        if (val instanceof RegExp) return new RegExp(val.source, val.flags);
        if (typeof ArrayBuffer !== 'undefined' && val instanceof ArrayBuffer) return val.slice(0);
        if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(val)) {
          if (typeof DataView !== 'undefined' && val instanceof DataView) {
            return new DataView(val.buffer.slice(val.byteOffset, val.byteOffset + val.byteLength));
          }
          var C = val.constructor;
          return new C(val.buffer.slice(val.byteOffset, val.byteOffset + val.byteLength));
        }
        if (typeof Map !== 'undefined' && val instanceof Map) {
          var m = new Map();
          sk.push(val); sv.push(m);
          val.forEach(function (v, k) { m.set(clone(k), clone(v)); });
          return m;
        }
        if (typeof Set !== 'undefined' && val instanceof Set) {
          var s = new Set();
          sk.push(val); sv.push(s);
          val.forEach(function (v) { s.add(clone(v)); });
          return s;
        }
        if (Array.isArray(val)) {
          var arr = [];
          sk.push(val); sv.push(arr);
          for (var i = 0; i < val.length; i++) arr[i] = clone(val[i]);
          return arr;
        }
        var o = {};
        sk.push(val); sv.push(o);
        var ks = Object.keys(val);
        for (var j = 0; j < ks.length; j++) o[ks[j]] = clone(val[ks[j]]);
        return o;
      }
      return clone(value);
    };
  }

  if (typeof window.crypto !== 'undefined' && typeof window.crypto.randomUUID !== 'function' && typeof window.crypto.getRandomValues === 'function') {
    try {
      window.crypto.randomUUID = function () {
        var b = new Uint8Array(16);
        window.crypto.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        var h = [];
        for (var i = 0; i < 16; i++) {
          var x = b[i].toString(16);
          h.push(x.length === 1 ? '0' + x : x);
        }
        return h[0] + h[1] + h[2] + h[3] + '-' + h[4] + h[5] + '-' + h[6] + h[7] + '-' + h[8] + h[9] + '-' + h[10] + h[11] + h[12] + h[13] + h[14] + h[15];
      };
    } catch (eU) {}
  }

  if (typeof window.AbortSignal !== 'undefined' && typeof window.AbortSignal.timeout !== 'function' && typeof window.AbortController === 'function') {
    try {
      window.AbortSignal.timeout = function (ms) {
        var c = new window.AbortController();
        setTimeout(function () { try { c.abort(); } catch (eA) {} }, ms);
        return c.signal;
      };
    } catch (eAs) {}
  }
})();

/* ============================================================================
 * CONSTANTS & STATE
 * ========================================================================== */
var ORIGIN = 'https://flystream.net';
var ROOT_ID = 'fs-tv-root';
var STYLE_ID = 'fs-tv-styles';
var TOAST_ID = 'fs-tv-toast';
var FOCUS_CLASS = 'fs-tv-focus';
var STORE_CONTINUE = 'fs_tv_continue_v2';
var STORE_WATCHLIST = 'fs_tv_watchlist_v2';
var STORE_VIEWER = 'fs_tv_viewer_id';
var ALLOWED_HOSTS = { 'flystream.net': true, 'www.flystream.net': true };
var TIZEN_KEYS = ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaFastForward', 'MediaRewind', 'MediaStop', 'ColorF0Red'];

var app = {
  booted: false,
  view: 'home',         /* home | movies | tv | search | watchlist | detail | player */
  viewStack: [],
  focused: null,
  backExitArmedAt: 0,
  toastTimer: null,
  searchTimer: null,
  searchQuery: '',
  searchResults: [],
  homeShelves: [],
  movieShelves: [],
  tvShelves: [],
  heroItem: null,
  detail: null,
  detailSeasonNum: 1,
  detailEpisodes: [],
  errors: [],
  blockedPopups: 0,
  removedOverlays: 0,
  turnstileRequired: false,
  voiceRec: null,
  cache: {},
  player: {
    active: false,
    item: null,
    season: null,
    episode: null,
    episodes: [],
    streams: [],
    streamIndex: 0,
    subtitles: [],
    activeSubId: 'off',
    audioTracks: [],
    activeAudioIndex: 0,
    qualityChoice: 'auto',  /* auto | 2160 | 1080 | 720 */
    activeQualityLabel: 'Auto',
    osdVisible: false,
    osdTimer: null,
    drawerOpen: false,
    saveTimer: null,
    nextTimer: null,
    hls: null,
    video: null,
    lastSeekAt: 0,
    seekBurst: 0,
    pendingSeek: 0
  }
};

/* ============================================================================
 * MODULE B: ANUBIS CHECK, PERSISTENCE & HELPERS
 * ========================================================================== */
function isBotChallenge() {
  try {
    var title = String(document.title || '');
    if (/making sure|just a moment/i.test(title)) return true;
    if (document.querySelector('#anubis_challenge, #anubis_version, [data-anubis], script[src*="anubis"], script[src*="main.mjs"]')) return true;
    if (document.body && document.body.textContent && document.body.textContent.indexOf("Making sure you're not a bot!") !== -1) return true;
    var host = document.getElementById('fs-app');
    if (!host || host.children.length === 0) return true;
    return false;
  } catch (e) {
    return true;
  }
}

function getEl(id) { return document.getElementById(id); }

function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function readJsonStore(key, fallback) {
  try {
    var raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    var parsed = JSON.parse(raw);
    return parsed || fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJsonStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function getViewerId() {
  var id = '';
  try { id = window.localStorage.getItem(STORE_VIEWER) || ''; } catch (e) {}
  if (!id) {
    id = (window.crypto && typeof window.crypto.randomUUID === 'function')
      ? window.crypto.randomUUID()
      : 'tv-' + String(Date.now()) + '-' + String(Math.floor(Math.random() * 100000));
    try { window.localStorage.setItem(STORE_VIEWER, id); } catch (e2) {}
  }
  return id;
}

function getWatchlist() { return readJsonStore(STORE_WATCHLIST, []); }
function isInWatchlist(item) {
  if (!item) return false;
  var list = getWatchlist();
  var k = item.mediaType + ':' + item.id;
  for (var i = 0; i < list.length; i++) {
    if (list[i].mediaType + ':' + list[i].id === k) return true;
  }
  return false;
}
function toggleWatchlist(item) {
  if (!item) return false;
  var list = getWatchlist();
  var k = item.mediaType + ':' + item.id;
  var idx = -1;
  for (var i = 0; i < list.length; i++) {
    if (list[i].mediaType + ':' + list[i].id === k) { idx = i; break; }
  }
  var added;
  if (idx >= 0) {
    list.splice(idx, 1);
    added = false;
    showToast('Removed from My List', 1400);
  } else {
    list.unshift({
      mediaType: item.mediaType,
      id: item.id,
      name: item.name,
      posterPath: item.posterPath || null,
      backdropPath: item.backdropPath || null,
      year: item.year || '',
      vote: item.vote || null,
      overview: item.overview || ''
    });
    if (list.length > 100) list.length = 100;
    added = true;
    showToast('Added to My List', 1400);
  }
  writeJsonStore(STORE_WATCHLIST, list);
  return added;
}

function getContinueList() { return readJsonStore(STORE_CONTINUE, []); }
function getContinueEntry(mediaType, id, season, episode) {
  var list = getContinueList();
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    if (c.mediaType === mediaType && String(c.id) === String(id)) {
      if (mediaType === 'tv' && season !== undefined && season !== null) {
        if (Number(c.season) === Number(season) && Number(c.episode) === Number(episode)) return c;
      } else {
        return c;
      }
    }
  }
  return null;
}

function saveContinueProgress(item, season, episode, position, duration) {
  if (!item || !isFinite(position) || position < 2) return;
  var dur = (isFinite(duration) && duration > 0) ? duration : 0;
  var list = getContinueList();
  var k = item.mediaType + ':' + item.id;
  for (var i = list.length - 1; i >= 0; i--) {
    if (list[i].mediaType + ':' + list[i].id === k) {
      list.splice(i, 1);
    }
  }
  list.unshift({
    mediaType: item.mediaType,
    id: item.id,
    name: item.name,
    posterPath: item.posterPath || null,
    backdropPath: item.backdropPath || null,
    year: item.year || '',
    vote: item.vote || null,
    season: item.mediaType === 'tv' ? (season || 1) : null,
    episode: item.mediaType === 'tv' ? (episode || 1) : null,
    position: Math.floor(position),
    duration: Math.floor(dur),
    updatedAt: Date.now()
  });
  if (list.length > 40) list.length = 40;
  writeJsonStore(STORE_CONTINUE, list);
}

function imgUrl(path, size) {
  if (!path) return '';
  var s = String(path);
  if (s.indexOf('http://') === 0 || s.indexOf('https://') === 0 || s.indexOf('data:') === 0) return s;
  return '/api/tmdb-image/' + (size || 'w342') + s;
}

function formatTime(sec) {
  var s = Math.max(0, Math.floor(Number(sec) || 0));
  var h = Math.floor(s / 3600);
  var m = Math.floor((s % 3600) / 60);
  var r = s % 60;
  var mm = m < 10 ? '0' + m : String(m);
  var rr = r < 10 ? '0' + r : String(r);
  return h > 0 ? (h + ':' + mm + ':' + rr) : (m + ':' + rr);
}

function qs(obj) {
  var parts = [];
  var keys = Object.keys(obj || {});
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var v = obj[k];
    if (v !== undefined && v !== null && v !== '') {
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
    }
  }
  return parts.length ? '?' + parts.join('&') : '';
}

function showToast(text, ms) {
  try {
    var toast = getEl(TOAST_ID);
    if (!toast) {
      toast = el('div', 'fs-tv-toast');
      toast.id = TOAST_ID;
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-visible');
    if (app.toastTimer) clearTimeout(app.toastTimer);
    app.toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, ms || 1800);
  } catch (e) {}
}

function apiFetchJson(path, params) {
  var url = path + qs(params);
  return window.fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: { 'Accept': 'application/json' }
  }).then(function (res) {
    if (!res.ok) {
      var err = new Error('HTTP ' + res.status);
      err.status = res.status;
      throw err;
    }
    return res.json();
  });
}

function titleFrom(raw, fallbackType) {
  if (!raw) return null;
  var mt = raw.media_type || fallbackType;
  if (mt !== 'movie' && mt !== 'tv') return null;
  var name = raw.title || raw.name;
  if (!raw.id || !name) return null;
  var dt = raw.release_date || raw.first_air_date || '';
  return {
    mediaType: mt,
    id: raw.id,
    name: name,
    posterPath: raw.poster_path || null,
    backdropPath: raw.backdrop_path || null,
    overview: raw.overview || '',
    year: dt.length >= 4 ? dt.slice(0, 4) : '',
    vote: (raw.vote_average && raw.vote_average > 0) ? Number(raw.vote_average).toFixed(1) : null
  };
}

function mapTitles(data, fallbackType) {
  var out = [];
  var arr = (data && Array.isArray(data.results)) ? data.results : [];
  for (var i = 0; i < arr.length; i++) {
    var t = titleFrom(arr[i], fallbackType);
    if (t && (t.posterPath || t.backdropPath)) out.push(t);
  }
  return out;
}

function extractFallbackDomTitles() {
  var items = [];
  var seen = {};
  var links = document.querySelectorAll('#fs-app a.poster[href]');
  for (var i = 0; i < links.length; i++) {
    var a = links[i];
    var href = a.getAttribute('href') || '';
    var m = /^\/(movie|tv)\/(\d+)/.exec(href);
    if (!m) continue;
    var k = m[1] + ':' + m[2];
    if (seen[k]) continue;
    seen[k] = true;
    var img = a.querySelector('img');
    var titleEl = a.querySelector('.title');
    items.push({
      mediaType: m[1],
      id: Number(m[2]),
      name: titleEl ? String(titleEl.textContent || '').trim() : ('Title ' + m[2]),
      posterPath: img ? img.getAttribute('src') : null,
      backdropPath: img ? img.getAttribute('src') : null,
      year: '',
      vote: null,
      overview: ''
    });
  }
  return items;
}

function checkTurnstileStatus() {
  return apiFetchJson('/api/status', null).then(function (st) {
    if (st && st.turnstileSiteKey && st.turnstileVerified === false) {
      app.turnstileRequired = true;
    } else {
      app.turnstileRequired = false;
    }
    updateVerifyBanner();
    return st;
  }).catch(function () { return null; });
}

function updateVerifyBanner() {
  var banner = getEl('fs-tv-verify-banner');
  var hasCf = !!document.querySelector('iframe[src*="challenges.cloudflare.com"]');
  if (app.turnstileRequired || hasCf) {
    if (!banner && getEl(ROOT_ID)) {
      banner = el('div', 'fs-tv-verify-banner');
      banner.id = 'fs-tv-verify-banner';
      banner.appendChild(el('span', '', 'Session check required to load streams. Complete verification if shown below.'));
      var btn = el('button', 'fs-tv-btn fs-tv-btn-secondary', 'Retry Check');
      btn.setAttribute('data-nav', '1');
      btn.addEventListener('click', function () {
        checkTurnstileStatus().then(function () { loadHomeData(); });
      });
      banner.appendChild(btn);
      var mainArea = getEl('fs-tv-main');
      if (mainArea) mainArea.insertBefore(banner, mainArea.firstChild);
    }
  } else if (banner && banner.parentNode) {
    banner.parentNode.removeChild(banner);
  }
}

/* ============================================================================
 * MODULE C: HARDWARE KEY REGISTRATION, POPUP SHIELD & CHROME-85-SAFE CSS
 * ========================================================================== */
function registerTizenKeys() {
  try {
    if (window.tizen && window.tizen.tvinputdevice) {
      var dev = window.tizen.tvinputdevice;
      if (typeof dev.registerKeyBatch === 'function') {
        dev.registerKeyBatch(TIZEN_KEYS, function () {}, function () {});
      } else if (typeof dev.registerKey === 'function') {
        for (var i = 0; i < TIZEN_KEYS.length; i++) {
          try { dev.registerKey(TIZEN_KEYS[i]); } catch (e) {}
        }
      }
    }
  } catch (e2) {}
}

function isAllowedPopup(url) {
  if (!url) return false;
  var s = String(url).trim();
  if (!s || s === 'about:blank' || s.toLowerCase().indexOf('javascript:') === 0) return false;
  try {
    var p = new URL(s, window.location.href);
    return (p.protocol === 'https:' || p.protocol === 'http:') && !!ALLOWED_HOSTS[p.hostname.toLowerCase()];
  } catch (e) {
    return false;
  }
}

function installPopupShield() {
  try {
    var orig = window.open;
    if (orig && !orig.__fsShielded) {
      var wrapped = function (url) {
        if (!isAllowedPopup(url)) {
          app.blockedPopups += 1;
          return null;
        }
        return orig.apply(window, arguments);
      };
      wrapped.__fsShielded = true;
      window.open = wrapped;
    }
  } catch (e) {}
}

function sweepClickjackOverlays() {
  try {
    if (!document.body) return;
    var vw = window.innerWidth || 1920;
    var vh = window.innerHeight || 1080;
    var kids = document.body.children;
    for (var i = kids.length - 1; i >= 0; i--) {
      var node = kids[i];
      if (!node || node.nodeType !== 1) continue;
      if (node.id === 'fs-app' || node.id === ROOT_ID || node.id === TOAST_ID) continue;
      var tag = node.tagName.toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'VIDEO' || tag === 'IFRAME') continue;
      if (node.querySelector && node.querySelector('iframe[src*="challenges.cloudflare.com"], iframe[src*="ddos-guard"]')) continue;
      var st = window.getComputedStyle(node);
      if (st.position !== 'fixed' && st.position !== 'absolute') continue;
      var r = node.getBoundingClientRect();
      if (r.width >= vw * 0.85 && r.height >= vh * 0.85) {
        var bg = st.backgroundColor || '';
        var trans = bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)';
        if ((Number(st.opacity) <= 0.05 || (trans && !String(node.textContent || '').trim())) && (Number(st.zIndex) || 0) >= 10) {
          node.parentNode.removeChild(node);
          app.removedOverlays += 1;
        }
      }
    }
  } catch (e) {}
}

function injectStyles() {
  if (getEl(STYLE_ID)) return;
  /* Pure Chrome 85 CSS: NO @layer, oklch, lab, lch, color-mix, inset, :has, :is, :where, dvh, svh, backdrop-filter, aspect-ratio */
  var css = [
    'html, body { background: #080a0f !important; color: #f4f7fb !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; width: 100% !important; height: 100% !important; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif !important; }',
    '#fs-app, aside.welcome, div.banner.info, #fs-lang-fab { position: fixed !important; left: -99999px !important; top: 0 !important; width: 1px !important; height: 1px !important; overflow: hidden !important; visibility: hidden !important; pointer-events: none !important; }',
    'html.season-fx::before, html.season-fx::after { display: none !important; animation: none !important; }',
    '#' + ROOT_ID + ' { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 2147483000; background: #080a0f; color: #f4f7fb; display: flex; flex-direction: column; overflow: hidden; }',
    '.fs-tv-nav { height: 84px; flex: 0 0 84px; display: flex; flex-direction: row; align-items: center; justify-content: space-between; padding: 0 64px; background: linear-gradient(180deg, rgba(8,10,15,0.98) 0%, rgba(8,10,15,0.82) 100%); border-bottom: 1px solid rgba(255,255,255,0.08); z-index: 10; }',
    '.fs-tv-brand { display: flex; flex-direction: row; align-items: center; font-size: 30px; font-weight: 800; letter-spacing: 0.14em; color: #38f2ff; }',
    '.fs-tv-brand-dot { width: 12px; height: 12px; border-radius: 6px; background: #38f2ff; margin-right: 14px; }',
    '.fs-tv-nav-links { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-nav-btn { background: transparent; color: #b7c4d6; border: 2px solid transparent; border-radius: 999px; padding: 10px 26px; margin-left: 12px; font-size: 22px; font-weight: 600; cursor: pointer; transform: translate3d(0,0,0); transition: transform 140ms ease, background 140ms ease, color 140ms ease; }',
    '.fs-tv-nav-btn.is-active { color: #ffffff; background: rgba(56,242,255,0.16); border-color: rgba(56,242,255,0.45); }',
    '.fs-tv-main { flex: 1 1 auto; overflow-y: auto; overflow-x: hidden; position: relative; padding-bottom: 64px; }',
    '.fs-tv-main::-webkit-scrollbar { display: none; }',
    '.fs-tv-hero { position: relative; width: 100%; height: 500px; overflow: hidden; background: #101622; }',
    '.fs-tv-hero-img { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.85; }',
    '.fs-tv-hero-vignette { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: linear-gradient(90deg, #080a0f 0%, rgba(8,10,15,0.88) 40%, rgba(8,10,15,0.20) 100%), linear-gradient(0deg, #080a0f 0%, rgba(8,10,15,0.35) 38%, rgba(8,10,15,0.0) 100%); }',
    '.fs-tv-hero-content { position: relative; z-index: 2; padding: 92px 64px 0 64px; max-width: 820px; }',
    '.fs-tv-hero-kicker { font-size: 17px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #38f2ff; margin-bottom: 12px; }',
    '.fs-tv-hero-title { font-size: 56px; font-weight: 800; line-height: 1.08; color: #ffffff; margin: 0 0 14px 0; }',
    '.fs-tv-hero-meta { font-size: 20px; color: #b7c4d6; margin-bottom: 16px; }',
    '.fs-tv-hero-meta span { margin-right: 18px; }',
    '.fs-tv-rating { color: #ffd166; font-weight: 700; }',
    '.fs-tv-hero-desc { font-size: 21px; line-height: 1.45; color: #d6e0ec; margin: 0 0 28px 0; max-height: 92px; overflow: hidden; }',
    '.fs-tv-actions { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-btn { border: 2px solid transparent; border-radius: 12px; padding: 14px 30px; margin-right: 16px; font-size: 22px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transform: translate3d(0,0,0); transition: transform 140ms ease, background 140ms ease; }',
    '.fs-tv-btn-primary { background: #38f2ff; color: #050a10; }',
    '.fs-tv-btn-secondary { background: rgba(24,34,48,0.92); color: #f4f7fb; border-color: rgba(255,255,255,0.22); }',
    '.fs-tv-shelf { padding: 26px 0 8px 0; }',
    '.fs-tv-shelf-title { font-size: 26px; font-weight: 700; color: #eef4fa; margin: 0 0 14px 64px; }',
    '.fs-tv-row { display: flex; flex-direction: row; overflow-x: auto; padding: 12px 64px 20px 64px; }',
    '.fs-tv-row::-webkit-scrollbar { display: none; }',
    '.fs-tv-card { flex: 0 0 212px; width: 212px; margin-right: 22px; background: #131a26; border: 2px solid rgba(255,255,255,0.06); border-radius: 12px; overflow: hidden; cursor: pointer; transform: translate3d(0,0,0); transition: transform 150ms ease, border-color 150ms ease; text-align: left; padding: 0; color: #f4f7fb; }',
    '.fs-tv-card-art { position: relative; width: 208px; height: 300px; background: #1a2433; overflow: hidden; }',
    '.fs-tv-card-art img { width: 100%; height: 100%; object-fit: cover; display: block; }',
    '.fs-tv-card-fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; padding: 16px; text-align: center; font-size: 20px; font-weight: 700; color: #7e94ad; background: linear-gradient(135deg, #162030 0%, #0d131d 100%); box-sizing: border-box; }',
    '.fs-tv-badge { position: absolute; top: 10px; left: 10px; background: rgba(8,12,20,0.9); color: #38f2ff; border: 1px solid rgba(56,242,255,0.5); border-radius: 6px; padding: 3px 8px; font-size: 14px; font-weight: 700; }',
    '.fs-tv-progress-track { position: absolute; left: 0; right: 0; bottom: 0; height: 6px; background: rgba(255,255,255,0.22); }',
    '.fs-tv-progress-fill { height: 6px; background: #38f2ff; }',
    '.fs-tv-card-body { padding: 10px 12px 12px 12px; }',
    '.fs-tv-card-title { font-size: 18px; font-weight: 700; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 4px; }',
    '.fs-tv-card-meta { font-size: 15px; color: #96a8be; }',
    '.fs-tv-grid { display: flex; flex-direction: row; flex-wrap: wrap; padding: 12px 64px 40px 64px; }',
    '.fs-tv-grid .fs-tv-card { margin-bottom: 26px; }',
    '.fs-tv-search-bar { padding: 36px 64px 18px 64px; display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-search-input { flex: 1 1 auto; max-width: 900px; height: 68px; border-radius: 14px; border: 2px solid rgba(56,242,255,0.35); background: #121925; color: #ffffff; font-size: 26px; padding: 0 24px; margin-right: 18px; outline: none; box-sizing: border-box; }',
    '.fs-tv-detail-seasons { display: flex; flex-direction: row; flex-wrap: wrap; padding: 8px 64px 16px 64px; }',
    '.fs-tv-season-tab { background: #141c28; color: #b7c4d6; border: 2px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 10px 22px; margin-right: 12px; margin-bottom: 10px; font-size: 19px; font-weight: 700; cursor: pointer; }',
    '.fs-tv-season-tab.is-active { background: #38f2ff; color: #050a10; border-color: #38f2ff; }',
    '.fs-tv-ep-card { flex: 0 0 340px; width: 340px; margin-right: 22px; background: #131a26; border: 2px solid rgba(255,255,255,0.08); border-radius: 12px; overflow: hidden; cursor: pointer; text-align: left; padding: 0; color: #f4f7fb; }',
    '.fs-tv-ep-art { position: relative; width: 336px; height: 189px; background: #1a2433; overflow: hidden; }',
    '.fs-tv-ep-art img { width: 100%; height: 100%; object-fit: cover; display: block; }',
    '.fs-tv-ep-body { padding: 12px 14px 14px 14px; }',
    '.fs-tv-ep-title { font-size: 19px; font-weight: 700; color: #fff; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.fs-tv-ep-desc { font-size: 15px; color: #96a8be; line-height: 1.35; max-height: 42px; overflow: hidden; }',
    '.fs-tv-empty { padding: 60px 64px; font-size: 24px; color: #96a8be; }',
    '.fs-tv-verify-banner { margin: 20px 64px 0 64px; padding: 18px 26px; background: #261b08; border: 2px solid #ffc145; border-radius: 12px; color: #ffe7a8; font-size: 20px; display: flex; flex-direction: row; align-items: center; justify-content: space-between; }',
    /* Player */
    '.fs-tv-player { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 2147483500; background: #000000; display: flex; align-items: center; justify-content: center; }',
    '.fs-tv-player video { width: 100%; height: 100%; object-fit: contain; background: #000000; }',
    '.fs-tv-captions { position: fixed; left: 10%; right: 10%; bottom: 130px; text-align: center; font-size: 34px; font-weight: 700; color: #ffffff; text-shadow: 0 2px 6px rgba(0,0,0,0.95); pointer-events: none; z-index: 2147483520; }',
    '.fs-tv-captions span { background: rgba(0,0,0,0.72); padding: 6px 18px; border-radius: 8px; }',
    '.fs-tv-osd-top { position: fixed; top: 0; left: 0; right: 0; padding: 34px 64px; background: linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0) 100%); display: flex; flex-direction: row; justify-content: space-between; align-items: center; z-index: 2147483530; transition: opacity 180ms ease; }',
    '.fs-tv-osd-title { font-size: 34px; font-weight: 800; color: #fff; }',
    '.fs-tv-osd-sub { font-size: 20px; color: #b7c4d6; margin-top: 4px; }',
    '.fs-tv-osd-badges { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-pill { background: rgba(16,24,36,0.92); color: #38f2ff; border: 2px solid rgba(56,242,255,0.65); border-radius: 999px; padding: 6px 18px; font-size: 18px; font-weight: 800; margin-left: 12px; }',
    '.fs-tv-osd-bottom { position: fixed; bottom: 0; left: 0; right: 0; padding: 28px 64px 40px 64px; background: linear-gradient(0deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 100%); z-index: 2147483530; transition: opacity 180ms ease; }',
    '.fs-tv-seekbar { width: 100%; height: 10px; border-radius: 5px; background: rgba(255,255,255,0.24); margin-bottom: 14px; overflow: hidden; }',
    '.fs-tv-seekfill { height: 10px; background: #38f2ff; border-radius: 5px; width: 0%; }',
    '.fs-tv-osd-row { display: flex; flex-direction: row; justify-content: space-between; align-items: center; }',
    '.fs-tv-osd-controls { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-osd-btn { background: rgba(22,30,44,0.92); color: #f4f7fb; border: 2px solid rgba(255,255,255,0.2); border-radius: 10px; padding: 12px 24px; margin-right: 14px; font-size: 20px; font-weight: 700; cursor: pointer; }',
    '.fs-tv-time { font-size: 22px; font-weight: 600; color: #dbe6f2; }',
    '.fs-tv-osd-hidden { opacity: 0 !important; pointer-events: none !important; }',
    '.fs-tv-drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 520px; background: #0e141f; border-left: 2px solid rgba(56,242,255,0.35); z-index: 2147483560; padding: 36px 32px; overflow-y: auto; box-sizing: border-box; }',
    '.fs-tv-drawer h2 { font-size: 30px; margin: 0 0 22px 0; color: #fff; }',
    '.fs-tv-drawer-sec { font-size: 16px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #38f2ff; margin: 18px 0 10px 0; }',
    '.fs-tv-drawer-opt { display: block; width: 100%; text-align: left; background: #161f2e; color: #e2ecf7; border: 2px solid transparent; border-radius: 10px; padding: 14px 18px; margin-bottom: 10px; font-size: 20px; font-weight: 600; cursor: pointer; }',
    '.fs-tv-drawer-opt.is-active { background: rgba(56,242,255,0.18); border-color: #38f2ff; color: #ffffff; }',
    /* Focus ring */
    '.' + FOCUS_CLASS + ' { outline: 3px solid #38f2ff !important; outline-offset: 2px !important; border-color: #ffffff !important; transform: translate3d(0,0,0) scale(1.045) !important; box-shadow: 0 0 24px rgba(56,242,255,0.72) !important; position: relative !important; z-index: 30 !important; }',
    '.fs-tv-toast { position: fixed; left: 50%; bottom: 56px; transform: translateX(-50%); background: rgba(8,14,22,0.95); color: #f4fbff; border: 2px solid #38f2ff; border-radius: 999px; padding: 12px 28px; font-size: 22px; font-weight: 700; z-index: 2147483640; pointer-events: none; opacity: 0; transition: opacity 160ms ease; white-space: nowrap; }',
    '.fs-tv-toast.is-visible { opacity: 1; }'
  ].join('\n');

  var style = document.createElement('style');
  style.id = STYLE_ID;
  style.type = 'text/css';
  style.appendChild(document.createTextNode(css));
  (document.head || document.documentElement).appendChild(style);
}

/* ============================================================================
 * MODULE D: NATIVE 10-FOOT CINEMA UI RENDERING
 * ========================================================================== */
function buildShell() {
  var root = getEl(ROOT_ID);
  if (root) return root;
  root = el('div');
  root.id = ROOT_ID;

  var nav = el('div', 'fs-tv-nav');
  nav.id = 'fs-tv-nav';
  var brand = el('div', 'fs-tv-brand');
  brand.appendChild(el('span', 'fs-tv-brand-dot'));
  brand.appendChild(el('span', '', 'FLYSTREAM'));
  nav.appendChild(brand);

  var links = el('div', 'fs-tv-nav-links');
  var navItems = [
    { id: 'home', label: 'Home' },
    { id: 'movies', label: 'Movies' },
    { id: 'tv', label: 'TV Shows' },
    { id: 'search', label: 'Search' },
    { id: 'watchlist', label: 'My List' }
  ];
  for (var i = 0; i < navItems.length; i++) {
    (function (item) {
      var btn = el('button', 'fs-tv-nav-btn', item.label);
      btn.type = 'button';
      btn.setAttribute('data-nav', '1');
      btn.setAttribute('data-view', item.id);
      btn.addEventListener('click', function () {
        navigateTo(item.id, true);
      });
      links.appendChild(btn);
    })(navItems[i]);
  }
  nav.appendChild(links);

  var main = el('div', 'fs-tv-main');
  main.id = 'fs-tv-main';

  root.appendChild(nav);
  root.appendChild(main);
  document.body.appendChild(root);
  return root;
}

function updateNavActive() {
  var btns = document.querySelectorAll('.fs-tv-nav-btn');
  for (var i = 0; i < btns.length; i++) {
    var v = btns[i].getAttribute('data-view');
    if (v === app.view) btns[i].classList.add('is-active');
    else btns[i].classList.remove('is-active');
  }
}

function makePosterCard(item, opts) {
  opts = opts || {};
  var card = el('button', 'fs-tv-card');
  card.type = 'button';
  card.setAttribute('data-nav', '1');
  card.setAttribute('data-media-type', item.mediaType || 'movie');
  card.setAttribute('data-tmdb-id', String(item.id || ''));

  var art = el('div', 'fs-tv-card-art');
  var src = imgUrl(item.posterPath || item.backdropPath, 'w342');
  if (src) {
    var img = el('img');
    img.src = src;
    img.alt = item.name || '';
    img.addEventListener('error', function () {
      if (img.parentNode) {
        img.parentNode.replaceChild(el('div', 'fs-tv-card-fallback', item.name || ''), img);
      }
    });
    art.appendChild(img);
  } else {
    art.appendChild(el('div', 'fs-tv-card-fallback', item.name || ''));
  }

  if (opts.continueEntry) {
    var ce = opts.continueEntry;
    if (ce.mediaType === 'tv' && ce.season && ce.episode) {
      art.appendChild(el('div', 'fs-tv-badge', 'S' + ce.season + ' E' + ce.episode));
    }
    if (ce.duration > 0) {
      var pct = Math.max(4, Math.min(100, Math.round((ce.position / ce.duration) * 100)));
      var pTrack = el('div', 'fs-tv-progress-track');
      var pFill = el('div', 'fs-tv-progress-fill');
      pFill.style.width = pct + '%';
      pTrack.appendChild(pFill);
      art.appendChild(pTrack);
    }
  } else if (item.vote) {
    art.appendChild(el('div', 'fs-tv-badge', '\u2605 ' + item.vote));
  }

  var body = el('div', 'fs-tv-card-body');
  body.appendChild(el('div', 'fs-tv-card-title', item.name || 'Untitled'));
  var metaText = opts.continueEntry
    ? ('Resume ' + formatTime(opts.continueEntry.position))
    : ((item.year || '') + (item.mediaType === 'tv' ? ' · TV' : ' · Movie'));
  body.appendChild(el('div', 'fs-tv-card-meta', metaText.replace(/^ · /, '')));

  card.appendChild(art);
  card.appendChild(body);
  card.addEventListener('click', function () {
    if (opts.continueEntry) {
      startPlayback(item, opts.continueEntry.season, opts.continueEntry.episode, opts.continueEntry.position);
    } else {
      openDetail(item.mediaType, item.id, item);
    }
  });
  return card;
}

function makeShelf(title, items, isContinue) {
  if (!items || !items.length) return null;
  var shelf = el('div', 'fs-tv-shelf');
  shelf.appendChild(el('h2', 'fs-tv-shelf-title', title));
  var row = el('div', 'fs-tv-row');
  for (var i = 0; i < items.length; i++) {
    row.appendChild(makePosterCard(items[i], isContinue ? { continueEntry: items[i] } : null));
  }
  shelf.appendChild(row);
  return shelf;
}

function renderHero(item, kicker) {
  var hero = el('div', 'fs-tv-hero');
  if (!item) return hero;
  var bd = imgUrl(item.backdropPath || item.posterPath, 'w1280');
  if (bd) {
    var img = el('img', 'fs-tv-hero-img');
    img.src = bd;
    img.alt = item.name || '';
    hero.appendChild(img);
  }
  hero.appendChild(el('div', 'fs-tv-hero-vignette'));

  var content = el('div', 'fs-tv-hero-content');
  content.appendChild(el('div', 'fs-tv-hero-kicker', kicker || 'FEATURED SPOTLIGHT'));
  content.appendChild(el('h1', 'fs-tv-hero-title', item.name || ''));

  var meta = el('div', 'fs-tv-hero-meta');
  if (item.vote) meta.appendChild(el('span', 'fs-tv-rating', '\u2605 ' + item.vote));
  if (item.year) meta.appendChild(el('span', '', item.year));
  meta.appendChild(el('span', '', item.mediaType === 'tv' ? 'Series' : 'Movie'));
  content.appendChild(meta);

  if (item.overview) content.appendChild(el('p', 'fs-tv-hero-desc', item.overview));

  var actions = el('div', 'fs-tv-actions');
  var playBtn = el('button', 'fs-tv-btn fs-tv-btn-primary', '\u25B6 Watch Now');
  playBtn.type = 'button';
  playBtn.setAttribute('data-nav', '1');
  playBtn.addEventListener('click', function () {
    var ce = getContinueEntry(item.mediaType, item.id);
    if (ce) startPlayback(item, ce.season, ce.episode, ce.position);
    else startPlayback(item, item.mediaType === 'tv' ? 1 : null, item.mediaType === 'tv' ? 1 : null, 0);
  });
  actions.appendChild(playBtn);

  var wlBtn = el('button', 'fs-tv-btn fs-tv-btn-secondary', isInWatchlist(item) ? '\u2713 In My List' : '+ My List');
  wlBtn.type = 'button';
  wlBtn.setAttribute('data-nav', '1');
  wlBtn.addEventListener('click', function () {
    var added = toggleWatchlist(item);
    wlBtn.textContent = added ? '\u2713 In My List' : '+ My List';
  });
  actions.appendChild(wlBtn);

  var infoBtn = el('button', 'fs-tv-btn fs-tv-btn-secondary', '\u24D8 Details');
  infoBtn.type = 'button';
  infoBtn.setAttribute('data-nav', '1');
  infoBtn.addEventListener('click', function () {
    openDetail(item.mediaType, item.id, item);
  });
  actions.appendChild(infoBtn);

  content.appendChild(actions);
  hero.appendChild(content);
  return hero;
}

function renderHome() {
  var main = getEl('fs-tv-main');
  if (!main) return;
  main.innerHTML = '';
  updateVerifyBanner();

  var cont = getContinueList();
  var heroItem = app.heroItem || (app.homeShelves[0] && app.homeShelves[0].items[0]) || null;
  if (heroItem) main.appendChild(renderHero(heroItem, 'FEATURED TONIGHT'));

  if (cont.length) {
    var cs = makeShelf('Continue Watching', cont, true);
    if (cs) main.appendChild(cs);
  }
  for (var i = 0; i < app.homeShelves.length; i++) {
    var sh = makeShelf(app.homeShelves[i].title, app.homeShelves[i].items, false);
    if (sh) main.appendChild(sh);
  }
  if (!heroItem && !cont.length) {
    main.appendChild(el('div', 'fs-tv-empty', 'Loading FlyStream catalog...'));
  }
  focusDefault();
}

function renderCategory(shelves, kicker) {
  var main = getEl('fs-tv-main');
  if (!main) return;
  main.innerHTML = '';
  var heroItem = shelves[0] && shelves[0].items[0] ? shelves[0].items[0] : null;
  if (heroItem) main.appendChild(renderHero(heroItem, kicker));
  for (var i = 0; i < shelves.length; i++) {
    var sh = makeShelf(shelves[i].title, shelves[i].items, false);
    if (sh) main.appendChild(sh);
  }
  if (!shelves.length) {
    main.appendChild(el('div', 'fs-tv-empty', 'Loading catalog...'));
  }
  focusDefault();
}

function renderSearch() {
  var main = getEl('fs-tv-main');
  if (!main) return;
  main.innerHTML = '';

  var bar = el('div', 'fs-tv-search-bar');
  var input = el('input', 'fs-tv-search-input');
  input.id = 'fs-tv-search-input';
  input.type = 'search';
  input.setAttribute('inputmode', 'search');
  input.setAttribute('data-nav', '1');
  input.placeholder = 'Search movies & TV shows (press Mic on remote)...';
  input.value = app.searchQuery || '';

  input.addEventListener('input', function () {
    app.searchQuery = input.value;
    if (app.searchTimer) clearTimeout(app.searchTimer);
    app.searchTimer = setTimeout(function () {
      runSearch(app.searchQuery);
    }, 250);
  });

  var voiceBtn = el('button', 'fs-tv-btn fs-tv-btn-primary', 'Voice Search');
  voiceBtn.id = 'fs-tv-search-voice-btn';
  voiceBtn.type = 'button';
  voiceBtn.setAttribute('data-nav', '1');
  voiceBtn.addEventListener('click', function () {
    activateSearchVoice(input);
  });

  bar.appendChild(input);
  bar.appendChild(voiceBtn);
  main.appendChild(bar);

  var grid = el('div', 'fs-tv-grid');
  grid.id = 'fs-tv-search-results';
  main.appendChild(grid);
  populateSearchResults();
  focusDefault();
}

function populateSearchResults() {
  var grid = getEl('fs-tv-search-results');
  if (!grid) return;
  grid.innerHTML = '';
  if (!app.searchQuery || !app.searchQuery.trim()) {
    var seed = (app.homeShelves[0] && app.homeShelves[0].items) ? app.homeShelves[0].items.slice(0, 12) : [];
    for (var s = 0; s < seed.length; s++) grid.appendChild(makePosterCard(seed[s]));
    return;
  }
  if (!app.searchResults.length) {
    grid.appendChild(el('div', 'fs-tv-empty', 'No results for "' + app.searchQuery + '"'));
    return;
  }
  for (var i = 0; i < app.searchResults.length; i++) {
    grid.appendChild(makePosterCard(app.searchResults[i]));
  }
}

function runSearch(query) {
  var q = String(query || '').trim();
  if (!q) {
    app.searchResults = [];
    populateSearchResults();
    return;
  }
  apiFetchJson('/api/tmdb/search/multi', { query: q, include_adult: 'false', language: 'en-US', page: '1' })
    .then(function (data) {
      if (q !== String(app.searchQuery || '').trim()) return;
      app.searchResults = mapTitles(data, null);
      populateSearchResults();
    })
    .catch(function () {
      app.searchResults = [];
      populateSearchResults();
    });
}

function activateSearchVoice(inputEl) {
  if (!inputEl) return;
  setFocus(inputEl, { nativeFocus: true });
  try { inputEl.click(); } catch (e) {}
  var SpeechCtor = window.webkitSpeechRecognition || window.SpeechRecognition;
  if (!SpeechCtor) {
    showToast('Press Mic on SolarCell remote to dictate', 2400);
    return;
  }
  try {
    if (app.voiceRec && app.voiceRec.abort) app.voiceRec.abort();
    var rec = new SpeechCtor();
    app.voiceRec = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = function () { showToast('Listening... Speak title', 3200); };
    rec.onresult = function (ev) {
      var tr = ev && ev.results && ev.results[0] && ev.results[0][0] ? String(ev.results[0][0].transcript || '').trim() : '';
      if (tr) {
        inputEl.value = tr;
        app.searchQuery = tr;
        runSearch(tr);
        showToast('Search: ' + tr, 1800);
      }
    };
    rec.onerror = function () { showToast('Use SolarCell Mic on keyboard', 2000); };
    rec.onend = function () { app.voiceRec = null; };
    rec.start();
  } catch (e2) {
    showToast('Press Mic on SolarCell remote to dictate', 2400);
  }
}

function renderWatchlist() {
  var main = getEl('fs-tv-main');
  if (!main) return;
  main.innerHTML = '';
  main.appendChild(el('h2', 'fs-tv-shelf-title', 'My List'));
  var list = getWatchlist();
  if (!list.length) {
    main.appendChild(el('div', 'fs-tv-empty', 'Your list is empty. Add movies or shows with "+ My List".'));
    focusDefault();
    return;
  }
  var grid = el('div', 'fs-tv-grid');
  for (var i = 0; i < list.length; i++) grid.appendChild(makePosterCard(list[i]));
  main.appendChild(grid);
  focusDefault();
}

function renderDetail() {
  var main = getEl('fs-tv-main');
  if (!main || !app.detail) return;
  main.innerHTML = '';
  var d = app.detail;
  var item = d.item;

  var hero = el('div', 'fs-tv-hero');
  var bd = imgUrl(item.backdropPath || item.posterPath, 'w1280');
  if (bd) {
    var img = el('img', 'fs-tv-hero-img');
    img.src = bd;
    hero.appendChild(img);
  }
  hero.appendChild(el('div', 'fs-tv-hero-vignette'));
  var content = el('div', 'fs-tv-hero-content');
  content.appendChild(el('div', 'fs-tv-hero-kicker', item.mediaType === 'tv' ? 'TV SERIES' : 'FEATURE FILM'));
  content.appendChild(el('h1', 'fs-tv-hero-title', item.name || ''));
  var meta = el('div', 'fs-tv-hero-meta');
  if (item.vote) meta.appendChild(el('span', 'fs-tv-rating', '\u2605 ' + item.vote));
  if (item.year) meta.appendChild(el('span', '', item.year));
  if (d.runtimeMin) meta.appendChild(el('span', '', d.runtimeMin + ' min'));
  content.appendChild(meta);
  if (item.overview) content.appendChild(el('p', 'fs-tv-hero-desc', item.overview));

  var actions = el('div', 'fs-tv-actions');
  var ce = getContinueEntry(item.mediaType, item.id);
  var playLabel = ce ? ('\u25B6 Resume ' + (ce.mediaType === 'tv' ? 'S' + ce.season + 'E' + ce.episode + ' ' : '') + formatTime(ce.position)) : '\u25B6 Play';
  var playBtn = el('button', 'fs-tv-btn fs-tv-btn-primary', playLabel);
  playBtn.type = 'button';
  playBtn.setAttribute('data-nav', '1');
  playBtn.addEventListener('click', function () {
    if (ce) startPlayback(item, ce.season, ce.episode, ce.position);
    else startPlayback(item, item.mediaType === 'tv' ? app.detailSeasonNum : null, item.mediaType === 'tv' ? 1 : null, 0);
  });
  actions.appendChild(playBtn);

  var wlBtn = el('button', 'fs-tv-btn fs-tv-btn-secondary', isInWatchlist(item) ? '\u2713 In My List' : '+ My List');
  wlBtn.type = 'button';
  wlBtn.setAttribute('data-nav', '1');
  wlBtn.addEventListener('click', function () {
    var added = toggleWatchlist(item);
    wlBtn.textContent = added ? '\u2713 In My List' : '+ My List';
  });
  actions.appendChild(wlBtn);
  content.appendChild(actions);
  hero.appendChild(content);
  main.appendChild(hero);

  if (item.mediaType === 'tv' && d.seasons && d.seasons.length) {
    main.appendChild(el('h2', 'fs-tv-shelf-title', 'Seasons'));
    var tabs = el('div', 'fs-tv-detail-seasons');
    for (var s = 0; s < d.seasons.length; s++) {
      (function (sn) {
        var tb = el('button', 'fs-tv-season-tab' + (sn.season_number === app.detailSeasonNum ? ' is-active' : ''), sn.name || ('Season ' + sn.season_number));
        tb.type = 'button';
        tb.setAttribute('data-nav', '1');
        tb.setAttribute('data-season-num', String(sn.season_number));
        tb.addEventListener('click', function () {
          loadSeasonEpisodes(item.id, sn.season_number);
        });
        tabs.appendChild(tb);
      })(d.seasons[s]);
    }
    main.appendChild(tabs);

    var epRow = el('div', 'fs-tv-row');
    epRow.id = 'fs-tv-episodes-row';
    for (var e = 0; e < app.detailEpisodes.length; e++) {
      (function (ep) {
        var card = el('button', 'fs-tv-ep-card');
        card.type = 'button';
        card.setAttribute('data-nav', '1');
        card.setAttribute('data-ep-num', String(ep.episode_number));
        var art = el('div', 'fs-tv-ep-art');
        var still = imgUrl(ep.still_path || item.backdropPath, 'w1280');
        if (still) {
          var im = el('img');
          im.src = still;
          art.appendChild(im);
        }
        art.appendChild(el('div', 'fs-tv-badge', 'E' + ep.episode_number + (ep.runtime ? (' · ' + ep.runtime + 'm') : '')));
        var ece = getContinueEntry('tv', item.id, app.detailSeasonNum, ep.episode_number);
        if (ece && ece.duration > 0) {
          var pt = el('div', 'fs-tv-progress-track');
          var pf = el('div', 'fs-tv-progress-fill');
          pf.style.width = Math.max(4, Math.min(100, Math.round((ece.position / ece.duration) * 100))) + '%';
          pt.appendChild(pf);
          art.appendChild(pt);
        }
        var body = el('div', 'fs-tv-ep-body');
        body.appendChild(el('div', 'fs-tv-ep-title', ep.name || ('Episode ' + ep.episode_number)));
        body.appendChild(el('div', 'fs-tv-ep-desc', ep.overview || ''));
        card.appendChild(art);
        card.appendChild(body);
        card.addEventListener('click', function () {
          startPlayback(item, app.detailSeasonNum, ep.episode_number, ece ? ece.position : 0);
        });
        epRow.appendChild(card);
      })(app.detailEpisodes[e]);
    }
    main.appendChild(epRow);
  }

  if (d.recommendations && d.recommendations.length) {
    var rs = makeShelf('You May Also Like', d.recommendations, false);
    if (rs) main.appendChild(rs);
  }
  focusDefault();
}

/* ============================================================================
 * DATA LOADING
 * ========================================================================== */
function loadHomeData() {
  return Promise.all([
    apiFetchJson('/api/tmdb/trending/all/day', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/movie/popular', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/tv/popular', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/movie/top_rated', { language: 'en-US' })
  ]).then(function (res) {
    var trending = mapTitles(res[0], null);
    var popMovies = mapTitles(res[1], 'movie');
    var popTv = mapTitles(res[2], 'tv');
    var topMovies = mapTitles(res[3], 'movie');
    app.heroItem = trending[0] || popMovies[0] || null;
    app.homeShelves = [
      { title: 'Trending Now', items: trending },
      { title: 'Popular Movies', items: popMovies },
      { title: 'Popular TV Shows', items: popTv },
      { title: 'Top Rated Movies', items: topMovies }
    ];
    if (app.view === 'home') renderHome();
  }).catch(function () {
    var fb = extractFallbackDomTitles();
    if (fb.length) {
      app.heroItem = fb[0];
      app.homeShelves = [{ title: 'Featured on FlyStream', items: fb }];
    }
    if (app.view === 'home') renderHome();
  });
}

function loadMoviesData() {
  if (app.movieShelves.length) { renderCategory(app.movieShelves, 'MOVIES'); return; }
  Promise.all([
    apiFetchJson('/api/tmdb/trending/movie/day', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/movie/popular', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/movie/top_rated', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/discover/movie', { with_genres: '28', sort_by: 'popularity.desc', language: 'en-US' })
  ]).then(function (res) {
    app.movieShelves = [
      { title: 'Trending Movies', items: mapTitles(res[0], 'movie') },
      { title: 'Popular Movies', items: mapTitles(res[1], 'movie') },
      { title: 'Top Rated', items: mapTitles(res[2], 'movie') },
      { title: 'Action & Adventure', items: mapTitles(res[3], 'movie') }
    ];
    if (app.view === 'movies') renderCategory(app.movieShelves, 'MOVIES');
  }).catch(function () {
    if (app.view === 'movies') renderCategory([], 'MOVIES');
  });
}

function loadTvData() {
  if (app.tvShelves.length) { renderCategory(app.tvShelves, 'TV SHOWS'); return; }
  Promise.all([
    apiFetchJson('/api/tmdb/trending/tv/day', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/tv/popular', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/tv/top_rated', { language: 'en-US' }),
    apiFetchJson('/api/tmdb/discover/tv', { with_genres: '10765', sort_by: 'popularity.desc', language: 'en-US' })
  ]).then(function (res) {
    app.tvShelves = [
      { title: 'Trending Series', items: mapTitles(res[0], 'tv') },
      { title: 'Popular TV Shows', items: mapTitles(res[1], 'tv') },
      { title: 'Top Rated Series', items: mapTitles(res[2], 'tv') },
      { title: 'Sci-Fi & Fantasy', items: mapTitles(res[3], 'tv') }
    ];
    if (app.view === 'tv') renderCategory(app.tvShelves, 'TV SHOWS');
  }).catch(function () {
    if (app.view === 'tv') renderCategory([], 'TV SHOWS');
  });
}

function openDetail(mediaType, id, stubItem) {
  app.viewStack.push(app.view);
  app.view = 'detail';
  updateNavActive();
  app.detail = {
    item: stubItem || { mediaType: mediaType, id: id, name: 'Loading...', posterPath: null, backdropPath: null, overview: '', year: '', vote: null },
    imdbId: null,
    runtimeMin: null,
    seasons: [],
    recommendations: []
  };
  app.detailEpisodes = [];
  app.detailSeasonNum = 1;
  renderDetail();

  apiFetchJson('/api/tmdb/' + mediaType + '/' + id, {
    language: 'en-US',
    append_to_response: 'external_ids,recommendations'
  }).then(function (raw) {
    var item = titleFrom(raw, mediaType) || app.detail.item;
    var seasons = [];
    if (mediaType === 'tv' && Array.isArray(raw.seasons)) {
      for (var i = 0; i < raw.seasons.length; i++) {
        if (raw.seasons[i].season_number > 0) seasons.push(raw.seasons[i]);
      }
    }
    var recs = raw.recommendations ? mapTitles(raw.recommendations, mediaType) : [];
    app.detail = {
      item: item,
      imdbId: (raw.external_ids && raw.external_ids.imdb_id) || raw.imdb_id || null,
      runtimeMin: raw.runtime || (Array.isArray(raw.episode_run_time) && raw.episode_run_time[0]) || null,
      seasons: seasons,
      recommendations: recs
    };
    if (mediaType === 'tv' && seasons.length) {
      app.detailSeasonNum = seasons[0].season_number;
      loadSeasonEpisodes(id, app.detailSeasonNum);
    } else if (app.view === 'detail') {
      renderDetail();
    }
  }).catch(function () {
    if (app.view === 'detail') renderDetail();
  });
}

function loadSeasonEpisodes(tvId, seasonNum) {
  app.detailSeasonNum = seasonNum;
  apiFetchJson('/api/tmdb/tv/' + tvId + '/season/' + seasonNum, { language: 'en-US' })
    .then(function (raw) {
      app.detailEpisodes = (raw && Array.isArray(raw.episodes)) ? raw.episodes : [];
      if (app.view === 'detail') {
        renderDetail();
        var activeTab = document.querySelector('.fs-tv-season-tab[data-season-num="' + seasonNum + '"]');
        if (activeTab) setFocus(activeTab);
      }
    })
    .catch(function () {
      if (app.view === 'detail') renderDetail();
    });
}

function navigateTo(view, clearStack) {
  if (app.player.active) closePlayer();
  if (clearStack) app.viewStack = [];
  app.view = view;
  updateNavActive();
  if (view === 'home') renderHome();
  else if (view === 'movies') loadMoviesData();
  else if (view === 'tv') loadTvData();
  else if (view === 'search') renderSearch();
  else if (view === 'watchlist') renderWatchlist();
}

/* ============================================================================
 * MODULE E: 4K UHD / FLYPASS / MULTI-AUDIO / SUBTITLE TV PLAYER
 * ========================================================================== */
function destroyPlayerEngine() {
  var p = app.player;
  if (p.hls) {
    try { p.hls.destroy(); } catch (e) {}
    p.hls = null;
  }
  if (p.video) {
    try {
      p.video.pause();
      var tracks = p.video.querySelectorAll('track');
      for (var i = 0; i < tracks.length; i++) tracks[i].parentNode.removeChild(tracks[i]);
      p.video.removeAttribute('src');
      p.video.load();
    } catch (e2) {}
  }
}

function closePlayer() {
  var p = app.player;
  if (p.video && p.item) {
    saveContinueProgress(p.item, p.season, p.episode, p.video.currentTime, p.video.duration);
  }
  if (p.saveTimer) { clearInterval(p.saveTimer); p.saveTimer = null; }
  if (p.osdTimer) { clearTimeout(p.osdTimer); p.osdTimer = null; }
  if (p.nextTimer) { clearTimeout(p.nextTimer); p.nextTimer = null; }
  destroyPlayerEngine();
  var wrap = getEl('fs-tv-player-wrap');
  if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
  var drawer = getEl('fs-tv-drawer');
  if (drawer && drawer.parentNode) drawer.parentNode.removeChild(drawer);
  p.active = false;
  p.drawerOpen = false;
  p.osdVisible = false;
  p.video = null;

  if (app.viewStack.length) {
    app.view = app.viewStack.pop();
  } else {
    app.view = 'home';
  }
  updateNavActive();
  if (app.view === 'detail') renderDetail();
  else if (app.view === 'home') renderHome();
  else focusDefault();
}

function startPlayback(item, season, episode, resumeSec) {
  if (!item) return;
  if (!app.player.active) app.viewStack.push(app.view);
  var p = app.player;
  p.active = true;
  p.item = item;
  p.season = item.mediaType === 'tv' ? (season || 1) : null;
  p.episode = item.mediaType === 'tv' ? (episode || 1) : null;
  p.episodes = app.detailEpisodes ? app.detailEpisodes.slice() : [];
  p.streams = [];
  p.streamIndex = 0;
  p.subtitles = [];
  p.activeSubId = 'off';
  p.audioTracks = [];
  p.activeAudioIndex = 0;
  p.qualityChoice = 'auto';
  p.activeQualityLabel = 'Auto';
  p.drawerOpen = false;
  p.pendingSeek = Number(resumeSec) || 0;
  app.view = 'player';

  renderPlayerShell();
  showOsd(true);

  var params = {
    type: item.mediaType === 'tv' ? 'tv' : 'movie',
    tmdbId: item.id,
    title: item.name,
    year: item.year || '',
    want4k: '1',
    viewerId: getViewerId()
  };
  if (app.detail && app.detail.imdbId) params.imdb = app.detail.imdbId;
  if (item.mediaType === 'tv') {
    params.season = p.season;
    params.episode = p.episode;
  }

  apiFetchJson('/api/playback-search', params).then(function (data) {
    var raw = (data && Array.isArray(data.streams)) ? data.streams : [];
    p.streams = raw.filter(function (s) { return s && s.url; });
    if (!p.streams.length) {
      showToast('No playable streams returned', 3000);
      return;
    }
    loadStreamIndex(0, p.pendingSeek);
    var first = p.streams[0];
    var sid = first.playbackId || '';
    apiFetchJson('/api/subtitles', {
      streamId: sid,
      imdb: (app.detail && app.detail.imdbId) || '',
      season: p.season || '',
      episode: p.episode || ''
    }).then(function (subData) {
      var list = [];
      var arr = (subData && Array.isArray(subData.subtitles)) ? subData.subtitles : [];
      for (var i = 0; i < arr.length; i++) {
        var s = arr[i];
        var fid = s.fileId || s.file_id;
        if (!fid) continue;
        var lang = String(s.language || 'und').toLowerCase();
        list.push({
          id: String(fid),
          lang: lang,
          label: s.languageName || s.label || lang.toUpperCase(),
          url: '/api/subtitles/vtt' + qs({ file_id: fid, lang: lang })
        });
      }
      p.subtitles = list;
      if (p.drawerOpen) renderSettingsDrawer();
    }).catch(function () {});
  }).catch(function () {
    showToast('Stream lookup failed (check verification)', 3000);
  });
}

function streamLabel(s) {
  if (!s) return 'Server';
  var base = s.sourceName === 'flypass' ? 'FlyPass' : (s.serverSlot ? 'Server ' + s.serverSlot : 'Server');
  var q = s.quality ? (String(s.quality) === '2160p' ? '4K' : s.quality) : '';
  return q ? (base + ' · ' + q) : base;
}

function updatePlayerBadges() {
  var qBadge = getEl('fs-tv-q-badge');
  var sBadge = getEl('fs-tv-s-badge');
  if (qBadge) qBadge.textContent = app.player.activeQualityLabel;
  if (sBadge) {
    var st = app.player.streams[app.player.streamIndex];
    sBadge.textContent = st ? (st.sourceName === 'flypass' ? 'FlyPass' : (st.serverSlot ? 'Server ' + st.serverSlot : 'Direct')) : 'FlyPass';
  }
}

function loadStreamIndex(idx, seekTo) {
  var p = app.player;
  var st = p.streams[idx];
  if (!st || !p.video) return;
  p.streamIndex = idx;
  destroyPlayerEngine();

  var absUrl = st.url.indexOf('http') === 0 ? st.url : (ORIGIN + st.url);
  var isHls = !!st.isHls || /\.m3u8|\/(?:hls|source-hls|edge-hls|flypass-hls)\//i.test(absUrl);

  if (st.quality === '2160p' || /4k|2160/i.test(String(st.quality || ''))) {
    p.activeQualityLabel = '4K UHD';
  } else if (st.quality) {
    p.activeQualityLabel = String(st.quality);
  }
  updatePlayerBadges();

  if (isHls && window.Hls && typeof window.Hls.isSupported === 'function' && window.Hls.isSupported()) {
    var hls = new window.Hls({
      capLevelToPlayerSize: false,  /* Critical: never cap 4K 2160p to 1920x1080 Tizen UI plane! */
      maxBufferLength: 30,
      enableWorker: true
    });
    p.hls = hls;
    hls.loadSource(absUrl);
    hls.attachMedia(p.video);
    hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
      if (seekTo && seekTo > 1) {
        try { p.video.currentTime = seekTo; } catch (eS) {}
      }
      if (hls.audioTracks && hls.audioTracks.length) {
        p.audioTracks = hls.audioTracks.slice();
      }
      var pr = p.video.play();
      if (pr && pr.catch) pr.catch(function () {});
      applyQualityChoice(p.qualityChoice);
    });
    hls.on(window.Hls.Events.LEVEL_SWITCHED, function (_, data) {
      if (hls.levels && hls.levels[data.level]) {
        var h = hls.levels[data.level].height;
        if (h >= 2000) p.activeQualityLabel = '4K UHD';
        else if (h) p.activeQualityLabel = h + 'p';
        updatePlayerBadges();
      }
    });
  } else {
    p.video.src = absUrl;
    p.video.addEventListener('loadedmetadata', function onMeta() {
      p.video.removeEventListener('loadedmetadata', onMeta);
      if (seekTo && seekTo > 1) {
        try { p.video.currentTime = seekTo; } catch (eS2) {}
      }
      var pr2 = p.video.play();
      if (pr2 && pr2.catch) pr2.catch(function () {});
    });
  }

  if (p.saveTimer) clearInterval(p.saveTimer);
  p.saveTimer = setInterval(function () {
    if (p.active && p.video && p.item && !p.video.paused) {
      saveContinueProgress(p.item, p.season, p.episode, p.video.currentTime, p.video.duration);
    }
  }, 5000);
}

function applyQualityChoice(choice) {
  var p = app.player;
  p.qualityChoice = choice;
  if (p.hls && p.hls.levels && p.hls.levels.length) {
    if (choice === 'auto') {
      p.hls.currentLevel = -1;
      p.activeQualityLabel = 'Auto';
    } else {
      var targetH = Number(choice);
      var bestIdx = -1;
      var bestDiff = Infinity;
      for (var i = 0; i < p.hls.levels.length; i++) {
        var diff = Math.abs((p.hls.levels[i].height || 0) - targetH);
        if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
      }
      if (bestIdx >= 0) {
        p.hls.currentLevel = bestIdx;
        p.activeQualityLabel = targetH >= 2000 ? '4K UHD' : (targetH + 'p');
      }
    }
  } else {
    p.activeQualityLabel = choice === 'auto' ? 'Auto' : (Number(choice) >= 2000 ? '4K UHD' : (choice + 'p'));
  }
  updatePlayerBadges();
  if (p.drawerOpen) renderSettingsDrawer();
}

function applySubtitleChoice(subId) {
  var p = app.player;
  p.activeSubId = subId;
  if (p.video) {
    var old = p.video.querySelectorAll('track');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    if (subId !== 'off') {
      for (var j = 0; j < p.subtitles.length; j++) {
        if (p.subtitles[j].id === subId) {
          var tr = document.createElement('track');
          tr.kind = 'subtitles';
          tr.label = p.subtitles[j].label;
          tr.srclang = p.subtitles[j].lang || 'en';
          tr.src = p.subtitles[j].url;
          tr.default = true;
          p.video.appendChild(tr);
          break;
        }
      }
    }
  }
  var capEl = getEl('fs-tv-captions');
  if (capEl) capEl.innerHTML = subId === 'off' ? '' : '';
  if (p.drawerOpen) renderSettingsDrawer();
}

function applyAudioChoice(idx) {
  var p = app.player;
  p.activeAudioIndex = idx;
  if (p.hls && typeof p.hls.audioTrack === 'number') {
    try { p.hls.audioTrack = idx; } catch (e) {}
  } else if (p.video && p.video.audioTracks && p.video.audioTracks.length) {
    for (var i = 0; i < p.video.audioTracks.length; i++) {
      p.video.audioTracks[i].enabled = (i === idx);
    }
  }
  if (p.drawerOpen) renderSettingsDrawer();
}

function renderPlayerShell() {
  var old = getEl('fs-tv-player-wrap');
  if (old && old.parentNode) old.parentNode.removeChild(old);

  var p = app.player;
  var wrap = el('div', 'fs-tv-player');
  wrap.id = 'fs-tv-player-wrap';

  var video = el('video');
  video.id = 'fs-tv-video';
  video.setAttribute('playsinline', '');
  video.setAttribute('crossorigin', 'anonymous');
  video.addEventListener('timeupdate', updateSeekBar);
  video.addEventListener('pause', function () {
    var pb = getEl('fs-tv-play-btn');
    if (pb) pb.textContent = '\u25B6 Play';
    if (p.item) saveContinueProgress(p.item, p.season, p.episode, video.currentTime, video.duration);
  });
  video.addEventListener('play', function () {
    var pb = getEl('fs-tv-play-btn');
    if (pb) pb.textContent = '\u23F8 Pause';
  });
  p.video = video;
  wrap.appendChild(video);

  var caps = el('div', 'fs-tv-captions');
  caps.id = 'fs-tv-captions';
  wrap.appendChild(caps);

  var top = el('div', 'fs-tv-osd-top');
  top.id = 'fs-tv-osd-top';
  var tLeft = el('div');
  tLeft.appendChild(el('div', 'fs-tv-osd-title', p.item.name || ''));
  if (p.item.mediaType === 'tv') {
    tLeft.appendChild(el('div', 'fs-tv-osd-sub', 'Season ' + p.season + ' · Episode ' + p.episode));
  }
  top.appendChild(tLeft);

  var badges = el('div', 'fs-tv-osd-badges');
  var qb = el('div', 'fs-tv-pill', p.activeQualityLabel);
  qb.id = 'fs-tv-q-badge';
  var sb = el('div', 'fs-tv-pill', 'FlyPass');
  sb.id = 'fs-tv-s-badge';
  badges.appendChild(qb);
  badges.appendChild(sb);
  top.appendChild(badges);
  wrap.appendChild(top);

  var bot = el('div', 'fs-tv-osd-bottom');
  bot.id = 'fs-tv-osd-bottom';
  var sbar = el('div', 'fs-tv-seekbar');
  var sfill = el('div', 'fs-tv-seekfill');
  sfill.id = 'fs-tv-seekfill';
  sbar.appendChild(sfill);
  bot.appendChild(sbar);

  var row = el('div', 'fs-tv-osd-row');
  var ctrls = el('div', 'fs-tv-osd-controls');

  var playBtn = el('button', 'fs-tv-osd-btn', '\u23F8 Pause');
  playBtn.id = 'fs-tv-play-btn';
  playBtn.type = 'button';
  playBtn.setAttribute('data-nav', '1');
  playBtn.addEventListener('click', togglePlayPause);
  ctrls.appendChild(playBtn);

  var rwBtn = el('button', 'fs-tv-osd-btn', '-10s');
  rwBtn.type = 'button';
  rwBtn.setAttribute('data-nav', '1');
  rwBtn.addEventListener('click', function () { seekBy(-10); });
  ctrls.appendChild(rwBtn);

  var ffBtn = el('button', 'fs-tv-osd-btn', '+10s');
  ffBtn.type = 'button';
  ffBtn.setAttribute('data-nav', '1');
  ffBtn.addEventListener('click', function () { seekBy(10); });
  ctrls.appendChild(ffBtn);

  if (p.item.mediaType === 'tv') {
    var nextBtn = el('button', 'fs-tv-osd-btn', 'Next Ep');
    nextBtn.type = 'button';
    nextBtn.setAttribute('data-nav', '1');
    nextBtn.addEventListener('click', function () {
      startPlayback(p.item, p.season, (p.episode || 1) + 1, 0);
    });
    ctrls.appendChild(nextBtn);
  }

  var setBtn = el('button', 'fs-tv-osd-btn', 'Settings');
  setBtn.id = 'fs-tv-settings-btn';
  setBtn.type = 'button';
  setBtn.setAttribute('data-nav', '1');
  setBtn.addEventListener('click', openSettingsDrawer);
  ctrls.appendChild(setBtn);

  var timeEl = el('div', 'fs-tv-time', '0:00 / 0:00');
  timeEl.id = 'fs-tv-time';

  row.appendChild(ctrls);
  row.appendChild(timeEl);
  bot.appendChild(row);
  wrap.appendChild(bot);

  document.body.appendChild(wrap);
}

function updateSeekBar() {
  var v = app.player.video;
  if (!v) return;
  var dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 0;
  var cur = isFinite(v.currentTime) ? v.currentTime : 0;
  var fill = getEl('fs-tv-seekfill');
  if (fill && dur > 0) fill.style.width = Math.max(0, Math.min(100, (cur / dur) * 100)) + '%';
  var tEl = getEl('fs-tv-time');
  if (tEl) tEl.textContent = formatTime(cur) + ' / ' + formatTime(dur);
}

function showOsd(keepFocus) {
  var p = app.player;
  p.osdVisible = true;
  var top = getEl('fs-tv-osd-top');
  var bot = getEl('fs-tv-osd-bottom');
  if (top) top.classList.remove('fs-tv-osd-hidden');
  if (bot) bot.classList.remove('fs-tv-osd-hidden');
  if (keepFocus && !p.drawerOpen) {
    var pb = getEl('fs-tv-play-btn');
    if (pb && (!app.focused || !app.focused.closest || !app.focused.closest('#fs-tv-osd-bottom'))) {
      setFocus(pb);
    }
  }
  if (p.osdTimer) clearTimeout(p.osdTimer);
  if (!p.drawerOpen) {
    p.osdTimer = setTimeout(hideOsd, 3000);
  }
}

function hideOsd() {
  var p = app.player;
  if (p.drawerOpen) return;
  p.osdVisible = false;
  var top = getEl('fs-tv-osd-top');
  var bot = getEl('fs-tv-osd-bottom');
  if (top) top.classList.add('fs-tv-osd-hidden');
  if (bot) bot.classList.add('fs-tv-osd-hidden');
  clearFocus();
}

function openSettingsDrawer() {
  app.player.drawerOpen = true;
  if (app.player.osdTimer) { clearTimeout(app.player.osdTimer); app.player.osdTimer = null; }
  showOsd(false);
  renderSettingsDrawer();
  var first = document.querySelector('#fs-tv-drawer .fs-tv-drawer-opt');
  if (first) setFocus(first);
}

function closeSettingsDrawer() {
  app.player.drawerOpen = false;
  var dr = getEl('fs-tv-drawer');
  if (dr && dr.parentNode) dr.parentNode.removeChild(dr);
  showOsd(true);
  var sb = getEl('fs-tv-settings-btn');
  if (sb) setFocus(sb);
}

function renderSettingsDrawer() {
  var p = app.player;
  var dr = getEl('fs-tv-drawer');
  if (!dr) {
    dr = el('div', 'fs-tv-drawer');
    dr.id = 'fs-tv-drawer';
    document.body.appendChild(dr);
  }
  dr.innerHTML = '';
  dr.appendChild(el('h2', '', 'Playback Settings'));

  /* 1. Quality */
  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Quality'));
  var qOpts = [
    { id: '2160', label: '4K / 2160p UHD' },
    { id: '1080', label: '1080p Full HD' },
    { id: '720', label: '720p HD' },
    { id: 'auto', label: 'Auto (Unrestricted)' }
  ];
  for (var qi = 0; qi < qOpts.length; qi++) {
    (function (qo) {
      var b = el('button', 'fs-tv-drawer-opt' + (p.qualityChoice === qo.id ? ' is-active' : ''), qo.label);
      b.type = 'button';
      b.setAttribute('data-nav', '1');
      b.addEventListener('click', function () {
        applyQualityChoice(qo.id);
        showToast('Quality: ' + qo.label, 1200);
      });
      dr.appendChild(b);
    })(qOpts[qi]);
  }

  /* 2. Delivery / Server */
  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Delivery / Server'));
  var sList = p.streams.length ? p.streams : [{ sourceName: 'flypass', quality: '2160p' }];
  for (var si = 0; si < sList.length; si++) {
    (function (st, idx) {
      var label = streamLabel(st);
      var b = el('button', 'fs-tv-drawer-opt' + (p.streamIndex === idx ? ' is-active' : ''), label);
      b.type = 'button';
      b.setAttribute('data-nav', '1');
      b.addEventListener('click', function () {
        var curT = p.video ? p.video.currentTime : 0;
        if (p.streams.length) loadStreamIndex(idx, curT);
        showToast('Server: ' + label, 1200);
      });
      dr.appendChild(b);
    })(sList[si], si);
  }

  /* 3. Subtitles */
  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Subtitles / CC'));
  var subOff = el('button', 'fs-tv-drawer-opt' + (p.activeSubId === 'off' ? ' is-active' : ''), 'Off');
  subOff.type = 'button';
  subOff.setAttribute('data-nav', '1');
  subOff.addEventListener('click', function () { applySubtitleChoice('off'); showToast('Subtitles: Off', 1000); });
  dr.appendChild(subOff);
  for (var subi = 0; subi < p.subtitles.length; subi++) {
    (function (sb) {
      var b = el('button', 'fs-tv-drawer-opt' + (p.activeSubId === sb.id ? ' is-active' : ''), sb.label);
      b.type = 'button';
      b.setAttribute('data-nav', '1');
      b.addEventListener('click', function () { applySubtitleChoice(sb.id); showToast('Subtitles: ' + sb.label, 1200); });
      dr.appendChild(b);
    })(p.subtitles[subi]);
  }

  /* 4. Audio */
  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Audio Track'));
  var aList = (p.audioTracks && p.audioTracks.length) ? p.audioTracks : [{ name: 'Default Audio' }];
  for (var ai = 0; ai < aList.length; ai++) {
    (function (au, idx) {
      var lbl = au.name || au.label || au.lang || ('Track ' + (idx + 1));
      var b = el('button', 'fs-tv-drawer-opt' + (p.activeAudioIndex === idx ? ' is-active' : ''), lbl);
      b.type = 'button';
      b.setAttribute('data-nav', '1');
      b.addEventListener('click', function () { applyAudioChoice(idx); showToast('Audio: ' + lbl, 1200); });
      dr.appendChild(b);
    })(aList[ai], ai);
  }
}

function togglePlayPause() {
  var v = app.player.video;
  if (!v) return;
  showOsd(false);
  if (v.paused) {
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () {});
    showToast('Play', 900);
  } else {
    v.pause();
    showToast('Paused', 900);
  }
}

function seekBy(baseSec) {
  var p = app.player;
  var v = p.video;
  if (!v) return;
  var now = Date.now();
  if (now - p.lastSeekAt < 380) {
    p.seekBurst += 1;
  } else {
    p.seekBurst = 0;
  }
  p.lastSeekAt = now;
  var delta = p.seekBurst >= 3 ? (baseSec > 0 ? 30 : -30) : baseSec;
  var dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 999999;
  var next = Math.max(0, Math.min(dur, (v.currentTime || 0) + delta));
  try { v.currentTime = next; } catch (e) {}
  updateSeekBar();
  showOsd(false);
  showToast((delta > 0 ? '+' : '') + delta + 's (' + formatTime(next) + ')', 1000);
}

/* ============================================================================
 * MODULE F: SPATIAL NAVIGATION & SAMSUNG SOLARCELL REMOTE
 * ========================================================================== */
function clearFocus() {
  var prev = document.querySelectorAll('.' + FOCUS_CLASS);
  for (var i = 0; i < prev.length; i++) prev[i].classList.remove(FOCUS_CLASS);
  app.focused = null;
}

function setFocus(node, opts) {
  opts = opts || {};
  clearFocus();
  if (!node || !node.isConnected) return false;
  app.focused = node;
  node.classList.add(FOCUS_CLASS);
  if (opts.nativeFocus && typeof node.focus === 'function') {
    try { node.focus(); } catch (e) {}
  } else if (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement !== node) {
    try { document.activeElement.blur(); } catch (e2) {}
  }
  try {
    var row = node.closest ? node.closest('.fs-tv-row') : null;
    if (row && row.scrollWidth > row.clientWidth) {
      var nr = node.getBoundingClientRect();
      var rr = row.getBoundingClientRect();
      var targetLeft = row.scrollLeft + (nr.left - rr.left) - (rr.width - nr.width) / 2;
      if (targetLeft < 0) targetLeft = 0;
      row.scrollLeft = targetLeft;
    }
    var main = getEl('fs-tv-main');
    if (main && main.contains(node) && !node.closest('.fs-tv-nav')) {
      var r = node.getBoundingClientRect();
      if (r.top < 110 || r.bottom > (window.innerHeight || 1080) - 60) {
        node.scrollIntoView({ block: 'center' });
      }
    }
  } catch (e3) {}
  return true;
}

function getScopeEl() {
  if (app.player.drawerOpen) return getEl('fs-tv-drawer');
  if (app.player.active) return getEl('fs-tv-osd-bottom');
  return getEl(ROOT_ID);
}

function getCandidates(scope) {
  if (!scope) return [];
  var nodes = scope.querySelectorAll('[data-nav="1"]');
  var out = [];
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    var r = n.getBoundingClientRect();
    if (r.width >= 2 && r.height >= 2) out.push(n);
  }
  return out;
}

function focusDefault() {
  var scope = getScopeEl();
  if (!scope) return;
  if (app.view === 'search') {
    var inp = getEl('fs-tv-search-input');
    if (inp) { setFocus(inp); return; }
  }
  var firstPrimary = scope.querySelector('.fs-tv-main .fs-tv-btn-primary, .fs-tv-main .fs-tv-card, .fs-tv-main .fs-tv-ep-card');
  if (firstPrimary) { setFocus(firstPrimary); return; }
  var list = getCandidates(scope);
  if (list.length) setFocus(list[0]);
}

function findNext(cur, dir, list) {
  if (!list.length) return null;
  if (!cur) return list[0];
  var fr = cur.getBoundingClientRect();
  var fcx = fr.left + fr.width / 2;
  var fcy = fr.top + fr.height / 2;
  var best = null;
  var bestScore = Infinity;
  var isHoriz = dir === 'left' || dir === 'right';
  var fRow = cur.closest ? cur.closest('.fs-tv-row, .fs-tv-nav-links, .fs-tv-actions, .fs-tv-osd-controls, .fs-tv-detail-seasons, .fs-tv-search-bar') : null;

  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    if (c === cur) continue;
    var tr = c.getBoundingClientRect();
    var dx = (tr.left + tr.width / 2) - fcx;
    var dy = (tr.top + tr.height / 2) - fcy;
    var primary = 0;
    var ortho = 0;
    var ok = false;
    if (dir === 'right') { primary = dx; ortho = Math.abs(dy); ok = dx > 4; }
    else if (dir === 'left') { primary = -dx; ortho = Math.abs(dy); ok = dx < -4; }
    else if (dir === 'down') { primary = dy; ortho = Math.abs(dx); ok = dy > 4; }
    else if (dir === 'up') { primary = -dy; ortho = Math.abs(dx); ok = dy < -4; }
    if (!ok) continue;
    var sameRow = fRow && c.closest && c.closest('.fs-tv-row, .fs-tv-nav-links, .fs-tv-actions, .fs-tv-osd-controls, .fs-tv-detail-seasons, .fs-tv-search-bar') === fRow;
    var score = isHoriz ? (primary + ortho * 2.4 - (sameRow ? 220 : 0)) : (primary * 1.15 + ortho * 0.9);
    if (!isHoriz && sameRow && primary < 50) continue;
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

function handleBack() {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') {
    document.activeElement.blur();
    return;
  }
  if (app.player.drawerOpen) { closeSettingsDrawer(); return; }
  if (app.player.active) { closePlayer(); return; }
  if (app.view === 'detail' && app.viewStack.length) {
    app.view = app.viewStack.pop();
    updateNavActive();
    if (app.view === 'home') renderHome();
    else if (app.view === 'movies') renderCategory(app.movieShelves, 'MOVIES');
    else if (app.view === 'tv') renderCategory(app.tvShelves, 'TV SHOWS');
    else if (app.view === 'search') renderSearch();
    else if (app.view === 'watchlist') renderWatchlist();
    return;
  }
  if (app.view !== 'home') {
    navigateTo('home', true);
    return;
  }
  var now = Date.now();
  if (app.backExitArmedAt && now - app.backExitArmedAt < 3000) {
    app.backExitArmedAt = 0;
    try {
      if (window.tizen && window.tizen.application) {
        window.tizen.application.getCurrentApplication().exit();
        return;
      }
    } catch (e) {}
    showToast('Exiting FlyStream TV', 1400);
  } else {
    app.backExitArmedAt = now;
    showToast('Press Back again to exit', 2600);
  }
}

function onKeyDown(e) {
  var code = e.keyCode || e.which || 0;
  var key = e.key || '';

  /* Red shortcut -> Search / Voice */
  if ((code === 403 || key === 'ColorF0Red') && !app.player.active) {
    e.preventDefault(); e.stopPropagation();
    navigateTo('search', false);
    return;
  }

  /* Hardware Media Keys */
  if (code === 10252 || key === 'MediaPlayPause') { e.preventDefault(); e.stopPropagation(); togglePlayPause(); return; }
  if (code === 415 || key === 'MediaPlay') { e.preventDefault(); e.stopPropagation(); if (app.player.video) { var p = app.player.video.play(); if (p && p.catch) p.catch(function(){}); showToast('Play', 900); } return; }
  if (code === 19 || key === 'MediaPause') { e.preventDefault(); e.stopPropagation(); if (app.player.video) { app.player.video.pause(); showToast('Paused', 900); } return; }
  if (code === 417 || key === 'MediaFastForward') { e.preventDefault(); e.stopPropagation(); seekBy(10); return; }
  if (code === 412 || key === 'MediaRewind') { e.preventDefault(); e.stopPropagation(); seekBy(-10); return; }
  if (code === 413 || key === 'MediaStop') { e.preventDefault(); e.stopPropagation(); if (app.player.active) closePlayer(); return; }

  /* Back / Return */
  var typing = document.activeElement && document.activeElement.tagName === 'INPUT';
  if (code === 10009 || key === 'XF86Back' || key === 'Escape' || code === 27 || ((code === 8 || key === 'Backspace') && !typing)) {
    e.preventDefault(); e.stopPropagation();
    handleBack();
    return;
  }

  /* Allow typing inside Search input, escape down to result #1 */
  if (typing) {
    if (code === 40 || key === 'ArrowDown') {
      e.preventDefault(); e.stopPropagation();
      document.activeElement.blur();
      var firstRes = document.querySelector('#fs-tv-search-results .fs-tv-card');
      if (firstRes) setFocus(firstRes);
    }
    return;
  }

  var dir = null;
  if (code === 37 || key === 'ArrowLeft') dir = 'left';
  else if (code === 38 || key === 'ArrowUp') dir = 'up';
  else if (code === 39 || key === 'ArrowRight') dir = 'right';
  else if (code === 40 || key === 'ArrowDown') dir = 'down';
  var isEnter = (code === 13 || key === 'Enter');
  if (!dir && !isEnter) return;

  e.preventDefault(); e.stopPropagation();

  /* Player hidden-OSD direct controls */
  if (app.player.active && !app.player.drawerOpen && !app.player.osdVisible) {
    if (dir === 'left') { seekBy(-10); return; }
    if (dir === 'right') { seekBy(10); return; }
    if (isEnter) { togglePlayPause(); return; }
    showOsd(true);
    return;
  }

  if (app.player.active && !app.player.drawerOpen) {
    showOsd(false);
  }

  if (isEnter) {
    if (!app.focused) { focusDefault(); return; }
    if (app.focused.tagName === 'INPUT') {
      activateSearchVoice(app.focused);
      return;
    }
    app.focused.click();
    return;
  }

  var scope = getScopeEl();
  var list = getCandidates(scope);
  if (!list.length) return;
  if (!app.focused || !scope.contains(app.focused)) {
    setFocus(list[0]);
    return;
  }
  var next = findNext(app.focused, dir, list);
  if (next) setFocus(next);
}

/* ============================================================================
 * BOOT & AUDIT HOOK
 * ========================================================================== */
function boot() {
  if (app.booted) return;
  app.booted = true;
  registerTizenKeys();
  installPopupShield();
  injectStyles();
  buildShell();
  updateNavActive();
  renderHome();
  window.addEventListener('keydown', onKeyDown, true);
  setInterval(sweepClickjackOverlays, 3000);
  checkTurnstileStatus();
  loadHomeData();
}

function waitForReady() {
  if (isBotChallenge()) {
    setTimeout(waitForReady, 300);
    return;
  }
  boot();
}

window.__FLYSTREAM_TV__ = {
  version: '2.0.0',
  isChallenge: isBotChallenge,
  getState: function () {
    return {
      version: '2.0.0',
      booted: app.booted,
      view: app.view,
      blockedPopups: app.blockedPopups,
      removedOverlays: app.removedOverlays,
      watchlistCount: getWatchlist().length,
      continueCount: getContinueList().length,
      focusedText: app.focused ? String(app.focused.textContent || app.focused.getAttribute('placeholder') || '').trim().slice(0, 60) : null
    };
  },
  getPlayerState: function () {
    return {
      active: app.player.active,
      drawerOpen: app.player.drawerOpen,
      osdVisible: app.player.osdVisible,
      qualityChoice: app.player.qualityChoice,
      activeQualityLabel: app.player.activeQualityLabel,
      streamIndex: app.player.streamIndex,
      activeSubId: app.player.activeSubId,
      activeAudioIndex: app.player.activeAudioIndex,
      videoSrc: app.player.video ? (app.player.video.getAttribute('src') || '') : '',
      capLevelToPlayerSize: app.player.hls && app.player.hls.config ? app.player.hls.config.capLevelToPlayerSize : null
    };
  },
  getFocused: function () { return app.focused; },
  openView: function (v) { navigateTo(v, false); },
  openDetail: openDetail,
  startPlayback: startPlayback
};

waitForReady();
})();
