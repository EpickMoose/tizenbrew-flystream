/* FlyStream TV v2.2.0 - Warm Matte Editorial 10-Foot 4K Cinema UI
 * Strict ES5 (Acorn ecmaVersion: 5 verified). Chrome-85-safe CSS only.
 * Real bundled hls.js 1.5.18 MSE, JFIF disguise stripper, WebVTT cues, wake recovery.
 */

if (window.top !== window) {
  return;
}
(function () {
  var h = String((window.location && window.location.hostname) || '').toLowerCase();
  if (h && !/(?:^|\.)flystream\.net$/i.test(h) && h !== '127.0.0.1' && h !== 'localhost') {
    window.__FLYSTREAM_TV_SKIPPED_HOST__ = h;
  }
})();
if (window.__FLYSTREAM_TV_SKIPPED_HOST__) {
  return;
}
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
          if (!search.global) throw new TypeError('replaceAll called with non-global RegExp');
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
 * CONSTANTS, SVG ICON LIBRARY & STATE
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
var TIZEN_KEYS = ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaFastForward', 'MediaRewind', 'MediaStop', 'ColorF0Red', 'ColorF3Blue'];

var ICONS = {
  play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
  plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M5 12l5 5L20 7"/></svg>',
  info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-linecap="square"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4" stroke-linecap="square"/></svg>',
  mic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1-2 3.4-.2-.1a1.6 1.6 0 0 0-1.9.3l-.1.1h-4l-.1-.1a1.6 1.6 0 0 0-1.9-.3l-.2.1-2-3.4.1-.1a1.6 1.6 0 0 0 .3-1.8V15l-.1-.2a1.6 1.6 0 0 0-1.6-1H4V10h.3a1.6 1.6 0 0 0 1.6-1l.1-.2V9a1.6 1.6 0 0 0-.3-1.8l-.1-.1 2-3.4.2.1a1.6 1.6 0 0 0 1.9-.3l.1-.1h4l.1.1a1.6 1.6 0 0 0 1.9.3l.2-.1 2 3.4-.1.1a1.6 1.6 0 0 0-.3 1.8V9l.1.2a1.6 1.6 0 0 0 1.6 1H20v3.8h-.3a1.6 1.6 0 0 0-1.6 1l-.1.2z"/></svg>',
  refresh: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M20 12a8 8 0 1 1-2.3-5.6L20 9"/><path d="M20 4v5h-5"/></svg>',
  external: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M14 4h6v6M20 4L10 14M18 14v6H4V6h6"/></svg>',
  rewind: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M11 19l-8-7 8-7v14zM21 19l-8-7 8-7v14z"/></svg>',
  forward: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M13 5l8 7-8 7V5zM3 5l8 7-8 7V5z"/></svg>',
  next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M5 5l10 7-10 7V5zM18 5v14"/></svg>'
};

var app = {
  booted: false,
  nativeMode: false,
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
  loadingState: 'idle', /* idle | loading | verifying | ready | fallback | error */
  statusMessage: 'Preparing screening room...',
  lastHttpStatus: 0,
  lastError: '',
  reverifyPromise: null,
  domObserver: null,
  domObserverTimer: null,
  turnstileObserver: null,
  turnstileActive: false,
  categoryTimers: {},
  detailRequestId: 0,
  seasonRequestId: 0,
  sweepTimer: null,
  recoveryTimer: null,
  blockedPopups: 0,
  removedOverlays: 0,
  voiceRec: null,
  hiddenAt: 0,
  lastDirKeyAt: 0,
  blueResetCount: 0,
  blueResetAt: 0,
  player: {
    active: false,
    sessionToken: 0,
    sessionId: '',
    item: null,
    season: null,
    episode: null,
    episodes: [],
    streams: [],
    streamIndex: 0,
    failedStreams: {},
    loadingStream: false,
    errorActive: false,
    errorMessage: '',
    mediaErrorRecovered: false,
    videoMetaHandler: null,
    videoErrorHandler: null,
    subtitles: [],
    activeSubId: 'off',
    vttCues: [],
    activeCueText: '',
    audioTracks: [],
    activeAudioIndex: 0,
    qualityChoice: 'auto',
    activeQualityLabel: 'Auto',
    osdVisible: false,
    osdTimer: null,
    drawerOpen: false,
    saveTimer: null,
    heartbeatTimer: null,
    hls: null,
    video: null,
    lastSeekAt: 0,
    seekBurst: 0,
    pendingSeek: 0
  }
};

/* ============================================================================
 * MODULE B: HELPERS, SVG BUILDER, PERSISTENCE & SESSION HANDSHAKE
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

function makeIcon(name) {
  var span = el('span', 'fs-tv-ico');
  span.innerHTML = ICONS[name] || '';
  span.setAttribute('aria-hidden', 'true');
  return span;
}

function makeButton(className, iconName, label, onClick) {
  var btn = el('button', className);
  btn.type = 'button';
  btn.setAttribute('data-nav', '1');
  if (iconName) btn.appendChild(makeIcon(iconName));
  if (label) btn.appendChild(el('span', 'fs-tv-btn-label', label));
  if (typeof onClick === 'function') btn.addEventListener('click', onClick);
  return btn;
}

function readJsonStore(key, fallback) {
  try {
    var raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) || fallback) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJsonStore(key, val) {
  try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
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
      mediaType: item.mediaType, id: item.id, name: item.name,
      posterPath: item.posterPath || null, backdropPath: item.backdropPath || null,
      year: item.year || '', vote: item.vote || null, overview: item.overview || ''
    });
    if (list.length > 100) list.length = 100;
    added = true;
    showToast('Saved to My List', 1400);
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
    if (list[i].mediaType + ':' + list[i].id === k) list.splice(i, 1);
  }
  list.unshift({
    mediaType: item.mediaType, id: item.id, name: item.name,
    posterPath: item.posterPath || null, backdropPath: item.backdropPath || null,
    year: item.year || '', vote: item.vote || null,
    season: item.mediaType === 'tv' ? (season || 1) : null,
    episode: item.mediaType === 'tv' ? (episode || 1) : null,
    position: Math.floor(position), duration: Math.floor(dur), updatedAt: Date.now()
  });
  if (list.length > 40) list.length = 40;
  writeJsonStore(STORE_CONTINUE, list);
}

function imgUrl(path, size) {
  if (!path) return '';
  var s = String(path);
  if (s.indexOf('http://') === 0 || s.indexOf('https://') === 0 || s.indexOf('data:') === 0 || s.indexOf('/api/tmdb-image/') === 0) return s;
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

function plural(n, word) {
  return String(n) + ' ' + word + (n === 1 ? '' : 's');
}

function showToast(text, ms) {
  try {
    var toast = getEl(TOAST_ID);
    if (!toast) {
      toast = el('div', 'fs-tv-toast');
      toast.id = TOAST_ID;
      document.body.appendChild(toast);
    }
    if (app.player.active) toast.classList.add('is-player-toast');
    else toast.classList.remove('is-player-toast');
    toast.textContent = text;
    toast.classList.add('is-visible');
    if (app.toastTimer) clearTimeout(app.toastTimer);
    app.toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, ms || 1800);
  } catch (e) {}
}

function hasTurnstileToken(tc) {
  if (!tc || !tc.querySelector) return false;
  var inp = tc.querySelector('input[name="cf-turnstile-response"]');
  return !!(inp && String(inp.value || '').trim().length > 10);
}

function hasTurnstileWidget(tc) {
  if (!tc || !tc.querySelector) return false;
  if (hasTurnstileToken(tc)) return false;
  if (tc.querySelector('.cf-turnstile, iframe[src*="challenges.cloudflare.com"]')) return true;
  if (tc.classList && tc.classList.contains('fs-tv-turnstile-live')) return false;
  try {
    var r = tc.getBoundingClientRect();
    var st = window.getComputedStyle(tc);
    if (r.width > 40 && r.height > 40 && st.display !== 'none' && st.visibility !== 'hidden' && Number(st.opacity) > 0.1) {
      return true;
    }
  } catch (e) {}
  return false;
}

function retryAfterTurnstile() {
  if (app.player.active && (!app.player.streams.length || app.player.errorActive)) {
    startPlayback(app.player.item, app.player.season, app.player.episode, app.player.pendingSeek);
  } else if (!app.homeShelves.length) {
    loadHomeData(true);
  } else if (app.view === 'movies' && !app.movieShelves.length) {
    loadMoviesData();
  } else if (app.view === 'tv' && !app.tvShelves.length) {
    loadTvData();
  }
}

function setTurnstileVisible(visible) {
  var tc = document.getElementById('turnstile-container');
  var banner = getEl('fs-tv-turnstile-banner');
  app.turnstileActive = !!visible;
  if (visible) {
    if (tc) {
      tc.classList.add('fs-tv-turnstile-live');
      tc.removeAttribute('aria-hidden');
      tc.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:2147483647;width:auto;height:auto;min-width:340px;min-height:90px;overflow:visible;background:#1C1B18;border:2px solid #D9A441;padding:24px;border-radius:4px;opacity:1;pointer-events:auto;';
    }
    if (!banner && document.body) {
      banner = el('div', 'fs-tv-turnstile-banner');
      banner.id = 'fs-tv-turnstile-banner';
      var tWrap = el('div', 'fs-tv-turnstile-text');
      tWrap.appendChild(el('div', 'fs-tv-turnstile-eyebrow', 'BROWSER CHECK'));
      tWrap.appendChild(el('div', '', 'Complete browser check with SmartThings cursor or USB mouse, then select Retry Now'));
      banner.appendChild(tWrap);
      var retryBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'refresh', 'Retry Now', function () {
        setTurnstileVisible(false);
        retryAfterTurnstile();
      });
      retryBtn.style.marginRight = '0';
      banner.appendChild(retryBtn);
      document.body.appendChild(banner);
    }
  } else {
    if (tc) {
      tc.classList.remove('fs-tv-turnstile-live');
      tc.setAttribute('aria-hidden', 'true');
      tc.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    }
    if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
    if (app.booted && !app.player.active) focusDefault();
  }
}

function watchTurnstileContainer() {
  var tc = document.getElementById('turnstile-container');
  if (!tc || !window.MutationObserver) return;
  if (app.turnstileObserver) return;
  function evaluateTurnstile() {
    if (hasTurnstileWidget(tc)) {
      if (!app.turnstileActive) setTurnstileVisible(true);
    } else if (app.turnstileActive && !app.reverifyPromise) {
      if (hasTurnstileToken(tc) || !tc.querySelector('.cf-turnstile, iframe[src*="challenges.cloudflare.com"]')) {
        setTurnstileVisible(false);
        retryAfterTurnstile();
      }
    }
  }
  app.turnstileObserver = new MutationObserver(evaluateTurnstile);
  app.turnstileObserver.observe(tc, { attributes: true, childList: true, subtree: true });
  evaluateTurnstile();
}

function runTurnstileReverify() {
  if (app.reverifyPromise) return app.reverifyPromise;
  if (typeof window.TurnstileReverify !== 'function') {
    return Promise.resolve(false);
  }
  app.loadingState = 'verifying';
  app.statusMessage = 'Verifying FlyStream session...';
  updateLoadingStatusText();
  setTurnstileVisible(true);

  app.reverifyPromise = Promise.resolve().then(function () {
    return window.TurnstileReverify();
  }).then(function (ok) {
    app.reverifyPromise = null;
    setTurnstileVisible(false);
    return !!ok;
  }).catch(function () {
    app.reverifyPromise = null;
    setTurnstileVisible(false);
    return false;
  });
  return app.reverifyPromise;
}

function rawFetchJson(url, timeoutMs) {
  var ctrl = typeof window.AbortController === 'function' ? new window.AbortController() : null;
  var timer = null;
  if (ctrl) {
    timer = setTimeout(function () {
      try { ctrl.abort(); } catch (e) {}
    }, timeoutMs || 8000);
  }
  var opts = {
    method: 'GET',
    credentials: 'include',
    headers: { 'Accept': 'application/json' }
  };
  if (ctrl) opts.signal = ctrl.signal;

  return window.fetch(url, opts).then(function (res) {
    if (timer) clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, status: res.status, data: null, error: 'HTTP ' + res.status };
    }
    var ct = String((res.headers && typeof res.headers.get === 'function' && res.headers.get('content-type')) || '').toLowerCase();
    if (ct.indexOf('text/html') !== -1) {
      return { ok: false, status: 403, data: null, error: 'HTML challenge response' };
    }
    return res.json().then(function (data) {
      return { ok: true, status: res.status, data: data, error: '' };
    }).catch(function () {
      return { ok: false, status: res.status || 0, data: null, error: 'Invalid JSON response' };
    });
  }).catch(function (err) {
    if (timer) clearTimeout(timer);
    var msg = err && err.name === 'AbortError' ? 'Timeout after 8s' : (err && err.message ? err.message : 'Network error');
    return { ok: false, status: 0, data: null, error: msg };
  });
}

function apiFetch(path, params, allowReverify, timeoutMs) {
  var url = path + qs(params);
  var tMs = timeoutMs || 10000;
  return rawFetchJson(url, tMs).then(function (res) {
    app.lastHttpStatus = res.status;
    if (!res.ok) app.lastError = res.error;
    if (res.status === 403 && allowReverify !== false && typeof window.TurnstileReverify === 'function') {
      return runTurnstileReverify().then(function (verified) {
        if (verified) return rawFetchJson(url, tMs);
        return res;
      });
    }
    return res;
  });
}

function titleFrom(raw, fallbackType) {
  if (!raw) return null;
  var mt = raw.media_type || fallbackType;
  if (mt !== 'movie' && mt !== 'tv') return null;
  var name = raw.title || raw.name;
  if (!raw.id || !name) return null;
  var dt = raw.release_date || raw.first_air_date || '';
  var gIds = [];
  if (Array.isArray(raw.genre_ids)) {
    gIds = raw.genre_ids.slice();
  } else if (Array.isArray(raw.genres)) {
    for (var gi = 0; gi < raw.genres.length; gi++) {
      if (raw.genres[gi] && raw.genres[gi].id) gIds.push(raw.genres[gi].id);
    }
  }
  return {
    mediaType: mt,
    id: raw.id,
    name: name,
    posterPath: raw.poster_path || null,
    backdropPath: raw.backdrop_path || null,
    overview: raw.overview || '',
    year: dt.length >= 4 ? dt.slice(0, 4) : '',
    date: dt || '',
    vote: (raw.vote_average && raw.vote_average > 0) ? Number(raw.vote_average).toFixed(1) : null,
    genreIds: gIds,
    originalLanguage: raw.original_language || null,
    originalName: raw.original_title || raw.original_name || null,
    originCountry: Array.isArray(raw.origin_country) ? raw.origin_country.slice() : []
  };
}

function isAnimeTitle(item) {
  if (!item) return false;
  var g = item.genreIds || [];
  var hasAnim = g.indexOf(16) !== -1;
  if (!hasAnim) return false;
  var oc = item.originCountry || [];
  return item.originalLanguage === 'ja' || oc.indexOf('JP') !== -1;
}

function b64uJson(obj) {
  try {
    var jsonStr = JSON.stringify(obj);
    var utf8 = unescape(encodeURIComponent(jsonStr));
    return window.btoa(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (e) {
    return '';
  }
}

function opaqueStreamId(st) {
  if (!st) return '';
  if (st.playbackId && /^[a-f0-9]{32}$/i.test(String(st.playbackId))) return String(st.playbackId);
  var m = /\/(?:remux|hls|play|edge-hls|edge-play|a-play|source-hls|flypass-hls)\/([a-z0-9_-]+)(?:\/|\?|$)/i.exec(String(st.url || ''));
  return m ? m[1] : '';
}

function makeHexId(byteLen) {
  var len = byteLen || 16;
  var out = '';
  try {
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      var arr = new Uint8Array(len);
      window.crypto.getRandomValues(arr);
      for (var i = 0; i < len; i++) {
        var h = arr[i].toString(16);
        out += h.length === 1 ? '0' + h : h;
      }
      return out;
    }
  } catch (e) {}
  for (var j = 0; j < len * 2; j++) out += Math.floor(Math.random() * 16).toString(16);
  return out;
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

function harvestDomTitles() {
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
    var src = img ? (img.getAttribute('src') || img.getAttribute('data-src')) : null;
    items.push({
      mediaType: m[1],
      id: Number(m[2]),
      name: titleEl ? String(titleEl.textContent || '').trim() : ('Title ' + m[2]),
      posterPath: src,
      backdropPath: src,
      year: '',
      vote: null,
      overview: ''
    });
  }
  return items;
}

/* ============================================================================
 * MODULE C: HARDWARE KEYS, POPUP SHIELD & EDITORIAL CHROME-85 CSS
 * ========================================================================== */
function registerTizenKeys() {
  try {
    if (window.tizen && window.tizen.tvinputdevice) {
      var dev = window.tizen.tvinputdevice;
      function registerIndividually() {
        if (typeof dev.registerKey !== 'function') return;
        for (var i = 0; i < TIZEN_KEYS.length; i++) {
          try { dev.registerKey(TIZEN_KEYS[i]); } catch (eKey) {}
        }
      }
      if (typeof dev.registerKeyBatch === 'function') {
        try {
          dev.registerKeyBatch(TIZEN_KEYS, function () {}, registerIndividually);
        } catch (eBatch) {
          registerIndividually();
        }
      } else {
        registerIndividually();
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
        if (!isAllowedPopup(url)) { app.blockedPopups += 1; return null; }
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
      if (node.id === 'fs-app' || node.id === ROOT_ID || node.id === TOAST_ID || node.id === 'turnstile-container') continue;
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
  var css = [
    'html, body { background: #121210 !important; color: #F2EDE4 !important; margin: 0 !important; padding: 0 !important; width: 100% !important; height: 100% !important; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif !important; }',
    'body.fs-tv-active { overflow: hidden !important; }',
    'body.fs-tv-active #fs-app, body.fs-tv-active aside.welcome, body.fs-tv-active div.banner.info, body.fs-tv-active #fs-lang-fab { position: fixed !important; left: -99999px !important; top: 0 !important; width: 1px !important; height: 1px !important; overflow: hidden !important; visibility: hidden !important; pointer-events: none !important; }',
    'html.season-fx::before, html.season-fx::after { display: none !important; animation: none !important; }',
    '#' + ROOT_ID + ' { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 2147483000; background: #121210; color: #F2EDE4; display: flex; flex-direction: column; overflow: hidden; outline: none; }',
    '#' + ROOT_ID + '.is-hidden { display: none !important; }',
    /* Top Navigation Bar */
    '.fs-tv-nav { height: 76px; flex: 0 0 76px; display: flex; flex-direction: row; align-items: center; justify-content: space-between; padding: 0 72px; background: #121210; border-bottom: 1px solid rgba(242,237,228,0.11); z-index: 10; }',
    '.fs-tv-brand { font-family: Georgia, "Times New Roman", serif; font-size: 26px; font-weight: 700; letter-spacing: 0.16em; color: #F2EDE4; text-transform: uppercase; }',
    '.fs-tv-brand span { color: #D9A441; }',
    '.fs-tv-nav-links { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-nav-btn { background: transparent; color: #9C968B; border: 1px solid transparent; border-bottom: 2px solid transparent; border-radius: 4px; padding: 10px 18px; margin-left: 16px; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 18px; font-weight: 600; letter-spacing: 0.03em; cursor: pointer; display: inline-flex; align-items: center; transition: color 160ms cubic-bezier(0.22,1,0.36,1), border-color 160ms cubic-bezier(0.22,1,0.36,1); }',
    '.fs-tv-nav-btn.is-active { color: #F2EDE4; border-bottom-color: #D9A441; }',
    '.fs-tv-ico { display: inline-flex; align-items: center; justify-content: center; margin-right: 10px; line-height: 0; }',
    '.fs-tv-btn-label { display: inline-block; }',
    /* Main Scroll Canvas */
    '.fs-tv-main { flex: 1 1 auto; overflow-y: auto; overflow-x: hidden; position: relative; padding-bottom: 72px; }',
    '.fs-tv-main::-webkit-scrollbar { display: none; }',
    /* Editorial Asymmetric Hero */
    '.fs-tv-hero { position: relative; width: 100%; height: 500px; overflow: hidden; background: #1C1B18; border-bottom: 1px solid rgba(242,237,228,0.10); }',
    '.fs-tv-hero-img { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.72; }',
    '.fs-tv-hero-scrim { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: linear-gradient(90deg, #121210 0%, rgba(18,18,16,0.94) 36%, rgba(18,18,16,0.22) 100%), linear-gradient(0deg, #121210 0%, rgba(18,18,16,0.30) 40%, rgba(18,18,16,0.0) 100%); }',
    '.fs-tv-hero-content { position: relative; z-index: 2; padding: 78px 72px 0 72px; max-width: 760px; }',
    '.fs-tv-eyebrow { font-family: Consolas, "Courier New", monospace; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #D9A441; margin-bottom: 16px; }',
    '.fs-tv-hero-title { font-family: Georgia, "Times New Roman", serif; font-size: 64px; font-weight: 700; line-height: 1.04; letter-spacing: -0.025em; color: #F2EDE4; margin: 0 0 18px 0; }',
    '.fs-tv-hero-meta { font-family: Consolas, "Courier New", monospace; font-variant-numeric: tabular-nums; font-size: 16px; color: #9C968B; margin-bottom: 20px; }',
    '.fs-tv-hero-meta span { margin-right: 22px; }',
    '.fs-tv-rating { color: #D9A441; font-weight: 700; }',
    '.fs-tv-hero-desc { font-size: 20px; line-height: 1.55; color: #D8D2C6; margin: 0 0 32px 0; max-width: 56ch; max-height: 94px; overflow: hidden; }',
    '.fs-tv-actions { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-btn { border: 1px solid rgba(242,237,228,0.22); border-radius: 4px; padding: 14px 26px; margin-right: 16px; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 19px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transform: translate3d(0,0,0); transition: transform 160ms cubic-bezier(0.22,1,0.36,1), background 160ms cubic-bezier(0.22,1,0.36,1); }',
    '.fs-tv-btn-primary { background: #D9A441; color: #121210; border-color: #D9A441; }',
    '.fs-tv-btn-secondary { background: #1C1B18; color: #F2EDE4; }',
    /* Shelves & Hairline Dividers */
    '.fs-tv-shelf { padding: 34px 0 12px 0; border-bottom: 1px solid rgba(242,237,228,0.08); }',
    '.fs-tv-shelf-head { display: flex; flex-direction: row; align-items: baseline; justify-content: space-between; padding: 0 72px 14px 72px; }',
    '.fs-tv-shelf-title { font-family: Georgia, "Times New Roman", serif; font-size: 28px; font-weight: 700; letter-spacing: -0.015em; color: #F2EDE4; margin: 0; }',
    '.fs-tv-shelf-count { font-family: Consolas, "Courier New", monospace; font-variant-numeric: tabular-nums; font-size: 13px; letter-spacing: 0.12em; text-transform: uppercase; color: #9C968B; }',
    '.fs-tv-row { display: flex; flex-direction: row; overflow-x: auto; padding: 8px 72px 24px 72px; }',
    '.fs-tv-row::-webkit-scrollbar { display: none; }',
    /* Editorial Borderless Poster Cards */
    '.fs-tv-card { flex: 0 0 212px; width: 212px; margin-right: 24px; background: transparent; border: 1px solid transparent; border-radius: 4px; cursor: pointer; transform: translate3d(0,0,0); transition: transform 160ms cubic-bezier(0.22,1,0.36,1); text-align: left; padding: 0; color: #F2EDE4; }',
    '.fs-tv-card-art { position: relative; width: 212px; height: 318px; background: #1C1B18; border: 1px solid rgba(242,237,228,0.12); border-radius: 4px; overflow: hidden; }',
    '.fs-tv-card-art img { width: 100%; height: 100%; object-fit: cover; display: block; }',
    '.fs-tv-card-fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; padding: 18px; text-align: center; font-family: Georgia, "Times New Roman", serif; font-size: 22px; font-weight: 700; color: #9C968B; background: #1C1B18; box-sizing: border-box; }',
    '.fs-tv-badge { position: absolute; top: 10px; left: 10px; background: rgba(18,18,16,0.92); color: #D9A441; border: 1px solid rgba(217,164,65,0.55); border-radius: 4px; padding: 3px 8px; font-family: Consolas, "Courier New", monospace; font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 700; }',
    '.fs-tv-progress-track { position: absolute; left: 0; right: 0; bottom: 0; height: 5px; background: rgba(242,237,228,0.24); }',
    '.fs-tv-progress-fill { height: 5px; background: #D9A441; }',
    '.fs-tv-card-body { padding: 10px 6px 8px 6px; }',
    '.fs-tv-card-title { font-size: 17px; font-weight: 600; color: #F2EDE4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 4px; }',
    '.fs-tv-card-meta { font-family: Consolas, "Courier New", monospace; font-variant-numeric: tabular-nums; font-size: 13px; color: #9C968B; }',
    /* Grid & Search */
    '.fs-tv-grid { display: flex; flex-direction: row; flex-wrap: wrap; padding: 16px 72px 40px 72px; }',
    '.fs-tv-grid .fs-tv-card { margin-bottom: 28px; }',
    '.fs-tv-search-bar { padding: 40px 72px 20px 72px; display: flex; flex-direction: row; align-items: center; border-bottom: 1px solid rgba(242,237,228,0.10); }',
    '.fs-tv-search-input { flex: 1 1 auto; max-width: 860px; height: 64px; border-radius: 4px; border: 1px solid rgba(242,237,228,0.24); background: #1C1B18; color: #F2EDE4; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 24px; padding: 0 22px; margin-right: 16px; outline: none; box-sizing: border-box; }',
    /* Detail Seasons & Episodes */
    '.fs-tv-detail-seasons { display: flex; flex-direction: row; flex-wrap: wrap; padding: 12px 72px 18px 72px; }',
    '.fs-tv-season-tab { background: #1C1B18; color: #9C968B; border: 1px solid rgba(242,237,228,0.14); border-radius: 4px; padding: 10px 22px; margin-right: 12px; margin-bottom: 10px; font-size: 17px; font-weight: 600; cursor: pointer; }',
    '.fs-tv-season-tab.is-active { background: #D9A441; color: #121210; border-color: #D9A441; }',
    '.fs-tv-ep-card { flex: 0 0 340px; width: 340px; margin-right: 24px; background: transparent; border: 1px solid transparent; border-radius: 4px; cursor: pointer; text-align: left; padding: 0; color: #F2EDE4; }',
    '.fs-tv-ep-art { position: relative; width: 340px; height: 191px; background: #1C1B18; border: 1px solid rgba(242,237,228,0.12); border-radius: 4px; overflow: hidden; }',
    '.fs-tv-ep-art img { width: 100%; height: 100%; object-fit: cover; display: block; }',
    '.fs-tv-ep-body { padding: 10px 2px 4px 2px; }',
    '.fs-tv-ep-title { font-size: 18px; font-weight: 600; color: #F2EDE4; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.fs-tv-ep-desc { font-size: 14px; color: #9C968B; line-height: 1.45; max-height: 42px; overflow: hidden; }',
    /* Loading & Recovery Panel */
    '.fs-tv-state-panel { margin: 80px 72px; padding: 48px 56px; max-width: 780px; background: #1C1B18; border: 1px solid rgba(242,237,228,0.14); border-radius: 4px; }',
    '.fs-tv-state-title { font-family: Georgia, "Times New Roman", serif; font-size: 40px; font-weight: 700; color: #F2EDE4; margin: 0 0 14px 0; }',
    '.fs-tv-state-desc { font-size: 20px; line-height: 1.55; color: #B9B2A6; margin: 0 0 12px 0; max-width: 58ch; }',
    '.fs-tv-state-code { font-family: Consolas, "Courier New", monospace; font-size: 14px; color: #D9A441; margin: 0 0 28px 0; }',
    '.fs-tv-empty { padding: 60px 72px; font-size: 22px; color: #9C968B; }',
    /* Player & Settings Drawer */
    '.fs-tv-player { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 2147483500; background: #000000; display: flex; align-items: center; justify-content: center; }',
    '.fs-tv-player video { width: 100%; height: 100%; object-fit: contain; background: #000000; }',
    '.fs-tv-captions { position: fixed; left: 10%; right: 10%; bottom: 130px; text-align: center; font-size: 34px; font-weight: 600; color: #F2EDE4; text-shadow: 0 2px 6px rgba(0,0,0,0.95); pointer-events: none; z-index: 2147483520; }',
    '.fs-tv-captions span { display: inline-block; background: rgba(18,18,16,0.84); padding: 6px 20px; border-radius: 4px; line-height: 1.35; }',
    '.fs-tv-osd-top { position: fixed; top: 0; left: 0; right: 0; padding: 36px 72px; background: linear-gradient(180deg, rgba(18,18,16,0.92) 0%, rgba(18,18,16,0) 100%); display: flex; flex-direction: row; justify-content: space-between; align-items: center; z-index: 2147483530; transition: opacity 180ms ease; }',
    '.fs-tv-osd-top.has-drawer { right: 480px; }',
    '.fs-tv-osd-title { font-family: Georgia, "Times New Roman", serif; font-size: 34px; font-weight: 700; color: #F2EDE4; }',
    '.fs-tv-osd-sub { font-family: Consolas, "Courier New", monospace; font-size: 16px; color: #9C968B; margin-top: 4px; }',
    '.fs-tv-osd-badges { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-pill { background: #1C1B18; color: #D9A441; border: 1px solid rgba(217,164,65,0.65); border-radius: 4px; padding: 6px 14px; font-family: Consolas, "Courier New", monospace; font-size: 14px; font-weight: 700; letter-spacing: 0.08em; margin-left: 12px; }',
    '.fs-tv-osd-bottom { position: fixed; bottom: 0; left: 0; right: 0; padding: 28px 72px 42px 72px; background: linear-gradient(0deg, rgba(18,18,16,0.95) 0%, rgba(18,18,16,0) 100%); z-index: 2147483530; transition: opacity 180ms ease; }',
    '.fs-tv-seekbar { width: 100%; height: 6px; border-radius: 3px; background: rgba(242,237,228,0.22); margin-bottom: 18px; overflow: hidden; }',
    '.fs-tv-seekfill { height: 6px; background: #D9A441; width: 0%; }',
    '.fs-tv-osd-row { display: flex; flex-direction: row; justify-content: space-between; align-items: center; }',
    '.fs-tv-osd-controls { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-osd-btn { background: #1C1B18; color: #F2EDE4; border: 1px solid rgba(242,237,228,0.20); border-radius: 4px; padding: 12px 22px; margin-right: 12px; font-size: 18px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; }',
    '.fs-tv-time { font-family: Consolas, "Courier New", monospace; font-variant-numeric: tabular-nums; font-size: 20px; color: #D8D2C6; }',
    '.fs-tv-osd-hidden { opacity: 0 !important; pointer-events: none !important; }',
    '.fs-tv-drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 480px; background: #1C1B18; border-left: 1px solid rgba(242,237,228,0.16); z-index: 2147483560; padding: 40px 36px; overflow-y: auto; box-sizing: border-box; }',
    '.fs-tv-drawer h2 { font-family: Georgia, "Times New Roman", serif; font-size: 30px; margin: 0 0 24px 0; color: #F2EDE4; }',
    '.fs-tv-drawer-sec { font-family: Consolas, "Courier New", monospace; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #D9A441; margin: 22px 0 10px 0; }',
    '.fs-tv-drawer-opt { display: block; width: 100%; text-align: left; background: #252420; color: #D8D2C6; border: 1px solid rgba(242,237,228,0.08); border-radius: 4px; padding: 13px 16px; margin-bottom: 8px; font-size: 18px; font-weight: 600; cursor: pointer; }',
    '.fs-tv-drawer-opt.is-active { background: #121210; border-color: #D9A441; color: #F2EDE4; border-left: 4px solid #D9A441; }',
    /* Crisp Non-Neon TV Focus Ring */
    '.' + FOCUS_CLASS + ' { outline: 3px solid #F2EDE4 !important; outline-offset: 2px !important; border-color: #D9A441 !important; transform: translate3d(0,0,0) scale(1.035) !important; position: relative !important; z-index: 30 !important; }',
    '.fs-tv-hero-detail { height: 430px; }',
    '.fs-tv-toast { position: fixed; left: 50%; bottom: 48px; transform: translateX(-50%); background: #1C1B18; color: #F2EDE4; border: 1px solid #D9A441; border-radius: 4px; padding: 12px 26px; font-size: 19px; font-weight: 600; z-index: 2147483640; pointer-events: none; opacity: 0; transition: opacity 160ms ease; white-space: nowrap; }',
    '.fs-tv-toast.is-player-toast { bottom: 132px; }',
    '.fs-tv-toast.is-visible { opacity: 1; }',
    '.fs-tv-native-return { position: fixed; top: 18px; right: 24px; z-index: 2147483635; background: #D9A441; color: #121210; border: 1px solid #F2EDE4; border-radius: 4px; padding: 10px 18px; font-size: 16px; font-weight: 700; cursor: pointer; }',
    '.fs-tv-turnstile-banner { position: fixed; top: 36px; left: 50%; transform: translateX(-50%); z-index: 2147483646; background: #1C1B18; border: 1px solid #D9A441; border-radius: 4px; padding: 18px 28px; display: flex; flex-direction: row; align-items: center; color: #F2EDE4; }',
    '.fs-tv-turnstile-text { font-size: 19px; font-weight: 600; margin-right: 20px; }',
    '.fs-tv-turnstile-eyebrow { font-family: Consolas, "Courier New", monospace; font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #D9A441; margin-bottom: 4px; }',
    '#turnstile-container.fs-tv-turnstile-live { position: fixed !important; top: 50% !important; left: 50% !important; transform: translate(-50%, -50%) !important; z-index: 2147483647 !important; width: auto !important; height: auto !important; min-width: 340px !important; min-height: 90px !important; overflow: visible !important; opacity: 1 !important; pointer-events: auto !important; background: #1C1B18 !important; border: 2px solid #D9A441 !important; border-radius: 4px !important; padding: 24px !important; }',
    '#turnstile-container.fs-tv-turnstile-live .cf-turnstile, #turnstile-container.fs-tv-turnstile-live iframe { pointer-events: auto !important; position: relative !important; z-index: 2147483647 !important; }',
    '.fs-tv-player-status { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 2147483550; background: #1C1B18; border: 1px solid rgba(242,237,228,0.18); border-radius: 4px; padding: 36px 44px; min-width: 520px; max-width: 720px; text-align: left; }',
    '.fs-tv-player-status.is-hidden { display: none !important; }'
  ].join('\n');

  var style = document.createElement('style');
  style.id = STYLE_ID;
  style.type = 'text/css';
  style.appendChild(document.createTextNode(css));
  (document.head || document.documentElement).appendChild(style);
}

/* ============================================================================
 * MODULE D: EDITORIAL UI SHELL & VIEWS
 * ========================================================================== */
function buildShell() {
  var root = getEl(ROOT_ID);
  if (root) return root;
  root = el('div');
  root.id = ROOT_ID;
  root.tabIndex = -1;

  var nav = el('header', 'fs-tv-nav');
  nav.id = 'fs-tv-nav';
  var brand = el('div', 'fs-tv-brand');
  brand.appendChild(document.createTextNode('FLY'));
  brand.appendChild(el('span', '', 'STREAM'));
  nav.appendChild(brand);

  var links = el('nav', 'fs-tv-nav-links');
  links.setAttribute('aria-label', 'Primary');
  var navItems = [
    { id: 'home', label: 'Home', icon: null },
    { id: 'movies', label: 'Movies', icon: null },
    { id: 'tv', label: 'TV Shows', icon: null },
    { id: 'search', label: 'Search', icon: 'search' },
    { id: 'watchlist', label: 'My List', icon: null }
  ];
  for (var i = 0; i < navItems.length; i++) {
    (function (item) {
      var btn = makeButton('fs-tv-nav-btn', item.icon, item.label, function () {
        navigateTo(item.id, true);
      });
      btn.setAttribute('data-view', item.id);
      links.appendChild(btn);
    })(navItems[i]);
  }
  nav.appendChild(links);

  var main = el('main', 'fs-tv-main');
  main.id = 'fs-tv-main';

  root.appendChild(nav);
  root.appendChild(main);
  document.body.appendChild(root);
  document.body.classList.add('fs-tv-active');
  try { window.focus(); root.focus(); } catch (e) {}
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

function toggleNativeSiteView(enableNative) {
  app.nativeMode = !!enableNative;
  var root = getEl(ROOT_ID);
  var ret = getEl('fs-tv-native-return');
  if (app.nativeMode) {
    document.body.classList.remove('fs-tv-active');
    if (root) root.classList.add('is-hidden');
    if (!ret) {
      ret = makeButton('fs-tv-native-return', 'refresh', 'TV UI', function () {
        toggleNativeSiteView(false);
      });
      ret.id = 'fs-tv-native-return';
      document.body.appendChild(ret);
    }
    showToast('Native FlyStream view active', 1800);
  } else {
    document.body.classList.add('fs-tv-active');
    if (root) root.classList.remove('is-hidden');
    if (ret && ret.parentNode) ret.parentNode.removeChild(ret);
    focusDefault();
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
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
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
    art.appendChild(el('div', 'fs-tv-badge', item.vote));
  }

  var body = el('div', 'fs-tv-card-body');
  body.appendChild(el('div', 'fs-tv-card-title', item.name || 'Untitled'));
  var metaText = opts.continueEntry
    ? ('Resume ' + formatTime(opts.continueEntry.position))
    : ((item.year ? (item.year + '  ') : '') + (item.mediaType === 'tv' ? 'SERIES' : 'FILM'));
  body.appendChild(el('div', 'fs-tv-card-meta', metaText));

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
  var shelf = el('section', 'fs-tv-shelf');
  var head = el('div', 'fs-tv-shelf-head');
  head.appendChild(el('h2', 'fs-tv-shelf-title', title));
  head.appendChild(el('span', 'fs-tv-shelf-count', plural(items.length, 'title')));
  shelf.appendChild(head);
  var row = el('div', 'fs-tv-row');
  for (var i = 0; i < items.length; i++) {
    row.appendChild(makePosterCard(items[i], isContinue ? { continueEntry: items[i] } : null));
  }
  shelf.appendChild(row);
  return shelf;
}

function renderHero(item, kicker) {
  var hero = el('section', 'fs-tv-hero');
  if (!item) return hero;
  var bd = imgUrl(item.backdropPath || item.posterPath, 'w1280');
  if (bd) {
    var img = el('img', 'fs-tv-hero-img');
    img.src = bd;
    img.alt = item.name || '';
    img.addEventListener('error', function () { img.style.display = 'none'; });
    hero.appendChild(img);
  }
  hero.appendChild(el('div', 'fs-tv-hero-scrim'));

  var content = el('div', 'fs-tv-hero-content');
  content.appendChild(el('div', 'fs-tv-eyebrow', kicker || 'FEATURED SELECTION'));
  content.appendChild(el('h1', 'fs-tv-hero-title', item.name || ''));

  var meta = el('div', 'fs-tv-hero-meta');
  if (item.vote) meta.appendChild(el('span', 'fs-tv-rating', item.vote + ' / 10'));
  if (item.year) meta.appendChild(el('span', '', item.year));
  meta.appendChild(el('span', '', item.mediaType === 'tv' ? 'SERIES' : 'FEATURE FILM'));
  content.appendChild(meta);

  if (item.overview) content.appendChild(el('p', 'fs-tv-hero-desc', item.overview));

  var actions = el('div', 'fs-tv-actions');
  var playBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'play', 'Watch Now', function () {
    var ce = getContinueEntry(item.mediaType, item.id);
    if (ce) startPlayback(item, ce.season, ce.episode, ce.position);
    else startPlayback(item, item.mediaType === 'tv' ? 1 : null, item.mediaType === 'tv' ? 1 : null, 0);
  });
  actions.appendChild(playBtn);

  var inList = isInWatchlist(item);
  var wlBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', inList ? 'check' : 'plus', inList ? 'In My List' : 'My List', function () {
    var added = toggleWatchlist(item);
    wlBtn.innerHTML = '';
    wlBtn.appendChild(makeIcon(added ? 'check' : 'plus'));
    wlBtn.appendChild(el('span', 'fs-tv-btn-label', added ? 'In My List' : 'My List'));
  });
  actions.appendChild(wlBtn);

  actions.appendChild(makeButton('fs-tv-btn fs-tv-btn-secondary', 'info', 'Details', function () {
    openDetail(item.mediaType, item.id, item);
  }));

  content.appendChild(actions);
  hero.appendChild(content);
  return hero;
}

function updateLoadingStatusText() {
  var st = getEl('fs-tv-loading-status');
  if (st) st.textContent = app.statusMessage;
}

function renderStatePanel(isError) {
  var panel = el('section', 'fs-tv-state-panel');
  panel.id = 'fs-tv-state-panel';
  panel.appendChild(el('div', 'fs-tv-eyebrow', isError ? 'CATALOG UNAVAILABLE' : 'CONNECTING TO FLYSTREAM'));
  panel.appendChild(el('h1', 'fs-tv-state-title', isError ? 'Session check required' : 'Loading screening room'));
  var desc = el('p', 'fs-tv-state-desc', isError
    ? 'FlyStream did not return catalog data yet. Retry after completing any browser check, or switch to the native FlyStream view.'
    : app.statusMessage);
  desc.id = 'fs-tv-loading-status';
  panel.appendChild(desc);

  if (isError) {
    var codeLine = 'Status: ' + (app.lastHttpStatus ? ('HTTP ' + app.lastHttpStatus) : (app.lastError || 'No response'));
    panel.appendChild(el('div', 'fs-tv-state-code', codeLine));
  }

  var actions = el('div', 'fs-tv-actions');
  actions.appendChild(makeButton('fs-tv-btn fs-tv-btn-primary', 'refresh', 'Retry Catalog', function () {
    loadHomeData(true);
  }));
  actions.appendChild(makeButton('fs-tv-btn fs-tv-btn-secondary', 'external', 'Native Site View', function () {
    toggleNativeSiteView(true);
  }));
  panel.appendChild(actions);
  return panel;
}

function renderHome() {
  var main = getEl('fs-tv-main');
  if (!main) return;
  main.innerHTML = '';

  var cont = getContinueList();
  var heroItem = app.heroItem || (app.homeShelves[0] && app.homeShelves[0].items[0]) || null;

  if (!heroItem) {
    main.appendChild(renderStatePanel(app.loadingState === 'error'));
    if (cont.length) {
      var csErr = makeShelf('Continue Watching', cont, true);
      if (csErr) main.appendChild(csErr);
    }
    focusDefault();
    return;
  }

  if (heroItem) main.appendChild(renderHero(heroItem, 'FEATURED TONIGHT'));
  if (cont.length) {
    var cs = makeShelf('Continue Watching', cont, true);
    if (cs) main.appendChild(cs);
  }
  for (var i = 0; i < app.homeShelves.length; i++) {
    var sh = makeShelf(app.homeShelves[i].title, app.homeShelves[i].items, false);
    if (sh) main.appendChild(sh);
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
    main.appendChild(renderStatePanel(app.loadingState === 'error'));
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
  input.placeholder = 'Search films and series (press Mic on remote)...';
  input.value = app.searchQuery || '';
  input.addEventListener('input', function () {
    app.searchQuery = input.value;
    if (app.searchTimer) clearTimeout(app.searchTimer);
    app.searchTimer = setTimeout(function () { runSearch(app.searchQuery); }, 250);
  });

  var voiceBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'mic', 'Voice Search', function () {
    activateSearchVoice(input);
  });
  voiceBtn.id = 'fs-tv-search-voice-btn';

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
  if (!q) { app.searchResults = []; populateSearchResults(); return; }
  apiFetch('/api/tmdb/search/multi', { query: q, include_adult: 'false', language: 'en-US', page: '1' })
    .then(function (res) {
      if (q !== String(app.searchQuery || '').trim()) return;
      app.searchResults = res.ok ? mapTitles(res.data, null) : [];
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
    rec.onstart = function () { showToast('Listening...', 3200); };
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
  var head = el('div', 'fs-tv-shelf-head');
  head.style.paddingTop = '36px';
  head.appendChild(el('h2', 'fs-tv-shelf-title', 'My List'));
  var list = getWatchlist();
  head.appendChild(el('span', 'fs-tv-shelf-count', String(list.length) + ' saved'));
  main.appendChild(head);
  if (!list.length) {
    main.appendChild(el('div', 'fs-tv-empty', 'Nothing saved yet. Select "My List" on any film or series.'));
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

  var hero = el('section', 'fs-tv-hero fs-tv-hero-detail');
  var bd = imgUrl(item.backdropPath || item.posterPath, 'w1280');
  if (bd) {
    var img = el('img', 'fs-tv-hero-img');
    img.src = bd;
    img.alt = item.name || '';
    img.addEventListener('error', function () { img.style.display = 'none'; });
    hero.appendChild(img);
  }
  hero.appendChild(el('div', 'fs-tv-hero-scrim'));
  var content = el('div', 'fs-tv-hero-content');
  content.appendChild(el('div', 'fs-tv-eyebrow', item.mediaType === 'tv' ? 'SERIES' : 'FEATURE FILM'));
  content.appendChild(el('h1', 'fs-tv-hero-title', item.name || ''));
  var meta = el('div', 'fs-tv-hero-meta');
  if (item.vote) meta.appendChild(el('span', 'fs-tv-rating', item.vote + ' / 10'));
  if (item.year) meta.appendChild(el('span', '', item.year));
  if (d.runtimeMin) meta.appendChild(el('span', '', d.runtimeMin + ' MIN'));
  content.appendChild(meta);
  if (item.overview) content.appendChild(el('p', 'fs-tv-hero-desc', item.overview));

  var actions = el('div', 'fs-tv-actions');
  var ce = getContinueEntry(item.mediaType, item.id);
  var playLabel = ce ? ('Resume ' + (ce.mediaType === 'tv' ? 'S' + ce.season + 'E' + ce.episode + ' ' : '') + formatTime(ce.position)) : 'Play';
  actions.appendChild(makeButton('fs-tv-btn fs-tv-btn-primary', 'play', playLabel, function () {
    if (ce) startPlayback(item, ce.season, ce.episode, ce.position);
    else startPlayback(item, item.mediaType === 'tv' ? app.detailSeasonNum : null, item.mediaType === 'tv' ? 1 : null, 0);
  }));

  var inList = isInWatchlist(item);
  var wlBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', inList ? 'check' : 'plus', inList ? 'In My List' : 'My List', function () {
    var added = toggleWatchlist(item);
    wlBtn.innerHTML = '';
    wlBtn.appendChild(makeIcon(added ? 'check' : 'plus'));
    wlBtn.appendChild(el('span', 'fs-tv-btn-label', added ? 'In My List' : 'My List'));
  });
  actions.appendChild(wlBtn);
  content.appendChild(actions);
  hero.appendChild(content);
  main.appendChild(hero);

  if (item.mediaType === 'tv' && d.seasons && d.seasons.length) {
    var sHead = el('div', 'fs-tv-shelf-head');
    sHead.style.paddingTop = '32px';
    sHead.appendChild(el('h2', 'fs-tv-shelf-title', 'Episodes'));
    sHead.appendChild(el('span', 'fs-tv-shelf-count', plural(d.seasons.length, 'season')));
    main.appendChild(sHead);

    var tabs = el('div', 'fs-tv-detail-seasons');
    for (var s = 0; s < d.seasons.length; s++) {
      (function (sn) {
        var tb = el('button', 'fs-tv-season-tab' + (sn.season_number === app.detailSeasonNum ? ' is-active' : ''), sn.name || ('Season ' + sn.season_number));
        tb.type = 'button';
        tb.setAttribute('data-nav', '1');
        tb.setAttribute('data-season-num', String(sn.season_number));
        tb.addEventListener('click', function () { loadSeasonEpisodes(item.id, sn.season_number); });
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
        var still = imgUrl(ep.still_path || item.backdropPath, 'w500');
        if (still) {
          var im = el('img');
          im.src = still;
          im.alt = ep.name || '';
          im.setAttribute('loading', 'lazy');
          im.setAttribute('decoding', 'async');
          im.addEventListener('error', function () {
            if (im.parentNode) {
              im.parentNode.replaceChild(el('div', 'fs-tv-card-fallback', 'E' + ep.episode_number), im);
            }
          });
          art.appendChild(im);
        }
        art.appendChild(el('div', 'fs-tv-badge', 'E' + ep.episode_number + (ep.runtime ? ('  ' + ep.runtime + 'M') : '')));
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
    var rs = makeShelf('Related Titles', d.recommendations, false);
    if (rs) main.appendChild(rs);
  }
  focusDefault();
}

/* ============================================================================
 * DATA LOADING (EXACT DGfZ4gpW.js ENDPOINTS + 3-LAYER FALLBACK)
 * ========================================================================== */
function disconnectDomObserver() {
  if (app.domObserverTimer) {
    clearTimeout(app.domObserverTimer);
    app.domObserverTimer = null;
  }
  if (app.domObserver) {
    try { app.domObserver.disconnect(); } catch (e) {}
    app.domObserver = null;
  }
}

function upsertHomeShelf(title, items) {
  if (!items || !items.length) return;
  for (var i = 0; i < app.homeShelves.length; i++) {
    if (app.homeShelves[i].title === title) {
      app.homeShelves[i].items = items;
      disconnectDomObserver();
      return;
    }
  }
  app.homeShelves.push({ title: title, items: items });
  disconnectDomObserver();
}

function tryHarvestDomFallback() {
  if (app.homeShelves.length) { disconnectDomObserver(); return false; }
  var harvested = harvestDomTitles();
  if (harvested.length) {
    app.heroItem = harvested[0];
    app.homeShelves = [{ title: 'Featured on FlyStream', items: harvested }];
    app.loadingState = 'fallback';
    disconnectDomObserver();
    if (app.view === 'home') renderHome();
    return true;
  }
  return false;
}

function loadHomeData(isRetry) {
  if (app.recoveryTimer) { clearTimeout(app.recoveryTimer); app.recoveryTimer = null; }
  app.loadingState = 'loading';
  app.statusMessage = isRetry ? 'Retrying catalog...' : 'Connecting to FlyStream catalog...';
  app.lastError = '';
  if (isRetry) {
    app.homeShelves = [];
    app.heroItem = null;
  }
  if (app.view === 'home') renderHome();

  /* Strict 8s recovery guard so UI NEVER freezes on Loading... */
  app.recoveryTimer = setTimeout(function () {
    if (!app.homeShelves.length && !tryHarvestDomFallback()) {
      app.loadingState = 'error';
      if (!app.lastError) app.lastError = 'Catalog request timed out';
      if (app.view === 'home') renderHome();
    }
  }, 8500);

  /* Exact endpoints used by live DGfZ4gpW.js, fetched independently (never Promise.all all-or-nothing) */
  var feeds = [
    { title: 'Trending Films', path: '/api/tmdb/trending/movie/day', type: 'movie', params: { language: 'en-US', page: '1' } },
    { title: 'Trending Series', path: '/api/tmdb/trending/tv/day', type: 'tv', params: { language: 'en-US', page: '1' } },
    { title: 'Popular Films', path: '/api/tmdb/movie/popular', type: 'movie', params: { language: 'en-US', page: '1' } },
    { title: 'Popular Series', path: '/api/tmdb/tv/popular', type: 'tv', params: { language: 'en-US', page: '1' } },
    { title: 'Top Rated Films', path: '/api/tmdb/movie/top_rated', type: 'movie', params: { language: 'en-US', page: '1' } }
  ];

  var settled = 0;
  var succeeded = 0;

  function onFeedDone() {
    settled += 1;
    if (settled === feeds.length) {
      if (app.recoveryTimer) { clearTimeout(app.recoveryTimer); app.recoveryTimer = null; }
      if (succeeded === 0 && !app.homeShelves.length) {
        if (!tryHarvestDomFallback()) {
          app.loadingState = 'error';
          if (app.view === 'home') renderHome();
        }
      }
    }
  }

  for (var i = 0; i < feeds.length; i++) {
    (function (f) {
      apiFetch(f.path, f.params, true).then(function (res) {
        if (res.ok) {
          var items = mapTitles(res.data, f.type);
          if (items.length) {
            succeeded += 1;
            app.loadingState = 'ready';
            if (!app.heroItem) app.heroItem = items[0];
            upsertHomeShelf(f.title, items);
            if (app.view === 'home') renderHome();
          }
        }
        onFeedDone();
      });
    })(feeds[i]);
  }
}

function loadCategoryFeeds(feeds, targetProp, viewName, kicker) {
  if (app[targetProp].length) { renderCategory(app[targetProp], kicker); return; }
  if (app.categoryTimers[viewName]) {
    clearTimeout(app.categoryTimers[viewName]);
    app.categoryTimers[viewName] = null;
  }
  app[targetProp] = [];
  var loaded = 0;
  for (var i = 0; i < feeds.length; i++) {
    (function (f) {
      apiFetch(f.path, f.params, true).then(function (res) {
        if (res.ok) {
          var items = mapTitles(res.data, f.type);
          if (items.length) {
            loaded += 1;
            if (app.categoryTimers[viewName]) {
              clearTimeout(app.categoryTimers[viewName]);
              app.categoryTimers[viewName] = null;
            }
            app[targetProp].push({ title: f.title, items: items });
            if (app.view === viewName) renderCategory(app[targetProp], kicker);
          }
        }
      });
    })(feeds[i]);
  }
  app.categoryTimers[viewName] = setTimeout(function () {
    app.categoryTimers[viewName] = null;
    if (!loaded && app.view === viewName) {
      app.loadingState = 'error';
      renderCategory([], kicker);
    }
  }, 8500);
}

function loadMoviesData() {
  loadCategoryFeeds([
    { title: 'Trending Films', path: '/api/tmdb/trending/movie/day', type: 'movie', params: { language: 'en-US', page: '1' } },
    { title: 'Popular Films', path: '/api/tmdb/movie/popular', type: 'movie', params: { language: 'en-US', page: '1' } },
    { title: 'Top Rated Films', path: '/api/tmdb/movie/top_rated', type: 'movie', params: { language: 'en-US', page: '1' } }
  ], 'movieShelves', 'movies', 'FILMS');
}

function loadTvData() {
  loadCategoryFeeds([
    { title: 'Trending Series', path: '/api/tmdb/trending/tv/day', type: 'tv', params: { language: 'en-US', page: '1' } },
    { title: 'Popular Series', path: '/api/tmdb/tv/popular', type: 'tv', params: { language: 'en-US', page: '1' } }
  ], 'tvShelves', 'tv', 'SERIES');
}

function openDetail(mediaType, id, stubItem) {
  app.detailRequestId += 1;
  var reqId = app.detailRequestId;
  app.viewStack.push(app.view);
  app.view = 'detail';
  updateNavActive();
  app.detail = {
    item: stubItem || { mediaType: mediaType, id: id, name: 'Loading...', posterPath: null, backdropPath: null, overview: '', year: '', vote: null },
    imdbId: null, runtimeMin: null, seasons: [], recommendations: []
  };
  app.detailEpisodes = [];
  app.detailSeasonNum = 1;
  renderDetail();

  apiFetch('/api/tmdb/' + mediaType + '/' + id, {
    language: 'en-US',
    append_to_response: 'external_ids,recommendations'
  }, true).then(function (res) {
    if (reqId !== app.detailRequestId || app.view !== 'detail') return;
    if (!res.ok || !res.data) return;
    var raw = res.data;
    var item = titleFrom(raw, mediaType) || app.detail.item;
    var seasons = [];
    if (mediaType === 'tv' && Array.isArray(raw.seasons)) {
      for (var i = 0; i < raw.seasons.length; i++) {
        if (raw.seasons[i].season_number > 0) seasons.push(raw.seasons[i]);
      }
    }
    app.detail = {
      item: item,
      imdbId: (raw.external_ids && raw.external_ids.imdb_id) || raw.imdb_id || null,
      runtimeMin: raw.runtime || (Array.isArray(raw.episode_run_time) && raw.episode_run_time[0]) || null,
      releaseDate: raw.release_date || raw.first_air_date || item.date || '',
      seasons: seasons,
      recommendations: raw.recommendations ? mapTitles(raw.recommendations, mediaType) : []
    };
    if (mediaType === 'tv' && seasons.length) {
      app.detailSeasonNum = seasons[0].season_number;
      loadSeasonEpisodes(id, app.detailSeasonNum);
    } else if (app.view === 'detail') {
      renderDetail();
    }
  });
}

function loadSeasonEpisodes(tvId, seasonNum) {
  app.seasonRequestId += 1;
  var reqId = app.seasonRequestId;
  app.detailSeasonNum = seasonNum;
  apiFetch('/api/tmdb/tv/' + tvId + '/season/' + seasonNum, { language: 'en-US' }, true).then(function (res) {
    if (reqId !== app.seasonRequestId) return;
    app.detailEpisodes = (res.ok && res.data && Array.isArray(res.data.episodes)) ? res.data.episodes : [];
    if (app.view === 'detail') {
      renderDetail();
      var activeTab = document.querySelector('.fs-tv-season-tab[data-season-num="' + seasonNum + '"]');
      if (activeTab) setFocus(activeTab, { noScroll: true });
    }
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
function setScreenSaverDisabled(disable) {
  try {
    if (window.tizen && window.tizen.power) {
      if (disable && typeof window.tizen.power.request === 'function') {
        window.tizen.power.request('SCREEN', 'SCREEN_NORMAL');
      } else if (!disable && typeof window.tizen.power.release === 'function') {
        window.tizen.power.release('SCREEN');
      }
    }
  } catch (ePow) {}
  try {
    if (window.webapis && window.webapis.appcommon && typeof window.webapis.appcommon.setScreenSaver === 'function') {
      var ssVal = disable
        ? (window.webapis.appcommon.AppCommonScreenSaverState && window.webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF !== undefined
          ? window.webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF : 0)
        : (window.webapis.appcommon.AppCommonScreenSaverState && window.webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_ON !== undefined
          ? window.webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_ON : 1);
      window.webapis.appcommon.setScreenSaver(ssVal, function () {}, function () {});
    }
  } catch (eWa) {}
}

function sendPlaybackHeartbeat(playing, state) {
  var p = app.player;
  if (!p.active || !p.streams.length) return;
  var st = p.streams[p.streamIndex];
  var sid = opaqueStreamId(st);
  if (!sid) return;
  var bufSec = 0;
  try {
    if (p.video && p.video.buffered && p.video.buffered.length) {
      bufSec = Math.max(0, Math.round(p.video.buffered.end(p.video.buffered.length - 1) - (p.video.currentTime || 0)));
    }
  } catch (eB) {}
  var body = {
    sessionId: p.sessionId,
    streamId: sid,
    playing: !!playing,
    state: state || (playing ? 'playing' : 'paused'),
    bufferSeconds: bufSec,
    positionSec: Math.floor((p.video && isFinite(p.video.currentTime)) ? p.video.currentTime : 0)
  };
  try {
    window.fetch('/api/playback-heartbeat/' + encodeURIComponent(sid), {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    }).catch(function () {});
  } catch (eHb) {}
}

var JFIF_DISGUISE = [255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1];

function stripJfifDisguise(buf) {
  if (!buf || !(buf instanceof ArrayBuffer) || buf.byteLength < 20) return buf;
  var bytes = new Uint8Array(buf);
  for (var i = 0; i < JFIF_DISGUISE.length; i++) {
    if (bytes[i] !== JFIF_DISGUISE[i]) return buf;
  }
  var b12 = bytes[12];
  var isTs = b12 === 0x47 && (buf.byteLength < 201 || bytes[200] === 0x47);
  var box = String.fromCharCode(bytes[16], bytes[17], bytes[18], bytes[19]);
  var isMp4 = box === 'ftyp' || box === 'styp' || box === 'moof' || box === 'sidx' || box === 'moov';
  if (isTs || isMp4) {
    return buf.slice(12);
  }
  return buf;
}

function createFsHlsLoader() {
  if (!window.Hls || !window.Hls.DefaultConfig || !window.Hls.DefaultConfig.loader) return undefined;
  var BaseLoader = window.Hls.DefaultConfig.loader;
  function FsHlsLoader(cfg) {
    BaseLoader.call(this, cfg);
    var origLoad = this.load.bind(this);
    this.load = function (context, config, callbacks) {
      var origSuccess = callbacks.onSuccess;
      callbacks.onSuccess = function (response, stats, ctx, networkDetails) {
        if (response && response.data instanceof ArrayBuffer) {
          response.data = stripJfifDisguise(response.data);
        }
        origSuccess(response, stats, ctx, networkDetails);
      };
      origLoad(context, config, callbacks);
    };
  }
  FsHlsLoader.prototype = Object.create(BaseLoader.prototype);
  FsHlsLoader.prototype.constructor = FsHlsLoader;
  return FsHlsLoader;
}

function isStreamCodecSupported(videoCodec) {
  if (!videoCodec) return true;
  if (!window.MediaSource || typeof window.MediaSource.isTypeSupported !== 'function') return true;
  var vc = String(videoCodec).toLowerCase();
  try {
    if (vc.indexOf('av01') !== -1 || vc.indexOf('av1') !== -1) {
      return window.MediaSource.isTypeSupported('video/mp4; codecs="av01.0.08M.08"');
    }
    if (vc.indexOf('hev') !== -1 || vc.indexOf('hvc') !== -1 || vc.indexOf('h265') !== -1 || vc.indexOf('265') !== -1) {
      return window.MediaSource.isTypeSupported('video/mp4; codecs="hev1.1.6.L120.90"') ||
        window.MediaSource.isTypeSupported('video/mp4; codecs="hvc1.1.6.L120.90"');
    }
  } catch (eC) {}
  return true;
}

function parseVttTime(str) {
  var s = String(str || '').trim().replace(',', '.');
  var parts = s.split(':');
  if (parts.length === 3) {
    return (Number(parts[0]) * 3600) + (Number(parts[1]) * 60) + Number(parts[2]);
  }
  if (parts.length === 2) {
    return (Number(parts[0]) * 60) + Number(parts[1]);
  }
  return NaN;
}

function parseWebVtt(text) {
  var cues = [];
  if (!text) return cues;
  var lines = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  var i = 0;
  while (i < lines.length) {
    var line = lines[i].trim();
    var arrow = line.indexOf('-->');
    if (arrow !== -1) {
      var start = parseVttTime(line.slice(0, arrow));
      var endRaw = line.slice(arrow + 3).trim().split(/\s+/)[0];
      var end = parseVttTime(endRaw);
      i += 1;
      var bodyLines = [];
      while (i < lines.length && lines[i].trim() !== '') {
        bodyLines.push(lines[i].replace(/<[^>]+>/g, '').trim());
        i += 1;
      }
      var txt = bodyLines.join('\n').trim();
      if (isFinite(start) && isFinite(end) && end > start && txt) {
        cues.push({ start: start, end: end, text: txt });
      }
    } else {
      i += 1;
    }
  }
  return cues;
}

function renderActiveCue(sec) {
  var capEl = getEl('fs-tv-captions');
  if (!capEl) return;
  var p = app.player;
  var text = '';
  if (p.vttCues && p.vttCues.length) {
    for (var i = 0; i < p.vttCues.length; i++) {
      var c = p.vttCues[i];
      if (sec >= c.start && sec <= c.end) { text = c.text; break; }
    }
  }
  if (text === p.activeCueText) return;
  p.activeCueText = text;
  capEl.innerHTML = '';
  if (text) {
    var span = el('span', '', text);
    capEl.appendChild(span);
  }
}

function setPlayerStatus(mode, title, detail) {
  var p = app.player;
  var box = getEl('fs-tv-player-status');
  if (!box) return;
  if (mode === 'hidden') {
    p.errorActive = false;
    p.loadingStream = false;
    p.errorMessage = '';
    box.classList.add('is-hidden');
    box.innerHTML = '';
    return;
  }
  box.innerHTML = '';
  box.classList.remove('is-hidden');
  var isErr = mode === 'error';
  p.errorActive = isErr;
  p.loadingStream = !isErr;
  p.errorMessage = isErr ? (detail || title || 'Playback failed') : '';
  box.appendChild(el('div', 'fs-tv-eyebrow', isErr ? 'PLAYBACK ERROR' : 'RESOLVING STREAM'));
  box.appendChild(el('h2', 'fs-tv-state-title', title || (isErr ? 'Stream unavailable' : 'Loading...')));
  if (detail) box.appendChild(el('p', 'fs-tv-state-desc', detail));
  var acts = el('div', 'fs-tv-actions');
  var firstBtn = null;
  if (isErr) {
    var curT = (p.video && isFinite(p.video.currentTime) && p.video.currentTime > 1) ? p.video.currentTime : p.pendingSeek;
    var retryBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'refresh', 'Retry Stream', function () {
      startPlayback(p.item, p.season, p.episode, curT);
    });
    acts.appendChild(retryBtn);
    firstBtn = retryBtn;
    if (p.streams.length > 1) {
      acts.appendChild(makeButton('fs-tv-btn fs-tv-btn-secondary', 'settings', 'Switch Server', function () {
        setPlayerStatus('hidden');
        openSettingsDrawer();
      }));
    }
  }
  var backBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', 'external', 'Back to Details', closePlayer);
  acts.appendChild(backBtn);
  if (!firstBtn) firstBtn = backBtn;
  box.appendChild(acts);
  setFocus(firstBtn, { noScroll: true });
}

function handleStreamFailure(idx, reason) {
  var p = app.player;
  if (!p.active) return;
  p.failedStreams[idx] = true;
  var nextIdx = -1;
  for (var i = 0; i < p.streams.length; i++) {
    if (!p.failedStreams[i]) { nextIdx = i; break; }
  }
  if (nextIdx >= 0) {
    var curT = (p.video && isFinite(p.video.currentTime) && p.video.currentTime > 1) ? p.video.currentTime : p.pendingSeek;
    showToast('Switching to ' + streamLabel(p.streams[nextIdx]) + '...', 2200);
    loadStreamIndex(nextIdx, curT);
    return;
  }
  destroyPlayerEngine();
  setPlayerStatus('error', 'Unable to play stream', reason || 'All available stream servers failed.');
}

function destroyPlayerEngine() {
  var p = app.player;
  if (p.heartbeatTimer) { clearInterval(p.heartbeatTimer); p.heartbeatTimer = null; }
  if (p.hls) { try { p.hls.destroy(); } catch (e) {} p.hls = null; }
  p.vttCues = [];
  p.activeCueText = '';
  var capEl = getEl('fs-tv-captions');
  if (capEl) capEl.innerHTML = '';
  if (p.video) {
    try {
      if (p.videoMetaHandler) {
        p.video.removeEventListener('loadedmetadata', p.videoMetaHandler);
        p.videoMetaHandler = null;
      }
      if (p.videoErrorHandler) {
        p.video.removeEventListener('error', p.videoErrorHandler);
        p.videoErrorHandler = null;
      }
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
  p.sessionToken += 1;
  setScreenSaverDisabled(false);
  if (p.video && p.item) saveContinueProgress(p.item, p.season, p.episode, p.video.currentTime, p.video.duration);
  if (p.saveTimer) { clearInterval(p.saveTimer); p.saveTimer = null; }
  if (p.heartbeatTimer) { clearInterval(p.heartbeatTimer); p.heartbeatTimer = null; }
  if (p.osdTimer) { clearTimeout(p.osdTimer); p.osdTimer = null; }
  destroyPlayerEngine();
  var wrap = getEl('fs-tv-player-wrap');
  if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
  var dr = getEl('fs-tv-drawer');
  if (dr && dr.parentNode) dr.parentNode.removeChild(dr);
  p.active = false; p.drawerOpen = false; p.osdVisible = false; p.video = null;
  p.failedStreams = {}; p.errorActive = false; p.loadingStream = false; p.errorMessage = '';
  p.mediaErrorRecovered = false; p.vttCues = []; p.activeCueText = '';

  app.view = app.viewStack.length ? app.viewStack.pop() : 'home';
  updateNavActive();
  if (app.view === 'detail') renderDetail();
  else if (app.view === 'home') renderHome();
  else focusDefault();
}

function startPlayback(item, season, episode, resumeSec) {
  if (!item) return;
  if (!app.player.active) app.viewStack.push(app.view);
  var p = app.player;
  p.sessionToken += 1;
  p.sessionId = makeHexId(16);
  var tok = p.sessionToken;
  p.active = true; p.item = item;
  p.season = item.mediaType === 'tv' ? (season || 1) : null;
  p.episode = item.mediaType === 'tv' ? (episode || 1) : null;
  p.episodes = app.detailEpisodes ? app.detailEpisodes.slice() : [];
  p.streams = []; p.streamIndex = 0; p.failedStreams = {};
  p.errorActive = false; p.loadingStream = true; p.errorMessage = '';
  p.mediaErrorRecovered = false;
  p.subtitles = []; p.activeSubId = 'off'; p.vttCues = []; p.activeCueText = '';
  p.audioTracks = []; p.activeAudioIndex = 0; p.qualityChoice = 'auto'; p.activeQualityLabel = 'Auto';
  p.drawerOpen = false; p.pendingSeek = Number(resumeSec) || 0;
  app.view = 'player';

  renderPlayerShell();
  showOsd(true);
  setPlayerStatus('loading', item.name || 'Loading', 'Finding best 4K / FlyPass source...');

  var params = {
    type: item.mediaType === 'tv' ? 'tv' : 'movie',
    tmdbId: item.id,
    title: item.name,
    year: item.year || '',
    want4k: '1',
    viewerId: getViewerId()
  };
  var det = app.detail && app.detail.item && String(app.detail.item.id) === String(item.id) ? app.detail : null;
  if (det && det.imdbId && /^tt\d+$/.test(det.imdbId)) params.imdb = det.imdbId;
  if (item.originalName && item.originalName !== item.name) {
    params.titleAliasesB64 = b64uJson([item.originalName]);
  }
  if (isAnimeTitle(item)) {
    params.isAnime = '1';
    params.adultAnime = '1';
  }
  if (item.mediaType === 'tv') {
    var sn = p.season || 1;
    var epn = p.episode || 1;
    params.season = sn;
    params.episode = epn;
    if (det && Array.isArray(det.seasons) && det.seasons.length) {
      var sSlice = det.seasons.slice(0, 100);
      var sNames = [];
      var activeSeasonObj = null;
      var absEp = epn;
      for (var si = 0; si < sSlice.length; si++) {
        var so = sSlice[si];
        if (so.name) sNames.push(so.name);
        if (Number(so.season_number) === Number(sn)) activeSeasonObj = so;
        else if (Number(so.season_number) < Number(sn)) absEp += Number(so.episode_count || 0);
      }
      if (sNames.length) params.seasonNamesB64 = b64uJson(sNames);
      if (activeSeasonObj && activeSeasonObj.name) params.seasonName = activeSeasonObj.name;
      if (activeSeasonObj && Number(activeSeasonObj.episode_count) >= 1 && Number(activeSeasonObj.episode_count) < epn) {
        params.absoluteEpisode = epn;
      } else {
        params.absoluteEpisode = absEp;
      }
    }
    if (p.episodes && p.episodes.length) {
      for (var ei = 0; ei < p.episodes.length; ei++) {
        var eo = p.episodes[ei];
        if (Number(eo.episode_number) === Number(epn)) {
          params.seasonEpisodeIndex = ei + 1;
          if (eo.runtime > 0) params.runtimeSec = eo.runtime * 60;
          if (eo.air_date && /^\d{4}-\d{2}-\d{2}$/.test(eo.air_date)) params.releaseDate = eo.air_date;
          break;
        }
      }
    }
  } else {
    if (det && det.runtimeMin > 0) params.runtimeSec = det.runtimeMin * 60;
    var rDate = (det && det.releaseDate) || item.date || '';
    if (rDate && /^\d{4}-\d{2}-\d{2}$/.test(rDate)) params.releaseDate = rDate;
  }

  apiFetch('/api/playback-search', params, true, 45000).then(function (res) {
    if (!p.active || p.sessionToken !== tok) return;
    if (!res.ok || !res.data) {
      setPlayerStatus('error', 'Stream unavailable', res.error || 'FlyStream did not return playback data.');
      return;
    }
    var raw = [];
    if (Array.isArray(res.data.streams)) raw = res.data.streams;
    else if (Array.isArray(res.data.sources)) raw = res.data.sources;
    else if (res.data.url && typeof res.data.url === 'string') raw = [res.data];

    var usable = [];
    var fallbackRaw = [];
    for (var ri = 0; ri < raw.length; ri++) {
      var stObj = raw[ri];
      if (!stObj || typeof stObj.url !== 'string' || !stObj.url.trim()) continue;
      if (stObj.isDash) continue;
      var absU = stObj.url.indexOf('http') === 0 ? stObj.url : (ORIGIN + stObj.url);
      if (stObj.isMkv || stObj.raw || /\.(mkv|avi)(\?|$)/i.test(absU)) continue;
      fallbackRaw.push(stObj);
      if (stObj.autoEligible !== false) usable.push(stObj);
    }
    var chosen = usable.length ? usable : fallbackRaw;
    /* Put codec-supported streams first so unsupported codecs never block playback */
    var compat = [];
    var uncompat = [];
    for (var ci = 0; ci < chosen.length; ci++) {
      if (isStreamCodecSupported(chosen[ci].videoCodec)) compat.push(chosen[ci]);
      else uncompat.push(chosen[ci]);
    }
    p.streams = compat.concat(uncompat);
    if (!p.streams.length) {
      var noMsg = res.data.unreleased
        ? 'This title is not released digitally yet.'
        : 'No browser-compatible HLS/MP4 streams were returned for this title.';
      setPlayerStatus('error', 'Stream unavailable', noMsg);
      return;
    }
    loadStreamIndex(0, p.pendingSeek);

    var subParams = {
      streamId: opaqueStreamId(p.streams[0]) || '',
      imdb: (det && det.imdbId) || '',
      season: p.season || '',
      episode: p.episode || ''
    };
    if (isAnimeTitle(item)) {
      subParams.isAnime = '1';
      subParams.title = item.name;
      subParams.year = item.year || '';
    }
    apiFetch('/api/subtitles', subParams, false, 12000).then(function (sr) {
      if (!p.active || p.sessionToken !== tok) return;
      if (!sr.ok || !sr.data) return;
      var seenIds = {};
      var list = [];
      var arr = Array.isArray(sr.data.subtitles) ? sr.data.subtitles : (Array.isArray(sr.data.tracks) ? sr.data.tracks : []);
      for (var i = 0; i < arr.length; i++) {
        var s = arr[i];
        var fid = s && (s.fileId || s.file_id);
        if (!fid || seenIds[fid]) continue;
        seenIds[fid] = true;
        var lang = String(s.language || 'und').toLowerCase();
        list.push({ id: String(fid), lang: lang, label: s.languageName || s.label || lang.toUpperCase(), url: '/api/subtitles/vtt' + qs({ file_id: fid, lang: lang }) });
      }
      p.subtitles = list;
      if (p.drawerOpen) renderSettingsDrawer();
    });
  });
}

function streamLabel(s) {
  if (!s) return 'Server';
  var base = s.sourceName === 'flypass' ? 'FlyPass' : (s.serverSlot ? 'Server ' + s.serverSlot : 'Server');
  var q = s.quality ? (String(s.quality) === '2160p' ? '4K' : s.quality) : '';
  return q ? (base + '  ' + q) : base;
}

function updatePlayerBadges() {
  var qBadge = getEl('fs-tv-q-badge');
  var sBadge = getEl('fs-tv-s-badge');
  if (qBadge) qBadge.textContent = app.player.activeQualityLabel;
  if (sBadge) {
    var st = app.player.streams[app.player.streamIndex];
    sBadge.textContent = st ? (st.sourceName === 'flypass' ? 'FLYPASS' : (st.serverSlot ? 'SERVER ' + st.serverSlot : 'DIRECT')) : 'FLYPASS';
  }
}

function loadStreamIndex(idx, seekTo) {
  var p = app.player;
  var st = p.streams[idx];
  if (!st || !p.video) return;
  var tok = p.sessionToken;
  p.streamIndex = idx;
  destroyPlayerEngine();
  setPlayerStatus('loading', p.item ? p.item.name : 'Loading', 'Connecting to ' + streamLabel(st) + '...');

  var baseOrigin = (window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : ORIGIN;
  var absUrl = st.url.indexOf('http') === 0 ? st.url : (baseOrigin + st.url);
  var isHls = !!st.isHls || /\.m3u8|\/(?:hls|source-hls|edge-hls|flypass-hls)\//i.test(absUrl);
  if (st.quality === '2160p' || /4k|2160/i.test(String(st.quality || ''))) p.activeQualityLabel = '4K UHD';
  else if (st.quality) p.activeQualityLabel = String(st.quality).toUpperCase();
  updatePlayerBadges();

  p.videoErrorHandler = function () {
    if (!p.active || p.sessionToken !== tok) return;
    handleStreamFailure(idx, 'Video decode or network error');
  };
  p.video.addEventListener('error', p.videoErrorHandler);

  if (isHls && window.Hls && typeof window.Hls.isSupported === 'function' && window.Hls.isSupported()) {
    p.mediaErrorRecovered = false;
    var hlsCfg = {
      capLevelToPlayerSize: false,
      maxBufferLength: 25,
      maxMaxBufferLength: 50,
      maxBufferSize: 60 * 1000 * 1000,
      backBufferLength: 10,
      enableWorker: true,
      xhrSetup: function (xhr, url) {
        var curOrigin = (window.location && window.location.origin) || ORIGIN;
        if (url && (url.indexOf(ORIGIN) === 0 || url.indexOf(curOrigin) === 0 || url.charAt(0) === '/')) {
          xhr.withCredentials = true;
        }
      }
    };
    var customLoader = createFsHlsLoader();
    if (customLoader) hlsCfg.loader = customLoader;
    var hls = new window.Hls(hlsCfg);
    p.hls = hls;
    hls.loadSource(absUrl);
    hls.attachMedia(p.video);
    hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
      if (!p.active || p.sessionToken !== tok) return;
      setPlayerStatus('hidden');
      if (seekTo && seekTo > 1) { try { p.video.currentTime = seekTo; } catch (eS) {} }
      if (hls.audioTracks && hls.audioTracks.length) p.audioTracks = hls.audioTracks.slice();
      var pr = p.video.play();
      if (pr && pr.catch) pr.catch(function () {});
      applyQualityChoice(p.qualityChoice);
    });
    hls.on(window.Hls.Events.LEVEL_SWITCHED, function (_, data) {
      if (!p.active || p.sessionToken !== tok) return;
      if (hls.levels && data && hls.levels[data.level]) {
        var h = hls.levels[data.level].height;
        if (h >= 2000) p.activeQualityLabel = '4K UHD';
        else if (h) p.activeQualityLabel = h + 'P';
        updatePlayerBadges();
      }
    });
    if (window.Hls.Events && window.Hls.Events.ERROR) {
      hls.on(window.Hls.Events.ERROR, function (_, data) {
        if (!p.active || p.sessionToken !== tok) return;
        if (data && data.fatal) {
          var isMedia = window.Hls.ErrorTypes && data.type === window.Hls.ErrorTypes.MEDIA_ERROR;
          var det = String(data.details || '');
          if (isMedia && !p.mediaErrorRecovered && det !== 'bufferAddCodecError' && det !== 'bufferIncompatibleCodecsError') {
            p.mediaErrorRecovered = true;
            try { hls.recoverMediaError(); return; } catch (eRec) {}
          }
          handleStreamFailure(idx, 'HLS ' + String(det || data.type || 'fatal') + ' error');
        }
      });
    }
  } else {
    p.video.src = absUrl;
    p.videoMetaHandler = function () {
      if (p.video && p.videoMetaHandler) {
        p.video.removeEventListener('loadedmetadata', p.videoMetaHandler);
        p.videoMetaHandler = null;
      }
      if (!p.active || p.sessionToken !== tok) return;
      setPlayerStatus('hidden');
      if (seekTo && seekTo > 1) { try { p.video.currentTime = seekTo; } catch (eS2) {} }
      var pr2 = p.video.play();
      if (pr2 && pr2.catch) pr2.catch(function () {});
    };
    p.video.addEventListener('loadedmetadata', p.videoMetaHandler);
  }

  if (p.saveTimer) clearInterval(p.saveTimer);
  p.saveTimer = setInterval(function () {
    if (p.active && p.video && p.item && !p.video.paused) {
      saveContinueProgress(p.item, p.season, p.episode, p.video.currentTime, p.video.duration);
    }
  }, 5000);
  if (p.heartbeatTimer) clearInterval(p.heartbeatTimer);
  p.heartbeatTimer = setInterval(function () {
    if (p.active && p.video && !p.video.paused) sendPlaybackHeartbeat(true, 'playing');
  }, 30000);
}

function applyQualityChoice(choice) {
  var p = app.player;
  p.qualityChoice = choice;
  if (p.hls && p.hls.levels && p.hls.levels.length) {
    if (choice === 'auto') { p.hls.currentLevel = -1; p.activeQualityLabel = 'AUTO'; }
    else {
      var targetH = Number(choice);
      var bestIdx = -1;
      var bestDiff = Infinity;
      for (var i = 0; i < p.hls.levels.length; i++) {
        var diff = Math.abs((p.hls.levels[i].height || 0) - targetH);
        if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
      }
      if (bestIdx >= 0) {
        p.hls.currentLevel = bestIdx;
        p.activeQualityLabel = targetH >= 2000 ? '4K UHD' : (targetH + 'P');
      }
    }
  } else {
    p.activeQualityLabel = choice === 'auto' ? 'AUTO' : (Number(choice) >= 2000 ? '4K UHD' : (choice + 'P'));
  }
  updatePlayerBadges();
  if (p.drawerOpen) renderSettingsDrawer();
}

function applySubtitleChoice(subId) {
  var p = app.player;
  p.activeSubId = subId;
  p.vttCues = [];
  p.activeCueText = '';
  var capEl = getEl('fs-tv-captions');
  if (capEl) capEl.innerHTML = '';
  if (p.video) {
    var old = p.video.querySelectorAll('track');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
  }
  if (subId !== 'off') {
    var targetSub = null;
    for (var j = 0; j < p.subtitles.length; j++) {
      if (p.subtitles[j].id === subId) { targetSub = p.subtitles[j]; break; }
    }
    if (targetSub && targetSub.url) {
      var tok = p.sessionToken;
      window.fetch(targetSub.url, { credentials: 'include' }).then(function (r) {
        return r && r.ok ? r.text() : '';
      }).then(function (txt) {
        if (!p.active || p.sessionToken !== tok || p.activeSubId !== subId) return;
        p.vttCues = parseWebVtt(txt);
        var cur = (p.video && isFinite(p.video.currentTime)) ? p.video.currentTime : 0;
        renderActiveCue(cur);
      }).catch(function () {});
    }
  }
  if (p.drawerOpen) renderSettingsDrawer();
}

function applyAudioChoice(idx) {
  var p = app.player;
  p.activeAudioIndex = idx;
  if (p.hls && typeof p.hls.audioTrack === 'number') { try { p.hls.audioTrack = idx; } catch (e) {} }
  else if (p.video && p.video.audioTracks && p.video.audioTracks.length) {
    for (var i = 0; i < p.video.audioTracks.length; i++) p.video.audioTracks[i].enabled = (i === idx);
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
  video.addEventListener('timeupdate', function () { updateSeekBar(false); });
  video.addEventListener('pause', function () {
    setScreenSaverDisabled(false);
    var pb = getEl('fs-tv-play-btn');
    if (pb) { pb.innerHTML = ''; pb.appendChild(makeIcon('play')); pb.appendChild(el('span', 'fs-tv-btn-label', 'Play')); }
    if (p.item) saveContinueProgress(p.item, p.season, p.episode, video.currentTime, video.duration);
    sendPlaybackHeartbeat(false, 'paused');
  });
  video.addEventListener('play', function () {
    setScreenSaverDisabled(true);
    var pb = getEl('fs-tv-play-btn');
    if (pb) { pb.innerHTML = ''; pb.appendChild(makeIcon('pause')); pb.appendChild(el('span', 'fs-tv-btn-label', 'Pause')); }
  });
  video.addEventListener('ended', function () {
    setScreenSaverDisabled(false);
    if (p.item) saveContinueProgress(p.item, p.season, p.episode, video.currentTime, video.duration);
  });
  p.video = video;
  wrap.appendChild(video);

  var caps = el('div', 'fs-tv-captions');
  caps.id = 'fs-tv-captions';
  wrap.appendChild(caps);

  var pStatus = el('div', 'fs-tv-player-status is-hidden');
  pStatus.id = 'fs-tv-player-status';
  wrap.appendChild(pStatus);

  var top = el('div', 'fs-tv-osd-top');
  top.id = 'fs-tv-osd-top';
  var tLeft = el('div');
  tLeft.appendChild(el('div', 'fs-tv-osd-title', p.item.name || ''));
  if (p.item.mediaType === 'tv') tLeft.appendChild(el('div', 'fs-tv-osd-sub', 'SEASON ' + p.season + '  EPISODE ' + p.episode));
  top.appendChild(tLeft);

  var badges = el('div', 'fs-tv-osd-badges');
  var qb = el('div', 'fs-tv-pill', p.activeQualityLabel);
  qb.id = 'fs-tv-q-badge';
  var sb = el('div', 'fs-tv-pill', 'FLYPASS');
  sb.id = 'fs-tv-s-badge';
  badges.appendChild(qb); badges.appendChild(sb);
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

  var playBtn = makeButton('fs-tv-osd-btn', 'pause', 'Pause', togglePlayPause);
  playBtn.id = 'fs-tv-play-btn';
  ctrls.appendChild(playBtn);
  ctrls.appendChild(makeButton('fs-tv-osd-btn', 'rewind', '10s', function () { seekBy(-10); }));
  ctrls.appendChild(makeButton('fs-tv-osd-btn', 'forward', '10s', function () { seekBy(10); }));
  if (p.item.mediaType === 'tv') {
    ctrls.appendChild(makeButton('fs-tv-osd-btn', 'next', 'Next Ep', function () { startPlayback(p.item, p.season, (p.episode || 1) + 1, 0); }));
  }
  var setBtn = makeButton('fs-tv-osd-btn', 'settings', 'Settings', openSettingsDrawer);
  setBtn.id = 'fs-tv-settings-btn';
  ctrls.appendChild(setBtn);

  var timeEl = el('div', 'fs-tv-time', '0:00 / 0:00');
  timeEl.id = 'fs-tv-time';
  row.appendChild(ctrls); row.appendChild(timeEl);
  bot.appendChild(row);
  wrap.appendChild(bot);
  document.body.appendChild(wrap);
}

function updateSeekBar(forceDom) {
  var v = app.player.video;
  if (!v) return;
  var dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 0;
  var cur = isFinite(v.currentTime) ? v.currentTime : 0;
  renderActiveCue(cur);
  if (!forceDom && !app.player.osdVisible) return;
  var fill = getEl('fs-tv-seekfill');
  if (fill && dur > 0) fill.style.width = Math.max(0, Math.min(100, (cur / dur) * 100)) + '%';
  var tEl = getEl('fs-tv-time');
  if (tEl) tEl.textContent = formatTime(cur) + ' / ' + formatTime(dur);
}

function showOsd(keepFocus) {
  var p = app.player;
  p.osdVisible = true;
  updateSeekBar(true);
  var top = getEl('fs-tv-osd-top');
  var bot = getEl('fs-tv-osd-bottom');
  if (top) top.classList.remove('fs-tv-osd-hidden');
  if (bot) bot.classList.remove('fs-tv-osd-hidden');
  if (keepFocus && !p.drawerOpen) {
    var pb = getEl('fs-tv-play-btn');
    if (pb && (!app.focused || !app.focused.closest || !app.focused.closest('#fs-tv-osd-bottom'))) setFocus(pb);
  }
  if (p.osdTimer) clearTimeout(p.osdTimer);
  if (!p.drawerOpen) p.osdTimer = setTimeout(hideOsd, 3000);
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
  var topBar = getEl('fs-tv-osd-top');
  if (topBar) topBar.classList.add('has-drawer');
  showOsd(false);
  renderSettingsDrawer();
  var first = document.querySelector('#fs-tv-drawer .fs-tv-drawer-opt');
  if (first) setFocus(first);
}

function closeSettingsDrawer() {
  app.player.drawerOpen = false;
  var topBar = getEl('fs-tv-osd-top');
  if (topBar) topBar.classList.remove('has-drawer');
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

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Resolution'));
  var qOpts = [
    { id: '2160', label: '4K / 2160p UHD' },
    { id: '1080', label: '1080p Full HD' },
    { id: '720', label: '720p HD' },
    { id: 'auto', label: 'Auto (Unrestricted)' }
  ];
  for (var qi = 0; qi < qOpts.length; qi++) {
    (function (qo) {
      var b = el('button', 'fs-tv-drawer-opt' + (p.qualityChoice === qo.id ? ' is-active' : ''), qo.label);
      b.type = 'button'; b.setAttribute('data-nav', '1');
      b.addEventListener('click', function () { applyQualityChoice(qo.id); showToast('Quality: ' + qo.label, 1200); });
      dr.appendChild(b);
    })(qOpts[qi]);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Delivery'));
  var sList = p.streams.length ? p.streams : [{ sourceName: 'flypass', quality: '2160p' }];
  for (var si = 0; si < sList.length; si++) {
    (function (st, idx) {
      var label = streamLabel(st);
      var b = el('button', 'fs-tv-drawer-opt' + (p.streamIndex === idx ? ' is-active' : ''), label);
      b.type = 'button'; b.setAttribute('data-nav', '1');
      b.addEventListener('click', function () {
        var curT = p.video ? p.video.currentTime : 0;
        if (p.streams.length) loadStreamIndex(idx, curT);
        showToast('Delivery: ' + label, 1200);
      });
      dr.appendChild(b);
    })(sList[si], si);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Subtitles'));
  var subOff = el('button', 'fs-tv-drawer-opt' + (p.activeSubId === 'off' ? ' is-active' : ''), 'Off');
  subOff.type = 'button'; subOff.setAttribute('data-nav', '1');
  subOff.addEventListener('click', function () { applySubtitleChoice('off'); showToast('Subtitles: Off', 1000); });
  dr.appendChild(subOff);
  for (var subi = 0; subi < p.subtitles.length; subi++) {
    (function (sb) {
      var b = el('button', 'fs-tv-drawer-opt' + (p.activeSubId === sb.id ? ' is-active' : ''), sb.label);
      b.type = 'button'; b.setAttribute('data-nav', '1');
      b.addEventListener('click', function () { applySubtitleChoice(sb.id); showToast('Subtitles: ' + sb.label, 1200); });
      dr.appendChild(b);
    })(p.subtitles[subi]);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Audio'));
  var aList = (p.audioTracks && p.audioTracks.length) ? p.audioTracks : [{ name: 'Default Audio' }];
  for (var ai = 0; ai < aList.length; ai++) {
    (function (au, idx) {
      var lbl = au.name || au.label || au.lang || ('Track ' + (idx + 1));
      var b = el('button', 'fs-tv-drawer-opt' + (p.activeAudioIndex === idx ? ' is-active' : ''), lbl);
      b.type = 'button'; b.setAttribute('data-nav', '1');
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
  p.seekBurst = (now - p.lastSeekAt < 380) ? (p.seekBurst + 1) : 0;
  p.lastSeekAt = now;
  var delta = p.seekBurst >= 3 ? (baseSec > 0 ? 30 : -30) : baseSec;
  var dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 999999;
  var next = Math.max(0, Math.min(dur, (v.currentTime || 0) + delta));
  try { v.currentTime = next; } catch (e) {}
  updateSeekBar();
  showOsd(false);
  showToast((delta > 0 ? '+' : '') + delta + 's  ' + formatTime(next), 1000);
}

/* ============================================================================
 * MODULE F: FRAME-0 SPATIAL NAVIGATION & SAMSUNG REMOTE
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
    if (!opts.noScroll && main && main.contains(node) && !node.closest('.fs-tv-nav')) {
      var r = node.getBoundingClientRect();
      if (r.top < 100 || r.bottom > (window.innerHeight || 1080) - 60) {
        node.scrollIntoView({ block: 'center' });
      }
    }
  } catch (e3) {}
  return true;
}

function getScopeEl() {
  if (app.turnstileActive && getEl('fs-tv-turnstile-banner')) return getEl('fs-tv-turnstile-banner');
  if (app.nativeMode) return document.getElementById('fs-app') || document.body;
  if (app.player.drawerOpen) return getEl('fs-tv-drawer');
  if (app.player.active && app.player.errorActive) return getEl('fs-tv-player-status');
  if (app.player.active) return getEl('fs-tv-osd-bottom');
  return getEl(ROOT_ID);
}

function getCandidates(scope) {
  if (!scope) return [];
  var sel = app.nativeMode ? 'a[href], button:not([disabled]), input:not([type="hidden"])' : '[data-nav="1"]';
  var nodes = scope.querySelectorAll(sel);
  var out = [];
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    var r = n.getBoundingClientRect();
    if (r.width >= 2 && r.height >= 2) out.push(n);
  }
  if (app.nativeMode) {
    var retBtn = getEl('fs-tv-native-return');
    if (retBtn) out.push(retBtn);
  }
  return out;
}

function focusDefault() {
  var scope = getScopeEl();
  if (!scope) return;
  if (app.player.active && app.player.errorActive) {
    var errBtn = scope.querySelector('[data-nav="1"]');
    if (errBtn) { setFocus(errBtn, { noScroll: true }); return; }
  }
  if (app.view === 'search' && !app.nativeMode && !app.turnstileActive) {
    var inp = getEl('fs-tv-search-input');
    if (inp) { setFocus(inp); return; }
  }
  var firstPrimary = scope.querySelector('.fs-tv-main .fs-tv-btn-primary, .fs-tv-main .fs-tv-card, .fs-tv-main .fs-tv-ep-card');
  if (firstPrimary) { setFocus(firstPrimary); return; }
  var activeNav = scope.querySelector('.fs-tv-nav-btn.is-active');
  if (activeNav) { setFocus(activeNav, { noScroll: true }); return; }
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
    var primary = 0; var ortho = 0; var ok = false;
    if (dir === 'right') { primary = dx; ortho = Math.abs(dy); ok = dx > 4; }
    else if (dir === 'left') { primary = -dx; ortho = Math.abs(dy); ok = dx < -4; }
    else if (dir === 'down') { primary = dy; ortho = Math.abs(dx); ok = dy > 4; }
    else if (dir === 'up') { primary = -dy; ortho = Math.abs(dx); ok = dy < -4; }
    if (!ok) continue;
    var sameRow = fRow && c.closest && c.closest('.fs-tv-row, .fs-tv-nav-links, .fs-tv-actions, .fs-tv-osd-controls, .fs-tv-detail-seasons, .fs-tv-search-bar') === fRow;
    var score = isHoriz ? (primary + ortho * 2.4 - (sameRow ? 220 : 0)) : (primary * 1.15 + ortho * 0.9);
    if (!isHoriz && sameRow && primary < 50) continue;
    if (score < bestScore) { bestScore = score; best = c; }
  }
  return best;
}

function handleBack() {
  if (app.voiceRec && typeof app.voiceRec.abort === 'function') {
    try { app.voiceRec.abort(); } catch (eV) {}
    app.voiceRec = null;
  }
  if (document.activeElement && document.activeElement.tagName === 'INPUT') {
    document.activeElement.blur();
    return;
  }
  if (app.turnstileActive) { setTurnstileVisible(false); return; }
  if (app.nativeMode) { toggleNativeSiteView(false); return; }
  if (app.player.drawerOpen) { closeSettingsDrawer(); return; }
  if (app.player.active) { closePlayer(); return; }
  if (app.view === 'detail' && app.viewStack.length) {
    app.view = app.viewStack.pop();
    updateNavActive();
    if (app.view === 'home') renderHome();
    else if (app.view === 'movies') renderCategory(app.movieShelves, 'FILMS');
    else if (app.view === 'tv') renderCategory(app.tvShelves, 'SERIES');
    else if (app.view === 'search') renderSearch();
    else if (app.view === 'watchlist') renderWatchlist();
    return;
  }
  if (app.view !== 'home') { navigateTo('home', true); return; }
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

  if (code === 406 || key === 'ColorF3Blue') {
    var nowBlue = Date.now();
    app.blueResetCount = (nowBlue - app.blueResetAt < 2500) ? (app.blueResetCount + 1) : 1;
    app.blueResetAt = nowBlue;
    if (app.blueResetCount >= 3) {
      app.blueResetCount = 0;
      triggerEmergencyOtaReset();
    } else {
      showToast('Press Blue ' + (3 - app.blueResetCount) + ' more times to reset OTA cache', 1500);
    }
    e.preventDefault(); e.stopPropagation();
    return;
  }

  if ((code === 403 || key === 'ColorF0Red') && !app.player.active && !app.nativeMode) {
    e.preventDefault(); e.stopPropagation();
    navigateTo('search', false);
    return;
  }
  if (code === 10252 || key === 'MediaPlayPause') { e.preventDefault(); e.stopPropagation(); togglePlayPause(); return; }
  if (code === 415 || key === 'MediaPlay') { e.preventDefault(); e.stopPropagation(); if (app.player.video) { var p = app.player.video.play(); if (p && p.catch) p.catch(function(){}); showToast('Play', 900); } return; }
  if (code === 19 || key === 'MediaPause') { e.preventDefault(); e.stopPropagation(); if (app.player.video) { app.player.video.pause(); showToast('Paused', 900); } return; }
  if (code === 417 || key === 'MediaFastForward') { e.preventDefault(); e.stopPropagation(); seekBy(10); return; }
  if (code === 412 || key === 'MediaRewind') { e.preventDefault(); e.stopPropagation(); seekBy(-10); return; }
  if (code === 413 || key === 'MediaStop') { e.preventDefault(); e.stopPropagation(); if (app.player.active) closePlayer(); return; }

  var typing = document.activeElement && document.activeElement.tagName === 'INPUT';
  if (code === 10009 || key === 'XF86Back' || key === 'Escape' || code === 27 || ((code === 8 || key === 'Backspace') && !typing)) {
    e.preventDefault(); e.stopPropagation();
    handleBack();
    return;
  }

  if (typing) {
    if (code === 40 || key === 'ArrowDown') {
      e.preventDefault(); e.stopPropagation();
      document.activeElement.blur();
      var firstRes = document.querySelector('#fs-tv-search-results .fs-tv-card') || getEl('fs-tv-search-voice-btn');
      if (firstRes) setFocus(firstRes);
    } else if (code === 38 || key === 'ArrowUp') {
      e.preventDefault(); e.stopPropagation();
      document.activeElement.blur();
      var sNav = document.querySelector('.fs-tv-nav-btn[data-view="search"]') || document.querySelector('.fs-tv-nav-btn');
      if (sNav) setFocus(sNav, { noScroll: true });
    } else if (code === 13 || key === 'Enter') {
      e.preventDefault(); e.stopPropagation();
      if (app.searchTimer) { clearTimeout(app.searchTimer); app.searchTimer = null; }
      var qVal = String(document.activeElement.value || '');
      app.searchQuery = qVal;
      runSearch(qVal);
      document.activeElement.blur();
      var firstHit = document.querySelector('#fs-tv-search-results .fs-tv-card') || getEl('fs-tv-search-voice-btn');
      if (firstHit) setFocus(firstHit);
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

  if (dir) {
    var nowDir = Date.now();
    if (e.repeat || nowDir - app.lastDirKeyAt < 75) return;
    app.lastDirKeyAt = nowDir;
  }

  if (app.player.active && !app.player.drawerOpen && !app.player.errorActive && !app.player.osdVisible) {
    if (dir === 'left') { seekBy(-10); return; }
    if (dir === 'right') { seekBy(10); return; }
    if (isEnter) { togglePlayPause(); return; }
    showOsd(true);
    return;
  }

  if (app.player.active && !app.player.drawerOpen && !app.player.errorActive) showOsd(false);

  if (isEnter) {
    if (!app.focused) { focusDefault(); return; }
    if (app.focused.tagName === 'INPUT') { activateSearchVoice(app.focused); return; }
    app.focused.click();
    return;
  }

  var scope = getScopeEl();
  var list = getCandidates(scope);
  if (!list.length) return;
  if (!app.focused || !scope.contains(app.focused)) { setFocus(list[0]); return; }
  var next = findNext(app.focused, dir, list);
  if (!next && !app.player.active && !app.nativeMode && !app.turnstileActive) {
    if (dir === 'up' && app.focused.closest && app.focused.closest('#fs-tv-main')) {
      next = document.querySelector('.fs-tv-nav-btn.is-active') || document.querySelector('.fs-tv-nav-btn');
    } else if (dir === 'down' && app.focused.closest && app.focused.closest('.fs-tv-nav')) {
      next = document.querySelector('#fs-tv-main [data-nav="1"]');
    }
  }
  if (next) setFocus(next);
}

/* ============================================================================
 * BOOT (FRAME-0 REMOTE LISTENER) & AUDIT HOOK
 * ========================================================================== */
function triggerEmergencyOtaReset() {
  showToast('Clearing OTA cache & reloading built-in app...', 2500);
  try {
    var rws = new WebSocket('ws://localhost:8081');
    rws.onopen = function () {
      try { rws.send(JSON.stringify({ type: 99, payload: { source: 'userscript' } })); } catch (eS) {}
      setTimeout(function () {
        try { rws.close(); } catch (eC) {}
        window.location.reload();
      }, 400);
    };
    rws.onerror = function () {
      setTimeout(function () { window.location.reload(); }, 600);
    };
  } catch (eWs) {
    setTimeout(function () { window.location.reload(); }, 600);
  }
}

function handleWakeRecovery(forceElapsedMs) {
  var elapsed = typeof forceElapsedMs === 'number' ? forceElapsedMs : (app.hiddenAt ? (Date.now() - app.hiddenAt) : 0);
  app.hiddenAt = 0;
  registerTizenKeys();
  if (!app.focused || !app.focused.isConnected) focusDefault();
  if (elapsed >= 60000) {
    rawFetchJson('/api/status', 6000).then(function (res) {
      if (res && res.status === 403 && typeof window.TurnstileReverify === 'function') {
        runTurnstileReverify();
      }
    });
    if (app.player.active && app.player.video && !app.player.errorActive) {
      if (app.player.video.readyState < 2 || app.player.video.error) {
        var resumeAt = (isFinite(app.player.video.currentTime) && app.player.video.currentTime > 1)
          ? app.player.video.currentTime : app.player.pendingSeek;
        loadStreamIndex(app.player.streamIndex, resumeAt);
      }
    }
  }
}

function handleVisibilityChange() {
  if (document.hidden) {
    app.hiddenAt = Date.now();
    setScreenSaverDisabled(false);
    if (app.player.active && app.player.video && app.player.item) {
      saveContinueProgress(app.player.item, app.player.season, app.player.episode, app.player.video.currentTime, app.player.video.duration);
    }
  } else {
    handleWakeRecovery();
  }
}

function boot() {
  if (app.booted) return;
  app.booted = true;

  /* Frame-0 remote control registration BEFORE any network call */
  registerTizenKeys();
  window.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', function () {
    if (!app.focused || !app.focused.isConnected) focusDefault();
  });
  document.addEventListener('focusin', function (ev) {
    if (app.nativeMode || app.turnstileActive) return;
    var host = document.getElementById('fs-app');
    if (host && ev.target && host.contains(ev.target)) {
      try { ev.target.blur(); } catch (eB) {}
      var rt = getEl(ROOT_ID);
      if (rt) { try { rt.focus(); } catch (eF) {} }
    }
  }, true);
  try { window.focus(); } catch (e) {}

  installPopupShield();
  injectStyles();
  buildShell();
  updateNavActive();
  renderHome();

  /* Layer 2: Watch #fs-app (debounced 200ms) for hydrated poster cards if /api/tmdb returns 403 */
  var hostApp = document.getElementById('fs-app');
  if (hostApp && window.MutationObserver) {
    app.domObserver = new MutationObserver(function () {
      if (app.homeShelves.length) { disconnectDomObserver(); return; }
      if (app.domObserverTimer) return;
      app.domObserverTimer = setTimeout(function () {
        app.domObserverTimer = null;
        if (!app.homeShelves.length) tryHarvestDomFallback();
        else disconnectDomObserver();
      }, 200);
    });
    app.domObserver.observe(hostApp, { childList: true, subtree: true });
  }

  watchTurnstileContainer();
  app.sweepTimer = setInterval(sweepClickjackOverlays, 3000);
  loadHomeData(false);
}

function waitForReady() {
  if (isBotChallenge()) {
    setTimeout(waitForReady, 300);
    return;
  }
  boot();
}

window.__FLYSTREAM_TV__ = {
  version: '2.2.0',
  isChallenge: isBotChallenge,
  getState: function () {
    return {
      version: '2.2.0',
      booted: app.booted,
      nativeMode: app.nativeMode,
      turnstileActive: app.turnstileActive,
      view: app.view,
      loadingState: app.loadingState,
      lastHttpStatus: app.lastHttpStatus,
      lastError: app.lastError,
      shelfCount: app.homeShelves.length,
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
      errorActive: app.player.errorActive,
      errorMessage: app.player.errorMessage,
      failedCount: Object.keys(app.player.failedStreams).length,
      qualityChoice: app.player.qualityChoice,
      activeQualityLabel: app.player.activeQualityLabel,
      streamIndex: app.player.streamIndex,
      activeSubId: app.player.activeSubId,
      activeAudioIndex: app.player.activeAudioIndex,
      activeCueText: app.player.activeCueText,
      vttCueCount: app.player.vttCues.length,
      hlsLevels: app.player.hls && app.player.hls.levels ? app.player.hls.levels.length : 0,
      videoSrc: app.player.video ? (app.player.video.getAttribute('src') || '') : '',
      capLevelToPlayerSize: app.player.hls && app.player.hls.config ? app.player.hls.config.capLevelToPlayerSize : null,
      maxBufferLength: app.player.hls && app.player.hls.config ? app.player.hls.config.maxBufferLength : null,
      maxBufferSize: app.player.hls && app.player.hls.config ? app.player.hls.config.maxBufferSize : null,
      backBufferLength: app.player.hls && app.player.hls.config ? app.player.hls.config.backBufferLength : null
    };
  },
  getFocused: function () { return app.focused; },
  openView: function (v) { navigateTo(v, false); },
  openDetail: openDetail,
  startPlayback: startPlayback,
  triggerWakeCheck: handleWakeRecovery,
  applySubtitleChoice: applySubtitleChoice,
  retryCatalog: function () { loadHomeData(true); },
  toggleNativeSiteView: toggleNativeSiteView
};

waitForReady();
