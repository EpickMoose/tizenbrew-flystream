/* FlyStream TV v6.0.0 - Lightning 60fps Obsidian Liquid Glass Samsung Tizen 6.5 Engine
 * Strict ES5 (Acorn ecmaVersion: 5 verified). Chrome-85-safe GPU-composited CSS only.
 * 100% Cinema UI lock (stale-while-revalidate + skeleton cold boot), zero double-toggle keys,
 * ultra-soft Apple-TV glides, sliding glass nav pill, deferred native focus, off-screen culling.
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

var USER_SCRIPT_VERSION = '6.0.0';
var BOOT_START_MS = (window.performance && typeof window.performance.now === 'function')
  ? window.performance.now()
  : Date.now();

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
 * CONSTANTS, PRE-COMPUTED GEOMETRY, SVG ICON LIBRARY & STATE
 * ========================================================================== */
var ORIGIN = 'https://flystream.net';
var ROOT_ID = 'fs-tv-root';
var STYLE_ID = 'fs-tv-styles';
var TOAST_ID = 'fs-tv-toast';
var LIVE_BAR_ID = 'fs-tv-live-bar';
var KEY_HUD_ID = 'fs-tv-key-hud';
var FOCUS_ANCHOR_ID = 'fs-tv-focus-anchor';
var FOCUS_CLASS = 'fs-tv-focus';

var STORE_CONTINUE = 'fs_tv_continue_v2';
var STORE_WATCHLIST = 'fs_tv_watchlist_v2';
var STORE_VIEWER = 'fs_tv_viewer_id';
var STORE_CATALOG_CACHE = 'fs_tv_catalog_cache_v3';
var STORE_SUB_PREFS = 'fs_tv_sub_prefs_v3';
var CATALOG_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

var ALLOWED_HOSTS = { 'flystream.net': true, 'www.flystream.net': true };
var TIZEN_KEYS = ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaFastForward', 'MediaRewind', 'MediaStop', 'ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue'];

/* Pre-computed 1920x1080 layout metrics (Zero getBoundingClientRect() on D-pad!) */
var VIEWPORT_W = 1920;
var CANVAS_H = 1080; /* Full-bleed under floating Liquid Glass pill navbar */
var PAD_X = 72;
var TRACK_VISIBLE_W = VIEWPORT_W - (PAD_X * 2); /* 1776px */
var POSTER_CARD_W = 216;
var POSTER_GAP = 26;
var POSTER_PITCH = POSTER_CARD_W + POSTER_GAP; /* 242px */
var EP_CARD_W = 344;
var EP_GAP = 24;
var EP_PITCH = EP_CARD_W + EP_GAP; /* 368px */
var HERO_H = 516;
var DETAIL_HERO_H = 468;
var SHELF_H = 456;
var EP_SECTION_HEAD_H = 44;
var SEASON_TABS_H = 62;
var EP_ROW_H = 296;
var SEARCH_BAR_H = 192;
var WATCHLIST_HEAD_H = 168;
var GRID_ROW_H = 408;
var GRID_COLS = 7;
var MAX_SHELF_CARDS = 16;
var MAX_GRID_CARDS = 28;
var PLAYBACK_RATES = [0.75, 1, 1.25, 1.5];
var SUB_OFFSETS = [-1.0, -0.5, 0, 0.5, 1.0];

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
  next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M5 5l10 7-10 7V5zM18 5v14"/></svg>',
  archive: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><rect x="3" y="4" width="18" height="4"/><path d="M5 8v12h14V8M10 12h4"/></svg>'
};

var app = {
  booted: false,
  uiMode: 'cinema',     /* cinema | live (100% Cinema UI lock unless user presses Live/Green) */
  nativeMode: false,
  userChoseLive: false,
  cinemaReady: false,
  nativeTargetPath: '',
  autoNativeTriggered: false,
  capturedHeaders: {},
  interceptedCount: 0,
  apiProbeInFlight: false,
  probeDelayTimer: null,
  bootstrapPollTimer: null,
  bootstrapPollTicks: 0,
  focusAnchorTimer: null,
  focusDeferTimer: null,
  isInputFocused: false,
  navPillEl: null,
  navPillMetrics: null,
  swState: 'checking',
  activeDownKeys: {},
  debugHudEnabled: false,
  heroSyncTimer: null,
  activeTrackEl: null,
  homeHeroRefs: null,
  lastKeyCode: 0,
  lastKeyType: '',
  keyDebugTimer: null,
  view: 'home',         /* home | movies | tv | search | watchlist | detail | player */
  viewStack: [],
  views: {},            /* persistent view cache: paneEl, canvasEl, rails, railIndex, inNav, scrollY, totalHeight, shelfMap */
  navNodes: [],
  navIndex: 0,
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
  bootSource: 'none',   /* none | cache | ssr | dom | api */
  bootInteractiveMs: -1,
  stage: '[1/3] Initializing...',
  statusMessage: '[1/3] Checking catalog cache & SSR...',
  lastUrl: '',
  lastHttpStatus: 0,
  lastError: '',
  turnstileState: 'idle',
  reverifyPromise: null,
  hardBootWatchdog: null,
  shelfQueueTimer: null,
  domObserver: null,
  domObserverTimer: null,
  turnstileObserver: null,
  turnstileActive: false,
  categoryTimers: {},
  detailRequestId: 0,
  seasonRequestId: 0,
  sweepTimer: null,
  lastBodyChildren: 0,
  blockedPopups: 0,
  removedOverlays: 0,
  voiceRec: null,
  hiddenAt: 0,
  lastDirKeyAt: 0,
  blueResetCount: 0,
  blueResetAt: 0,
  metrics: {
    homeFullRenders: 0,
    homeShelfAppends: 0,
    backRestores: 0,
    dpadMoves: 0,
    seekCommitCount: 0
  },
  player: {
    active: false,
    adoptedMode: false,
    adoptPollTimer: null,
    adoptListeners: null,
    lastPlayToggleAt: 0,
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
    subPrefs: { size: 'normal', bg: 'box', offset: 0 },
    vttCues: [],
    activeCueText: '',
    audioTracks: [],
    activeAudioIndex: 0,
    qualityChoice: 'auto',
    activeQualityLabel: 'Auto',
    activeBitrateMbps: 0,
    activeDeliveryType: 'HLS',
    playbackRate: 1,
    osdVisible: false,
    osdTimer: null,
    osdNodes: [],
    osdIndex: 0,
    drawerOpen: false,
    drawerNodes: [],
    drawerIndex: 0,
    statusNodes: [],
    statusIndex: 0,
    upNextVisible: false,
    upNextDismissed: false,
    upNextCountdown: 15,
    upNextTimer: null,
    upNextNodes: [],
    upNextIndex: 0,
    saveTimer: null,
    heartbeatTimer: null,
    hls: null,
    video: null,
    pendingSeek: 0,
    seekBaseTime: null,
    seekDelta: 0,
    seekCommitTimer: null
  }
};

/* ============================================================================
 * MODULE B: HELPERS, STORAGE, CATALOG CACHE & SESSION HANDSHAKE
 * ========================================================================== */
function nowPerfMs() {
  return (window.performance && typeof window.performance.now === 'function')
    ? window.performance.now()
    : Date.now();
}

function markInteractive(source) {
  if (app.bootInteractiveMs < 0) {
    app.bootInteractiveMs = Math.round(nowPerfMs() - BOOT_START_MS);
    app.bootSource = source || app.bootSource;
  }
}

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

function stopEvt(e) {
  if (!e) return;
  if (typeof e.preventDefault === 'function') e.preventDefault();
  if (typeof e.stopPropagation === 'function') e.stopPropagation();
  if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
}

function makeButton(className, iconName, label, onClick) {
  var btn = el('button', className);
  btn.type = 'button';
  btn.setAttribute('data-nav', '1');
  if (iconName) btn.appendChild(makeIcon(iconName));
  if (label) btn.appendChild(el('span', 'fs-tv-btn-label', label));
  if (typeof onClick === 'function') {
    btn.addEventListener('click', function (ev) {
      var now = Date.now();
      if (btn.__fsLastClickAt && (now - btn.__fsLastClickAt) < 250) {
        stopEvt(ev);
        return;
      }
      btn.__fsLastClickAt = now;
      onClick(ev);
    });
  }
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

function loadSubPrefs() {
  var saved = readJsonStore(STORE_SUB_PREFS, null);
  if (saved && typeof saved === 'object') {
    app.player.subPrefs = {
      size: saved.size === 'large' ? 'large' : 'normal',
      bg: saved.bg === 'shadow' ? 'shadow' : 'box',
      offset: isFinite(Number(saved.offset)) ? Math.max(-1, Math.min(1, Number(saved.offset))) : 0
    };
  }
  return app.player.subPrefs;
}

function saveSubPrefs() {
  writeJsonStore(STORE_SUB_PREFS, app.player.subPrefs);
}

function readCatalogCache(allowStale) {
  var raw = readJsonStore(STORE_CATALOG_CACHE, null);
  if (!raw || !Array.isArray(raw.shelves) || !raw.shelves.length) return null;
  var age = Date.now() - (Number(raw.ts) || 0);
  if (!allowStale && (age < 0 || age > CATALOG_CACHE_TTL_MS)) return null;
  return raw;
}

function saveCatalogCache() {
  if (!app.homeShelves.length) return;
  var shelves = [];
  for (var i = 0; i < app.homeShelves.length; i++) {
    shelves.push({
      key: app.homeShelves[i].key,
      title: app.homeShelves[i].title,
      items: app.homeShelves[i].items.slice(0, 24)
    });
  }
  writeJsonStore(STORE_CATALOG_CACHE, {
    ts: Date.now(),
    hero: app.heroItem || (shelves[0] && shelves[0].items[0]) || null,
    shelves: shelves
  });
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
  if (app.views.watchlist) app.views.watchlist.dirty = true;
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
  var target = size || 'w342';
  var s = String(path);
  if (s.indexOf('data:') === 0) return s;
  if (/\/(?:original|w\d+)\//i.test(s)) {
    return s.replace(/\/(?:original|w\d+)\//i, '/' + target + '/');
  }
  if (s.indexOf('http://') === 0 || s.indexOf('https://') === 0 || s.indexOf('/api/tmdb-image/') === 0) return s;
  return '/api/tmdb-image/' + target + (s.charAt(0) === '/' ? s : '/' + s);
}

function preloadBackdropInto(imgEl, url) {
  if (!imgEl || !url) return;
  var pre = new window.Image();
  pre.decoding = 'async';
  pre.onload = function () {
    imgEl.src = url;
    imgEl.classList.add('is-loaded');
  };
  pre.onerror = function () {
    imgEl.classList.remove('is-loaded');
  };
  pre.src = url;
}

function withTimeout(promise, ms, label) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var t = setTimeout(function () {
      if (done) return;
      done = true;
      reject(new Error(label || ('Timeout after ' + ms + 'ms')));
    }, ms || 3500);
    Promise.resolve(promise).then(function (val) {
      if (done) return;
      done = true;
      clearTimeout(t);
      resolve(val);
    }, function (err) {
      if (done) return;
      done = true;
      clearTimeout(t);
      reject(err);
    });
  });
}

function formatTelemetryLine() {
  var u = app.lastUrl ? app.lastUrl.split('?')[0] : 'none';
  var httpStr = app.lastHttpStatus ? ('HTTP ' + app.lastHttpStatus) : 'pending';
  var errStr = app.lastError ? (' | Err: ' + app.lastError) : '';
  return 'Stage: ' + app.stage + ' | URL: ' + u + ' | ' + httpStr + ' | Turnstile: ' + app.turnstileState + errStr;
}

function setBootStage(stageMsg) {
  app.stage = stageMsg;
  app.statusMessage = stageMsg;
  updateLoadingStatusText();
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

function suppressHostParasites() {
  try {
    var host = document.getElementById('fs-app');
    if (!host) return;
    var media = host.querySelectorAll('video, audio');
    for (var i = 0; i < media.length; i++) {
      try { if (!media[i].paused) media[i].pause(); } catch (eM) {}
    }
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
  return !!tc.querySelector('.cf-turnstile, iframe[src*="challenges.cloudflare.com"]');
}

function retryAfterTurnstile() {
  if (app.player.active && (!app.player.streams.length || app.player.errorActive)) {
    startPlayback(app.player.item, app.player.season, app.player.episode, app.player.pendingSeek);
  } else if (!app.homeShelves.length && !app.apiProbeInFlight) {
    loadHomeData(true);
  } else if (app.view === 'movies' && !app.movieShelves.length) {
    loadMoviesData();
  } else if (app.view === 'tv' && !app.tvShelves.length) {
    loadTvData();
  }
}

function setTurnstileVisible(visible) {
  var nextVis = !!visible;
  if (app.turnstileActive === nextVis) return;
  var tc = document.getElementById('turnstile-container');
  var banner = getEl('fs-tv-turnstile-banner');
  app.turnstileActive = nextVis;
  if (nextVis) {
    if (document.body) document.body.classList.add('fs-tv-turnstile-open');
    if (tc) {
      tc.classList.add('fs-tv-turnstile-live');
      tc.removeAttribute('aria-hidden');
      tc.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:2147483647;width:auto;height:auto;min-width:340px;min-height:90px;overflow:visible;background:#0E131E;border:2px solid #7CC4FF;border-radius:20px;padding:24px;opacity:1;pointer-events:auto;';
    }
    if (!banner && document.body) {
      banner = el('div', 'fs-tv-turnstile-banner');
      banner.id = 'fs-tv-turnstile-banner';
      var tWrap = el('div', 'fs-tv-turnstile-text');
      tWrap.appendChild(el('div', 'fs-tv-eyebrow', 'Browser check'));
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
    if (document.body) document.body.classList.remove('fs-tv-turnstile-open');
    if (tc) {
      tc.classList.remove('fs-tv-turnstile-live');
      tc.setAttribute('aria-hidden', 'true');
      tc.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    }
    if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
    if (app.booted && !app.player.active) focusCurrentView();
  }
}

function stopBootstrapPoller() {
  if (app.bootstrapPollTimer) {
    clearInterval(app.bootstrapPollTimer);
    app.bootstrapPollTimer = null;
  }
}

/* Zero-lock 500ms bootstrap poller (auto-stops after 10s; checks Turnstile only, never blocks live site!) */
function startBootstrapPoller() {
  stopBootstrapPoller();
  app.bootstrapPollTicks = 0;
  app.bootstrapPollTimer = setInterval(function () {
    app.bootstrapPollTicks += 1;
    var tc = document.getElementById('turnstile-container');
    if (tc) {
      var hasWidget = hasTurnstileWidget(tc);
      if (hasWidget && !app.turnstileActive) {
        setTurnstileVisible(true);
      } else if (!hasWidget && app.turnstileActive && !app.reverifyPromise) {
        setTurnstileVisible(false);
        if (hasTurnstileToken(tc)) retryAfterTurnstile();
      }
    }
    if (app.bootstrapPollTicks >= 20 || (app.cinemaReady && !app.turnstileActive)) {
      stopBootstrapPoller();
    }
  }, 500);
}

function stopLiveHeartbeat() {}
function startLiveHeartbeat() {}

function startFocusAnchorHeartbeat() {
  if (app.focusAnchorTimer) return;
  app.focusAnchorTimer = setInterval(function () {
    try {
      if (app.turnstileActive) return;
      var ae = document.activeElement;
      if (!ae || ae === document.body || ae === document.documentElement) {
        if (app.focused && app.focused.isConnected && app.focused.tagName !== 'INPUT') {
          safeNativeFocus(app.focused);
        } else {
          var anchor = getEl(FOCUS_ANCHOR_ID);
          if (anchor) safeNativeFocus(anchor);
        }
      }
    } catch (e) {}
  }, 1000);
}

function checkServiceWorkerState() {
  try {
    if (!navigator || !navigator.serviceWorker || typeof navigator.serviceWorker.getRegistrations !== 'function') {
      app.swState = 'unsupported';
      return;
    }
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      app.swState = (regs && regs.length) ? ('active(' + regs.length + ')') : 'none';
    }).catch(function () {
      app.swState = 'error';
    });
  } catch (eSw) {
    app.swState = 'none';
  }
}

function runTurnstileReverify() {
  if (app.reverifyPromise) return app.reverifyPromise;
  if (typeof window.TurnstileReverify !== 'function') {
    app.turnstileState = 'unavailable';
    updateLoadingStatusText();
    return Promise.resolve(false);
  }
  app.loadingState = 'verifying';
  app.turnstileState = 'verifying';
  setBootStage('[2/3] Verifying FlyStream session (4.5s cap)...');
  setTurnstileVisible(true);

  app.reverifyPromise = withTimeout(
    Promise.resolve().then(function () { return window.TurnstileReverify(); }),
    4500,
    'Turnstile timed out (4.5s)'
  ).then(function (ok) {
    app.reverifyPromise = null;
    app.turnstileState = ok ? 'verified' : 'failed';
    setTurnstileVisible(false);
    updateLoadingStatusText();
    return !!ok;
  }).catch(function (err) {
    app.reverifyPromise = null;
    app.turnstileState = 'timeout';
    app.lastError = (err && err.message) ? err.message : 'Turnstile failed';
    setTurnstileVisible(false);
    updateLoadingStatusText();
    return false;
  });
  return app.reverifyPromise;
}

function rawFetchJson(url, timeoutMs) {
  var tMs = timeoutMs || 3500;
  app.lastUrl = url;
  updateLoadingStatusText();
  var ctrl = typeof window.AbortController === 'function' ? new window.AbortController() : null;
  var abortTimer = null;
  if (ctrl) {
    abortTimer = setTimeout(function () {
      try { ctrl.abort(); } catch (e) {}
    }, tMs);
  }
  var hdrs = { 'Accept': 'application/json' };
  var capKeys = Object.keys(app.capturedHeaders || {});
  for (var hi = 0; hi < capKeys.length; hi++) {
    hdrs[capKeys[hi]] = app.capturedHeaders[capKeys[hi]];
  }
  var opts = {
    method: 'GET',
    credentials: 'include',
    headers: hdrs
  };
  if (ctrl) opts.signal = ctrl.signal;

  var fetchFn = window.__FS_ORIG_FETCH__ || window.fetch;
  var fetchWork = fetchFn.call(window, url, opts).then(function (res) {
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
  });

  return withTimeout(fetchWork, tMs, 'Timeout after ' + (tMs / 1000).toFixed(1) + 's').then(function (out) {
    if (abortTimer) clearTimeout(abortTimer);
    return out;
  }).catch(function (err) {
    if (abortTimer) clearTimeout(abortTimer);
    var msg = err && err.name === 'AbortError'
      ? ('Timeout after ' + (tMs / 1000).toFixed(1) + 's')
      : (err && err.message ? err.message : 'Network error');
    return { ok: false, status: 0, data: null, error: msg };
  });
}

function captureSessionHeader(k, v) {
  if (!k || !v) return;
  var lk = String(k).toLowerCase();
  if (lk.indexOf('x-') === 0 || lk === 'authorization') {
    app.capturedHeaders[k] = String(v);
  }
}

function shelfMetaFromApiUrl(urlStr) {
  var u = String(urlStr || '').toLowerCase();
  if (u.indexOf('/api/tmdb/trending/movie') !== -1) return { key: 'trending-movie', title: 'Trending Films', type: 'movie' };
  if (u.indexOf('/api/tmdb/trending/tv') !== -1) return { key: 'trending-tv', title: 'Trending Series', type: 'tv' };
  if (u.indexOf('/api/tmdb/movie/popular') !== -1) return { key: 'popular-movie', title: 'Popular Films', type: 'movie' };
  if (u.indexOf('/api/tmdb/tv/popular') !== -1) return { key: 'popular-tv', title: 'Popular Series', type: 'tv' };
  if (u.indexOf('/api/tmdb/movie/top_rated') !== -1) return { key: 'top-movie', title: 'Top Rated Films', type: 'movie' };
  if (u.indexOf('/api/tmdb/tv/top_rated') !== -1) return { key: 'top-tv', title: 'Top Rated Series', type: 'tv' };
  if (u.indexOf('/api/tmdb/discover/movie') !== -1) return { key: 'discover-movie', title: 'Featured Films', type: 'movie' };
  if (u.indexOf('/api/tmdb/discover/tv') !== -1) return { key: 'discover-tv', title: 'Featured Series', type: 'tv' };
  return { key: 'svelte-featured', title: 'Featured on FlyStream', type: null };
}

function ingestInterceptedApiResponse(urlStr, data) {
  if (!data || typeof data !== 'object') return;
  var u = String(urlStr || '');
  app.interceptedCount += 1;
  if (u.indexOf('/api/status') !== -1) {
    if (data.turnstileVerified) {
      app.turnstileState = 'verified';
      updateLoadingStatusText();
      if (app.booted && !app.homeShelves.length && !app.apiProbeInFlight) {
        setTimeout(function () {
          if (!app.homeShelves.length && !app.apiProbeInFlight) loadHomeData(false);
        }, 50);
      }
    }
    return;
  }
  if (u.indexOf('/api/tmdb/') !== -1 && Array.isArray(data.results) && data.results.length) {
    var meta = shelfMetaFromApiUrl(u);
    var items = mapTitles(data, meta.type);
    if (!items.length) return;
    app.lastUrl = u;
    app.lastHttpStatus = 200;
    app.lastError = '';
    var wasFallback = app.loadingState === 'fallback';
    app.loadingState = 'ready';
    app.cinemaReady = true;
    if (!app.heroItem || app.heroItem.isDomFallback || !app.heroItem.backdropPath) {
      app.heroItem = items[0];
    }
    markInteractive('svelte-intercept');
    if (app.booted) {
      if (wasFallback) {
        app.homeShelves = [{ key: meta.key, title: meta.title, items: items }];
        renderHomeFull();
      } else {
        upsertHomeShelfData(meta.key, meta.title, items);
      }
      saveCatalogCache();
      markCatalogReady();
      if (app.uiMode === 'live' && !app.userChoseLive && !app.player.active) {
        switchUiMode('cinema', false);
      }
    } else {
      var exists = false;
      for (var i = 0; i < app.homeShelves.length; i++) {
        if (app.homeShelves[i].key === meta.key) { app.homeShelves[i].items = items; exists = true; break; }
      }
      if (!exists) app.homeShelves.push({ key: meta.key, title: meta.title, items: items });
      saveCatalogCache();
    }
  }
}

function installNetworkInterceptors() {
  try {
    if (typeof window.fetch === 'function' && !window.__FS_ORIG_FETCH__) {
      var origFetch = window.fetch;
      window.__FS_ORIG_FETCH__ = origFetch;
      window.fetch = function (input, init) {
        var urlStr = typeof input === 'string' ? input : (input && input.url ? String(input.url) : '');
        try {
          if (init && init.headers) {
            if (typeof init.headers.forEach === 'function') {
              init.headers.forEach(function (v, k) { captureSessionHeader(k, v); });
            } else if (typeof init.headers === 'object') {
              var ks = Object.keys(init.headers);
              for (var i = 0; i < ks.length; i++) captureSessionHeader(ks[i], init.headers[ks[i]]);
            }
          }
        } catch (eH) {}
        var p = origFetch.apply(window, arguments);
        try {
          if (p && typeof p.then === 'function' && urlStr && (urlStr.indexOf('/api/tmdb/') !== -1 || urlStr.indexOf('/api/status') !== -1)) {
            p.then(function (res) {
              try {
                if (res && res.ok && typeof res.clone === 'function') {
                  res.clone().json().then(function (data) {
                    ingestInterceptedApiResponse(urlStr, data);
                  }).catch(function () {});
                }
              } catch (eCl) {}
            }).catch(function () {});
          }
        } catch (eP) {}
        return p;
      };
    }
  } catch (eF) {}

  try {
    if (typeof window.XMLHttpRequest === 'function' && window.XMLHttpRequest.prototype && !window.XMLHttpRequest.prototype.__fsHooked) {
      var origOpen = window.XMLHttpRequest.prototype.open;
      var origSetHdr = window.XMLHttpRequest.prototype.setRequestHeader;
      var origSend = window.XMLHttpRequest.prototype.send;
      window.XMLHttpRequest.prototype.__fsHooked = true;
      window.XMLHttpRequest.prototype.open = function (method, url) {
        this.__fsUrl = String(url || '');
        return origOpen.apply(this, arguments);
      };
      window.XMLHttpRequest.prototype.setRequestHeader = function (k, v) {
        captureSessionHeader(k, v);
        return origSetHdr.apply(this, arguments);
      };
      window.XMLHttpRequest.prototype.send = function () {
        var self = this;
        if (self.__fsUrl && (self.__fsUrl.indexOf('/api/tmdb/') !== -1 || self.__fsUrl.indexOf('/api/status') !== -1)) {
          self.addEventListener('load', function () {
            try {
              if (self.status >= 200 && self.status < 300 && self.responseText) {
                ingestInterceptedApiResponse(self.__fsUrl, JSON.parse(self.responseText));
              }
            } catch (eX) {}
          });
        }
        return origSend.apply(this, arguments);
      };
    }
  } catch (eXhr) {}
}

/* Install fetch/XHR interceptors IMMEDIATELY before SvelteKit bootstraps! */
installNetworkInterceptors();

function apiFetch(path, params, allowReverify, timeoutMs) {
  var url = path + qs(params);
  var tMs = timeoutMs || 3500;
  return rawFetchJson(url, tMs).then(function (res) {
    app.lastHttpStatus = res.status;
    if (!res.ok) app.lastError = res.error;
    updateLoadingStatusText();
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
  if (g.indexOf(16) === -1) return false;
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

function extractSsrCatalog() {
  var items = [];
  var seen = {};
  function addRaw(raw) {
    if (!raw || items.length >= 24) return;
    var mt = raw.media_type || (raw.first_air_date ? 'tv' : 'movie');
    var t = titleFrom(raw, mt);
    if (!t || (!t.posterPath && !t.backdropPath)) return;
    var k = t.mediaType + ':' + t.id;
    if (seen[k]) return;
    seen[k] = true;
    items.push(t);
  }
  try {
    var t0 = nowPerfMs();
    var scripts = document.scripts || document.querySelectorAll('script');
    for (var i = 0; i < scripts.length && items.length < 24; i++) {
      if (nowPerfMs() - t0 > 25) break;
      var sc = scripts[i];
      if (!sc || sc.src) continue;
      var txt = String(sc.textContent || '');
      if (!txt || txt.length > 250000) continue;
      if (txt.indexOf('__FLYSTREAM_TV_LOADED__') !== -1) continue;
      if (txt.indexOf('poster_path') === -1) continue;

      var reArr = /["']?results["']?\s*:\s*\[/g;
      var mArr;
      while ((mArr = reArr.exec(txt)) !== null && items.length < 24) {
        if (nowPerfMs() - t0 > 25) break;
        var start = mArr.index + mArr[0].length - 1;
        var depth = 0;
        var inStr = false;
        var esc = false;
        var end = -1;
        var lim = Math.min(txt.length, start + 80000);
        for (var j = start; j < lim; j++) {
          var ch = txt.charAt(j);
          if (inStr) {
            if (esc) esc = false;
            else if (ch === '\\') esc = true;
            else if (ch === '"') inStr = false;
          } else {
            if (ch === '"') inStr = true;
            else if (ch === '[') depth += 1;
            else if (ch === ']') {
              depth -= 1;
              if (depth === 0) { end = j + 1; break; }
            }
          }
        }
        if (end > start) {
          try {
            var parsed = JSON.parse(txt.slice(start, end));
            if (Array.isArray(parsed)) {
              for (var pi = 0; pi < parsed.length; pi++) addRaw(parsed[pi]);
            }
          } catch (eJson) {}
        }
      }
    }
  } catch (eSsr) {}
  return items;
}

function harvestDomTitles() {
  var items = [];
  var seen = {};
  var links = document.querySelectorAll('#fs-app a[href*="/movie/"], #fs-app a[href*="/tv/"]');
  for (var i = 0; i < links.length && items.length < 24; i++) {
    var a = links[i];
    var href = a.getAttribute('href') || '';
    var m = /\/(movie|tv)\/(\d+)/.exec(href);
    if (!m) continue;
    var img = a.querySelector('img');
    var isPosterLink = a.classList && a.classList.contains('poster');
    if (!img && !isPosterLink) continue;
    var k = m[1] + ':' + m[2];
    if (seen[k]) continue;
    seen[k] = true;
    var titleEl = a.querySelector('.title, h3, h4, span');
    var src = img ? (img.getAttribute('src') || img.getAttribute('data-src')) : null;
    var label = (titleEl && String(titleEl.textContent || '').trim()) || String(a.getAttribute('aria-label') || '').trim() || ('Title ' + m[2]);
    items.push({
      mediaType: m[1],
      id: Number(m[2]),
      name: label,
      posterPath: src,
      backdropPath: src,
      year: '',
      vote: null,
      overview: '',
      isDomFallback: true
    });
  }
  return items;
}

/* ============================================================================
 * MODULE C: HARDWARE KEYS, POPUP SHIELD & ZERO-JANK CHROME-85 CSS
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
    var kids = document.body.children;
    if (kids.length === app.lastBodyChildren) return;
    app.lastBodyChildren = kids.length;
    var vw = window.innerWidth || VIEWPORT_W;
    var vh = window.innerHeight || 1080;
    for (var i = kids.length - 1; i >= 0; i--) {
      var node = kids[i];
      if (!node || node.nodeType !== 1) continue;
      if (node.id === 'fs-app' || node.id === ROOT_ID || node.id === TOAST_ID || node.id === LIVE_BAR_ID || node.id === KEY_HUD_ID || node.id === FOCUS_ANCHOR_ID || node.id === 'turnstile-container' || node.id === 'fs-tv-player-wrap' || node.id === 'fs-tv-drawer' || node.id === 'fs-tv-turnstile-banner') continue;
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
          app.lastBodyChildren = document.body.children.length;
        }
      }
    }
  } catch (e) {}
}

function injectStyles() {
  if (getEl(STYLE_ID)) return;
  var css = [
    'html, body { background: #06080D !important; color: #F4F7FC !important; margin: 0 !important; padding: 0 !important; width: 100% !important; min-height: 100vh !important; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif !important; }',
    'body.fs-tv-active { overflow: hidden !important; height: 100% !important; }',
    /* Kill dual-DOM layout/paint/compositor completely when Cinema UI is active! */
    'body.fs-tv-active:not(.fs-tv-adopt-player):not(.fs-tv-turnstile-open) #fs-app { display: none !important; }',
    'body.fs-tv-active.fs-tv-turnstile-open #fs-app { display: block !important; opacity: 0.02 !important; pointer-events: none !important; position: fixed !important; top: 0 !important; left: 0 !important; width: 100% !important; height: 100% !important; z-index: 1 !important; }',
    /* Seamless Web-Player Adoption Mode: surface real #player-slot video beneath Liquid Glass OSD */
    'body.fs-tv-active.fs-tv-adopt-player #fs-app { display: block !important; position: fixed !important; top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important; width: 100% !important; height: 100% !important; z-index: 2147483490 !important; background: #000000 !important; overflow: hidden !important; }',
    'body.fs-tv-active.fs-tv-adopt-player #fs-app header, body.fs-tv-active.fs-tv-adopt-player #fs-app nav, body.fs-tv-active.fs-tv-adopt-player #fs-app footer, body.fs-tv-active.fs-tv-adopt-player #fs-app .rp__controls, body.fs-tv-active.fs-tv-adopt-player #fs-app .rp__top, body.fs-tv-active.fs-tv-adopt-player #fs-app .rp__bottom, body.fs-tv-active.fs-tv-adopt-player #fs-app .rp__overlay, body.fs-tv-active.fs-tv-adopt-player #fs-app .rp__back, body.fs-tv-active.fs-tv-adopt-player #fs-app .rp__spinner, body.fs-tv-active.fs-tv-adopt-player #fs-app .rp__status { opacity: 0 !important; pointer-events: none !important; visibility: hidden !important; }',
    'body.fs-tv-active.fs-tv-adopt-player #player-slot, body.fs-tv-active.fs-tv-adopt-player #player-slot video, body.fs-tv-active.fs-tv-adopt-player #fs-app video { position: fixed !important; top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important; width: 100% !important; height: 100% !important; object-fit: contain !important; background: #000000 !important; z-index: 2147483495 !important; visibility: visible !important; opacity: 1 !important; }',
    'body.fs-tv-active.fs-tv-adopt-player #fs-tv-player-wrap { background: transparent !important; pointer-events: none !important; }',
    'body.fs-tv-active.fs-tv-adopt-player #fs-tv-player-wrap > video { display: none !important; }',
    'body.fs-tv-active.fs-tv-adopt-player #fs-tv-osd-top, body.fs-tv-active.fs-tv-adopt-player #fs-tv-osd-bottom, body.fs-tv-active.fs-tv-adopt-player #fs-tv-upnext, body.fs-tv-active.fs-tv-adopt-player #fs-tv-player-status, body.fs-tv-active.fs-tv-adopt-player #fs-tv-drawer { pointer-events: auto !important; }',
    '#season-snow, html.season-fx::before, html.season-fx::after, aside.welcome, div.banner.info, #fs-lang-fab, .flycast-prompt { display: none !important; visibility: hidden !important; pointer-events: none !important; animation: none !important; }',
    'body.fs-tv-active #fs-app *, body.fs-tv-active canvas { animation: none !important; }',
    /* Chromium 85 compatibility patches for live flystream.net SvelteKit stylesheets */
    'body.fs-tv-live-mode { min-height: 100vh !important; overflow-x: hidden !important; overflow-y: auto !important; }',
    'body.fs-tv-live-mode .sheet { top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important; }',
    'body.fs-tv-live-mode .sheet .card { max-height: 90vh !important; }',
    'body.fs-tv-live-mode .top > * { pointer-events: auto !important; }',
    'body.fs-tv-live-mode .face svg, body.fs-tv-live-mode .face img { width: 100%; height: 100%; object-fit: cover; display: block; }',
    'body.fs-tv-live-mode .choice-pills .pill { flex: 1; padding-left: 10px; padding-right: 10px; }',
    'body.fs-tv-live-mode .pm { background: #0E131E !important; color: #F4F7FC !important; border: 1px solid rgba(255,255,255,0.18) !important; border-radius: 16px !important; }',
    'body.fs-tv-native-nav .' + FOCUS_CLASS + ' { outline: 3px solid #7CC4FF !important; outline-offset: 2px !important; position: relative !important; z-index: 2147483600 !important; }',
    /* Floating Obsidian Liquid Glass Live Bar (no 500ms text thrashing!) */
    '.fs-tv-live-bar { position: fixed; top: 16px; right: 24px; z-index: 2147483635; background: linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 45%, rgba(12,17,28,0.88) 100%); color: #F4F7FC; border: 1px solid rgba(255,255,255,0.18); border-radius: 999px; padding: 6px 8px 6px 18px; display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-live-bar.is-hidden { display: none !important; }',
    '.fs-tv-live-hb { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 13px; font-weight: 600; color: #C6D0E0; margin-right: 14px; white-space: nowrap; }',
    '.fs-tv-live-btn { background: linear-gradient(180deg, #FFFFFF 0%, #E7EEF8 100%); color: #06080D; border: 1px solid rgba(255,255,255,0.9); border-radius: 999px; padding: 7px 16px; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap; }',
    /* Toggleable Key Debug HUD (off by default, Yellow 405 toggles) */
    '.fs-tv-key-hud { position: fixed; left: 24px; bottom: 24px; z-index: 2147483645; background: rgba(14,19,30,0.94); color: #7CC4FF; border: 1px solid rgba(124,196,255,0.55); border-radius: 999px; padding: 7px 16px; font-family: Consolas, "Courier New", monospace; font-size: 13px; font-weight: 700; pointer-events: none; display: none; }',
    '.fs-tv-key-hud.is-visible { display: block; }',
    '.fs-tv-focus-anchor { position: fixed; left: 0; top: 0; width: 1px; height: 1px; opacity: 0.01; border: 0; padding: 0; background: transparent; pointer-events: none; }',
    /* Obsidian Liquid Glass Root Stage with baked ambient radial glow (zero filter cost) */
    '#' + ROOT_ID + ' { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 2147483000; background: radial-gradient(ellipse 90% 55% at 78% 12%, rgba(64,116,184,0.20) 0%, rgba(14,19,30,0.12) 48%, rgba(6,8,13,0) 75%), radial-gradient(ellipse 70% 50% at 15% 88%, rgba(40,78,130,0.12) 0%, rgba(6,8,13,0) 70%), #06080D; color: #F4F7FC; overflow: hidden; outline: none; }',
    '#' + ROOT_ID + '.is-hidden { display: none !important; }',
    /* Floating Liquid Glass Pill Navbar */
    '.fs-tv-nav { position: fixed; top: 24px; left: 72px; right: 72px; height: 64px; box-sizing: border-box; display: flex; flex-direction: row; align-items: center; justify-content: space-between; z-index: 40; pointer-events: none; }',
    '.fs-tv-brand-pill { pointer-events: auto; height: 50px; padding: 0 22px; border-radius: 999px; background: linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 50%, rgba(10,14,22,0.78) 100%); border: 1px solid rgba(255,255,255,0.18); display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-brand-dot { width: 10px; height: 10px; border-radius: 999px; background: #7CC4FF; margin-right: 10px; }',
    '.fs-tv-brand { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; color: #F4F7FC; }',
    '.fs-tv-nav-links { position: relative; pointer-events: auto; height: 56px; padding: 5px; box-sizing: border-box; border-radius: 999px; background: linear-gradient(155deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 46%, rgba(10,14,22,0.82) 100%); border: 1px solid rgba(255,255,255,0.18); display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-nav-pill { position: absolute; top: 5px; left: 0; width: 100px; height: 44px; border-radius: 999px; background: rgba(255,255,255,0.18); border: 1px solid rgba(255,255,255,0.28); transform-origin: 0 50%; transform: translate3d(5px, 0, 0) scaleX(1); transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out; pointer-events: none; z-index: 0; opacity: 1; }',
    '.fs-tv-nav-btn { position: relative; z-index: 1; height: 44px; background: transparent; color: #C6D0E0; border: 1px solid transparent; border-radius: 999px; padding: 0 22px; margin: 0 2px; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 17px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; white-space: nowrap; transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out; }',
    '.fs-tv-nav-btn.is-active { color: #F4F7FC; }',
    '.fs-tv-nav-live { pointer-events: auto; height: 48px; background: linear-gradient(155deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 50%, rgba(10,14,22,0.78) 100%); color: #C6D0E0; border: 1px solid rgba(255,255,255,0.18); border-radius: 999px; padding: 0 20px; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 16px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; white-space: nowrap; transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-ico { display: inline-flex; align-items: center; justify-content: center; margin-right: 9px; line-height: 0; }',
    '.fs-tv-btn-label { display: inline-block; }',
    /* Full-Bleed View Cache Container (STRICT max 2 simultaneous will-change layers!) */
    '.fs-tv-main { position: absolute; top: 0; right: 0; bottom: 0; left: 0; overflow: hidden; width: 100%; height: 100%; }',
    '.fs-tv-view-pane { position: absolute; top: 0; right: 0; bottom: 0; left: 0; overflow: hidden; display: none; opacity: 0; transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-view-pane.is-visible { display: block; opacity: 1; }',
    '.fs-tv-canvas { position: relative; width: 100%; transform: translate3d(0, 0, 0); transition: transform 360ms cubic-bezier(0.16, 1, 0.3, 1); }',
    '.fs-tv-view-pane.is-visible > .fs-tv-canvas { will-change: transform; }',
    /* Full-Bleed Cinematic Hero Stage */
    '.fs-tv-hero { position: relative; width: 100%; height: 516px; box-sizing: border-box; overflow: hidden; background: #0E131E; }',
    '.fs-tv-hero-detail { height: 468px; }',
    '.fs-tv-hero-img { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-hero-img.is-loaded { opacity: 0.78; }',
    '.fs-tv-hero-scrim { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: linear-gradient(90deg, rgba(6,8,13,0.96) 0%, rgba(6,8,13,0.82) 34%, rgba(6,8,13,0.18) 72%, rgba(6,8,13,0.08) 100%), linear-gradient(0deg, #06080D 0%, rgba(6,8,13,0.72) 18%, rgba(6,8,13,0.12) 48%, rgba(6,8,13,0.34) 100%); }',
    '.fs-tv-hero-content { position: relative; z-index: 2; padding: 146px 72px 0 72px; max-width: 840px; transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-hero-detail .fs-tv-hero-content { padding-top: 114px; }',
    '.fs-tv-hero-content.is-swapping { opacity: 0.35; }',
    '.fs-tv-eyebrow { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 15px; font-weight: 600; color: #7CC4FF; margin-bottom: 10px; }',
    '.fs-tv-hero-title { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 68px; font-weight: 700; line-height: 1.04; letter-spacing: -0.03em; color: #F4F7FC; margin: 0 0 14px 0; max-height: 144px; overflow: hidden; }',
    '.fs-tv-hero-meta { display: flex; flex-direction: row; align-items: center; flex-wrap: wrap; font-size: 16px; font-weight: 600; color: #C6D0E0; margin-bottom: 18px; }',
    '.fs-tv-meta-item { margin-right: 18px; font-variant-numeric: tabular-nums; }',
    '.fs-tv-meta-pill { background: linear-gradient(155deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%); border: 1px solid rgba(255,255,255,0.22); border-radius: 999px; color: #F4F7FC; padding: 4px 13px; margin-right: 10px; font-size: 13px; font-weight: 700; }',
    '.fs-tv-meta-pill-accent { background: rgba(124,196,255,0.18); border-color: rgba(124,196,255,0.42); color: #BFE2FF; }',
    '.fs-tv-rating { color: #F4F7FC; font-weight: 700; }',
    '.fs-tv-hero-desc { font-size: 19px; line-height: 1.48; color: #C6D0E0; margin: 0 0 28px 0; max-width: 56ch; max-height: 58px; overflow: hidden; }',
    '.fs-tv-actions { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-btn { height: 54px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.20); padding: 0 28px; margin-right: 14px; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 18px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; transition: transform 190ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms cubic-bezier(0.22, 1, 0.36, 1); transform: translate3d(0, 0, 0) scale(1); }',
    '.fs-tv-btn-primary { background: linear-gradient(180deg, #FFFFFF 0%, #E7EEF8 100%); color: #06080D; border-color: rgba(255,255,255,0.92); }',
    '.fs-tv-btn-secondary { background: linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 48%, rgba(12,17,28,0.82) 100%); color: #F4F7FC; }',
    /* GPU-Composited Horizontal Shelves */
    '.fs-tv-shelf { height: 456px; box-sizing: border-box; padding: 14px 0 0 0; }',
    '.fs-tv-shelf-head { height: 40px; box-sizing: border-box; display: flex; flex-direction: row; align-items: baseline; justify-content: space-between; padding: 0 72px; margin-bottom: 10px; }',
    '.fs-tv-shelf-title { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 25px; font-weight: 700; letter-spacing: -0.015em; color: #F4F7FC; margin: 0; }',
    '.fs-tv-shelf-count { font-size: 14px; font-weight: 600; color: #9AA7BD; font-variant-numeric: tabular-nums; }',
    '.fs-tv-row-viewport { width: 100%; height: 396px; box-sizing: border-box; overflow: hidden; padding: 12px 0 0 72px; }',
    '.fs-tv-shelf.is-offscreen, .fs-tv-grid-row.is-offscreen { visibility: hidden !important; }',
    '.fs-tv-track { display: flex; flex-direction: row; transform: translate3d(0, 0, 0); transition: transform 340ms cubic-bezier(0.16, 1, 0.3, 1); }',
    '.fs-tv-track.is-active-track { will-change: transform; }',
    /* Solid opaque poster cards for Mali-G52 60fps (zero alpha-blended gradient quads on 80 unfocused cards!) */
    '.fs-tv-card { position: relative; flex: 0 0 216px; width: 216px; height: 378px; margin-right: 26px; box-sizing: border-box; background: transparent; border: 0; cursor: pointer; text-align: left; padding: 0; color: #F4F7FC; outline: none; transform: translate3d(0, 0, 0) scale(1); transition: transform 280ms cubic-bezier(0.16, 1, 0.3, 1); }',
    '.fs-tv-card-art { position: relative; width: 216px; height: 324px; box-sizing: border-box; border-radius: 16px; background: #101521; border: 1px solid #222B3D; overflow: hidden; }',
    '.fs-glass-ring { position: absolute; top: -4px; right: -4px; bottom: -4px; left: -4px; border-radius: 20px; border: 3px solid rgba(244,247,252,0.96); opacity: 0; pointer-events: none; transition: opacity 220ms ease-out; z-index: 5; }',
    '.fs-tv-card-art .fs-glass-ring-wrap, .fs-tv-ep-art-outer { position: relative; }',
    '.fs-tv-card-placeholder { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 18px; text-align: center; font-size: 18px; font-weight: 700; color: #9AA7BD; background: #101521; box-sizing: border-box; }',
    '.fs-tv-skeleton-bar { background: #1A2233; border-radius: 12px; }',
    '.fs-tv-skeleton-pulse { opacity: 0.72; }',
    '.fs-tv-card-art img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-card-art img.is-loaded { opacity: 1; }',
    '.fs-tv-loadmore-art { width: 216px; height: 324px; box-sizing: border-box; border-radius: 16px; background: linear-gradient(155deg, rgba(124,196,255,0.16) 0%, rgba(255,255,255,0.05) 45%, rgba(12,17,28,0.88) 100%); border: 1px solid rgba(124,196,255,0.34); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 20px; color: #F4F7FC; }',
    '.fs-tv-loadmore-title { font-size: 21px; font-weight: 700; color: #F4F7FC; margin-top: 12px; }',
    '.fs-tv-loadmore-sub { font-size: 14px; font-weight: 600; color: #7CC4FF; margin-top: 6px; }',
    '.fs-tv-badge { position: absolute; top: 10px; right: 10px; z-index: 2; background: rgba(6,8,13,0.82); color: #F4F7FC; border: 1px solid rgba(255,255,255,0.22); border-radius: 999px; padding: 4px 10px; font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 700; }',
    '.fs-tv-progress-track { position: absolute; left: 10px; right: 10px; bottom: 10px; z-index: 2; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.28); overflow: hidden; }',
    '.fs-tv-progress-fill { height: 5px; border-radius: 999px; background: linear-gradient(90deg, #7CC4FF 0%, #F4F7FC 100%); }',
    '.fs-tv-card-body { height: 50px; padding: 10px 4px 0 4px; box-sizing: border-box; }',
    '.fs-tv-card-title { font-size: 16px; font-weight: 600; color: #F4F7FC; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 3px; }',
    '.fs-tv-card-meta { font-variant-numeric: tabular-nums; font-size: 13px; color: #9AA7BD; }',
    /* Grid Rows, Search & Watchlist (Top padding clears floating pill nav!) */
    '.fs-tv-search-bar { height: 192px; box-sizing: border-box; padding: 112px 72px 16px 72px; display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-search-input { flex: 1 1 auto; max-width: 860px; height: 64px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.22); background: linear-gradient(155deg, rgba(255,255,255,0.12) 0%, rgba(14,19,30,0.88) 100%); color: #F4F7FC; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 22px; padding: 0 28px; margin-right: 16px; outline: none; box-sizing: border-box; }',
    '.fs-tv-watchlist-head { height: 168px; box-sizing: border-box; display: flex; flex-direction: row; align-items: baseline; justify-content: space-between; padding: 116px 72px 0 72px; }',
    '.fs-tv-grid-row { height: 408px; box-sizing: border-box; display: flex; flex-direction: row; align-items: flex-start; padding: 16px 72px 0 72px; }',
    /* Detail Seasons & Episode Glass Cards */
    '.fs-tv-ep-section { box-sizing: border-box; padding-top: 18px; }',
    '.fs-tv-detail-seasons { height: 62px; box-sizing: border-box; overflow: hidden; padding: 6px 0 0 72px; }',
    '.fs-tv-season-tab { flex: 0 0 auto; height: 44px; background: linear-gradient(155deg, rgba(255,255,255,0.12) 0%, rgba(14,19,30,0.85) 100%); color: #C6D0E0; border: 1px solid rgba(255,255,255,0.16); border-radius: 999px; padding: 0 24px; margin-right: 12px; font-size: 16px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-season-tab.is-active { background: linear-gradient(180deg, #FFFFFF 0%, #E7EEF8 100%); color: #06080D; border-color: rgba(255,255,255,0.9); }',
    '.fs-tv-ep-viewport { width: 100%; height: 296px; box-sizing: border-box; overflow: hidden; padding: 14px 0 0 72px; }',
    '.fs-tv-ep-card { position: relative; flex: 0 0 344px; width: 344px; height: 274px; margin-right: 24px; box-sizing: border-box; background: transparent; border: 0; cursor: pointer; text-align: left; padding: 0; color: #F4F7FC; outline: none; transform: translate3d(0, 0, 0) scale(1); transition: transform 280ms cubic-bezier(0.16, 1, 0.3, 1); }',
    '.fs-tv-ep-art { position: relative; width: 344px; height: 194px; box-sizing: border-box; border-radius: 16px; background: #101521; border: 1px solid #222B3D; overflow: hidden; }',
    '.fs-tv-ep-art img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-ep-art img.is-loaded { opacity: 1; }',
    '.fs-tv-ep-body { padding: 12px 4px 4px 4px; }',
    '.fs-tv-ep-title { font-size: 17px; font-weight: 600; color: #F4F7FC; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.fs-tv-ep-desc { font-size: 14px; color: #9AA7BD; line-height: 1.4; max-height: 40px; overflow: hidden; }',
    /* Loading & Recovery Glass Panel */
    '.fs-tv-state-panel { margin: 132px 72px 40px 72px; padding: 44px 52px; max-width: 960px; border-radius: 28px; background: linear-gradient(155deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 48%, rgba(12,17,28,0.90) 100%); border: 1px solid rgba(255,255,255,0.18); }',
    '.fs-tv-state-title { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 38px; font-weight: 700; letter-spacing: -0.02em; color: #F4F7FC; margin: 0 0 12px 0; }',
    '.fs-tv-state-desc { font-size: 19px; line-height: 1.5; color: #C6D0E0; margin: 0 0 12px 0; max-width: 60ch; }',
    '.fs-tv-state-code { font-family: Consolas, "Courier New", monospace; font-size: 13px; color: #7CC4FF; margin: 0 0 26px 0; }',
    '.fs-tv-empty { padding: 60px 72px; font-size: 20px; color: #9AA7BD; }',
    /* Flagship Liquid Glass Cinema Player, Floating Capsule OSD, Up-Next & Settings Sheet */
    '.fs-tv-player { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 2147483500; background: #000000; display: flex; align-items: center; justify-content: center; }',
    '.fs-tv-player video { width: 100%; height: 100%; object-fit: contain; background: #000000; }',
    '.fs-tv-captions { position: fixed; left: 8%; right: 8%; bottom: 168px; text-align: center; font-size: 34px; font-weight: 600; color: #F4F7FC; pointer-events: none; z-index: 2147483520; }',
    '.fs-tv-captions.is-large { font-size: 46px; }',
    '.fs-tv-captions span { display: inline-block; background: rgba(6,8,13,0.84); border-radius: 12px; padding: 8px 22px; line-height: 1.35; }',
    '.fs-tv-captions.is-shadow span { background: transparent; -webkit-text-stroke: 2px #000000; font-weight: 700; }',
    '.fs-tv-osd-top { position: fixed; top: 32px; left: 72px; right: 72px; padding: 18px 28px; border-radius: 22px; background: linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 45%, rgba(10,14,22,0.88) 100%); border: 1px solid rgba(255,255,255,0.18); border-top-color: rgba(255,255,255,0.30); display: flex; flex-direction: row; justify-content: space-between; align-items: center; z-index: 2147483530; opacity: 1; transform: translate3d(0, 0, 0); transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-osd-top.has-drawer { right: 516px; }',
    '.fs-tv-osd-title { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 28px; font-weight: 700; letter-spacing: -0.02em; color: #F4F7FC; }',
    '.fs-tv-osd-sub { font-size: 15px; font-weight: 600; color: #9AA7BD; margin-top: 3px; }',
    '.fs-tv-osd-badges { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-pill { background: rgba(124,196,255,0.16); color: #F4F7FC; border: 1px solid rgba(124,196,255,0.42); border-radius: 999px; padding: 6px 15px; font-size: 13px; font-weight: 700; margin-left: 10px; white-space: nowrap; }',
    '.fs-tv-osd-bottom { position: fixed; bottom: 36px; left: 72px; right: 72px; padding: 22px 28px; border-radius: 26px; background: linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 45%, rgba(10,14,22,0.90) 100%); border: 1px solid rgba(255,255,255,0.18); border-top-color: rgba(255,255,255,0.30); z-index: 2147483530; opacity: 1; transform: translate3d(0, 0, 0); transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-osd-bottom.has-drawer { right: 516px; }',
    '.fs-tv-seekbar { width: 100%; height: 8px; border-radius: 999px; background: rgba(255,255,255,0.24); margin-bottom: 18px; overflow: hidden; }',
    '.fs-tv-seekfill { height: 8px; border-radius: 999px; background: linear-gradient(90deg, #7CC4FF 0%, #F4F7FC 100%); width: 0%; }',
    '.fs-tv-osd-row { display: flex; flex-direction: row; justify-content: space-between; align-items: center; }',
    '.fs-tv-osd-controls { display: flex; flex-direction: row; align-items: center; }',
    '.fs-tv-osd-btn { height: 48px; background: rgba(255,255,255,0.10); color: #F4F7FC; border: 1px solid rgba(255,255,255,0.18); border-radius: 999px; padding: 0 22px; margin-right: 12px; font-size: 16px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-time { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-variant-numeric: tabular-nums; font-size: 18px; font-weight: 600; color: #C6D0E0; }',
    '.fs-tv-osd-hidden { opacity: 0 !important; pointer-events: none !important; transform: translate3d(0, 18px, 0) !important; }',
    '.fs-tv-osd-top.fs-tv-osd-hidden { transform: translate3d(0, -18px, 0) !important; }',
    '.fs-tv-upnext { position: fixed; right: 72px; bottom: 196px; width: 424px; border-radius: 22px; background: linear-gradient(155deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 45%, rgba(10,14,22,0.95) 100%); border: 1px solid rgba(124,196,255,0.48); border-top-color: rgba(180,224,255,0.68); padding: 24px 28px; z-index: 2147483545; box-sizing: border-box; opacity: 1; transform: translate3d(0, 0, 0); transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-upnext.is-hidden { opacity: 0 !important; transform: translate3d(24px, 0, 0) !important; pointer-events: none !important; }',
    '.fs-tv-upnext-title { font-size: 22px; font-weight: 700; color: #F4F7FC; margin: 4px 0 6px 0; }',
    '.fs-tv-upnext-sub { font-size: 15px; font-weight: 600; color: #7CC4FF; margin-bottom: 18px; }',
    '.fs-tv-drawer { position: fixed; top: 28px; right: 28px; bottom: 28px; width: 460px; border-radius: 26px; background: linear-gradient(160deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 40%, rgba(8,12,20,0.95) 100%); border: 1px solid rgba(255,255,255,0.20); border-top-color: rgba(255,255,255,0.32); z-index: 2147483560; padding: 30px 28px 36px 28px; overflow-y: auto; box-sizing: border-box; transform: translate3d(0, 0, 0); transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-drawer h2 { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 16px 0; color: #F4F7FC; }',
    '.fs-tv-drawer-sec { font-size: 13px; font-weight: 700; color: #7CC4FF; margin: 18px 0 8px 4px; }',
    '.fs-tv-drawer-opt { display: block; width: 100%; text-align: left; border-radius: 12px; background: rgba(255,255,255,0.07); color: #C6D0E0; border: 1px solid rgba(255,255,255,0.10); padding: 11px 16px; margin-bottom: 6px; font-size: 16px; font-weight: 600; cursor: pointer; transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-drawer-opt.is-active { background: rgba(124,196,255,0.18); border-color: rgba(124,196,255,0.55); color: #F4F7FC; }',
    /* GPU-Composited Focus States (Soft Apple-TV plush lift + opacity-revealed .fs-glass-ring!) */
    '.fs-tv-card.' + FOCUS_CLASS + ', .fs-tv-ep-card.' + FOCUS_CLASS + ' { transform: translate3d(0, -8px, 0) scale(1.055) !important; z-index: 30 !important; outline: none !important; }',
    '.fs-tv-card.' + FOCUS_CLASS + ' .fs-glass-ring, .fs-tv-ep-card.' + FOCUS_CLASS + ' .fs-glass-ring { opacity: 1 !important; }',
    '.fs-tv-btn.' + FOCUS_CLASS + ', .fs-tv-osd-btn.' + FOCUS_CLASS + ', .fs-tv-season-tab.' + FOCUS_CLASS + ', .fs-tv-nav-live.' + FOCUS_CLASS + ' { transform: translate3d(0, -2px, 0) scale(1.04) !important; outline: 3px solid #7CC4FF !important; outline-offset: 3px !important; z-index: 35 !important; }',
    '.fs-tv-nav-btn.' + FOCUS_CLASS + ' { background: linear-gradient(180deg, #FFFFFF 0%, #E7EEF8 100%) !important; color: #06080D !important; border-color: #FFFFFF !important; outline: none !important; z-index: 35 !important; }',
    '.fs-tv-drawer-opt.' + FOCUS_CLASS + ' { background: linear-gradient(180deg, #FFFFFF 0%, #E7EEF8 100%) !important; color: #06080D !important; border-color: #FFFFFF !important; outline: none !important; z-index: 35 !important; }',
    '.fs-tv-search-input.' + FOCUS_CLASS + ' { border-color: rgba(255,255,255,0.28) !important; outline: 3px solid #7CC4FF !important; outline-offset: 2px !important; }',
    '.fs-tv-toast { position: fixed; left: 50%; bottom: 48px; transform: translate3d(-50%, 10px, 0); background: linear-gradient(155deg, rgba(255,255,255,0.16) 0%, rgba(14,19,30,0.94) 100%); color: #F4F7FC; border: 1px solid rgba(255,255,255,0.22); border-radius: 999px; padding: 12px 26px; font-size: 17px; font-weight: 600; z-index: 2147483640; pointer-events: none; opacity: 0; white-space: nowrap; transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1); }',
    '.fs-tv-toast.is-player-toast { top: 124px; bottom: auto; }',
    '.fs-tv-toast.is-visible { opacity: 1; transform: translate3d(-50%, 0, 0); }',
    '.fs-tv-turnstile-banner { position: fixed; top: 36px; left: 50%; transform: translateX(-50%); z-index: 2147483646; border-radius: 22px; background: linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(14,19,30,0.95) 100%); border: 1px solid rgba(124,196,255,0.55); padding: 18px 28px; display: flex; flex-direction: row; align-items: center; color: #F4F7FC; }',
    '.fs-tv-turnstile-text { font-size: 18px; font-weight: 600; margin-right: 20px; }',
    '#turnstile-container.fs-tv-turnstile-live { position: fixed !important; top: 50% !important; left: 50% !important; transform: translate(-50%, -50%) !important; z-index: 2147483647 !important; width: auto !important; height: auto !important; min-width: 340px !important; min-height: 90px !important; overflow: visible !important; opacity: 1 !important; pointer-events: auto !important; background: #0E131E !important; border: 2px solid #7CC4FF !important; border-radius: 20px !important; padding: 24px !important; }',
    '#turnstile-container.fs-tv-turnstile-live .cf-turnstile, #turnstile-container.fs-tv-turnstile-live iframe { pointer-events: auto !important; position: relative !important; z-index: 2147483647 !important; }',
    '.fs-tv-player-status { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 2147483550; border-radius: 26px; background: linear-gradient(155deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 45%, rgba(10,14,22,0.94) 100%); border: 1px solid rgba(255,255,255,0.20); padding: 36px 44px; min-width: 540px; max-width: 820px; text-align: left; }',
    '.fs-tv-player-status.is-hidden { display: none !important; }'
  ].join('\n');

  var style = document.createElement('style');
  style.id = STYLE_ID;
  style.type = 'text/css';
  style.appendChild(document.createTextNode(css));
  (document.head || document.documentElement).appendChild(style);
}

/* ============================================================================
 * MODULE D: O(1) FOCUS MATRIX, VIEW CACHE & SURGICAL DOM RENDERING
 * ========================================================================== */
function createViewState(name) {
  var pane = el('div', 'fs-tv-view-pane');
  pane.id = 'fs-view-' + name;
  var canvas = el('div', 'fs-tv-canvas');
  pane.appendChild(canvas);
  var st = {
    name: name,
    paneEl: pane,
    canvasEl: canvas,
    rails: [],
    railIndex: 0,
    inNav: false,
    scrollY: 0,
    totalHeight: 0,
    mounted: false,
    dirty: false,
    hasHero: false,
    hasStatePanel: false,
    shelfMap: {}
  };
  app.views[name] = st;
  return st;
}

function buildShell() {
  var root = getEl(ROOT_ID);
  if (root) return root;
  root = el('div');
  root.id = ROOT_ID;
  root.tabIndex = -1;

  var nav = el('header', 'fs-tv-nav');
  nav.id = 'fs-tv-nav';
  var brandPill = el('div', 'fs-tv-brand-pill');
  brandPill.appendChild(el('span', 'fs-tv-brand-dot'));
  brandPill.appendChild(el('div', 'fs-tv-brand', 'FlyStream'));
  nav.appendChild(brandPill);

  var links = el('nav', 'fs-tv-nav-links');
  links.setAttribute('aria-label', 'Primary');
  var navPill = el('div', 'fs-tv-nav-pill');
  navPill.id = 'fs-tv-nav-pill';
  app.navPillEl = navPill;
  links.appendChild(navPill);
  var navItems = [
    { id: 'home', label: 'Home', icon: null },
    { id: 'movies', label: 'Movies', icon: null },
    { id: 'tv', label: 'Series', icon: null },
    { id: 'search', label: 'Search', icon: 'search' },
    { id: 'watchlist', label: 'My List', icon: null }
  ];
  app.navNodes = [];
  for (var i = 0; i < navItems.length; i++) {
    (function (item, idx) {
      var btn = makeButton('fs-tv-nav-btn', item.icon, item.label, function () {
        app.navIndex = idx;
        moveNavPillToIndex(idx);
        navigateTo(item.id, true);
      });
      btn.setAttribute('data-view', item.id);
      app.navNodes.push(btn);
      links.appendChild(btn);
    })(navItems[i], i);
  }
  nav.appendChild(links);

  var liveBtn = makeButton('fs-tv-nav-live', 'external', 'Live', function () {
    switchUiMode('live', true);
  });
  liveBtn.id = 'fs-tv-live-toggle';
  liveBtn.setAttribute('data-view', 'live-toggle');
  app.navNodes.push(liveBtn);
  nav.appendChild(liveBtn);

  var main = el('main', 'fs-tv-main');
  main.id = 'fs-tv-main';

  var viewNames = ['home', 'movies', 'tv', 'search', 'watchlist', 'detail'];
  for (var vi = 0; vi < viewNames.length; vi++) {
    var vs = createViewState(viewNames[vi]);
    main.appendChild(vs.paneEl);
  }

  root.appendChild(main);
  root.appendChild(nav);
  /* 100% Cinema UI Lock: #fs-tv-root is VISIBLE from Frame 0! */
  document.body.appendChild(root);

  /* Permanent focus anchor button so Tizen 6.5 WebEngine always holds a real interactive focus target */
  if (!getEl(FOCUS_ANCHOR_ID)) {
    var anchor = el('button', 'fs-tv-focus-anchor');
    anchor.id = FOCUS_ANCHOR_ID;
    anchor.type = 'button';
    anchor.tabIndex = 0;
    anchor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(anchor);
  }

  /* Non-blocking top-right Liquid Glass Live Pill (hidden in Cinema UI mode) */
  if (!getEl(LIVE_BAR_ID)) {
    var bar = el('div', 'fs-tv-live-bar is-hidden');
    bar.id = LIVE_BAR_ID;
    var hbSpan = el('span', 'fs-tv-live-hb', 'FlyStream v' + USER_SCRIPT_VERSION);
    hbSpan.id = 'fs-tv-live-hb';
    bar.appendChild(hbSpan);
    var cinBtn = makeButton('fs-tv-live-btn', null, 'Cinema UI', function () {
      switchUiMode('cinema', true);
    });
    cinBtn.id = 'fs-tv-cinema-toggle';
    bar.appendChild(cinBtn);
    document.body.appendChild(bar);
  }

  document.body.classList.add('fs-tv-active');
  document.body.classList.add('fs-tv-catalog-ready');
  cacheNavPillMetrics();
  moveNavPillToIndex(0);
  return root;
}

function safeNativeFocus(elNode) {
  if (!elNode || typeof elNode.focus !== 'function' || document.activeElement === elNode) return;
  try {
    if (elNode.tabIndex < 0 && elNode.tagName !== 'BUTTON' && elNode.tagName !== 'A' && elNode.tagName !== 'INPUT') {
      elNode.tabIndex = 0;
    }
    try { elNode.focus({ preventScroll: true }); } catch (e1) { elNode.focus(); }
  } catch (e2) {}
}

function reclaimWebViewFocus() {
  try {
    if (document.body) document.body.tabIndex = 0;
    if (app.focused && app.focused.isConnected && app.focused.tagName !== 'INPUT') {
      safeNativeFocus(app.focused);
    } else if (!app.nativeMode) {
      var rt = getEl(ROOT_ID);
      if (rt) safeNativeFocus(rt);
      else if (document.body) safeNativeFocus(document.body);
    } else if (document.body) {
      safeNativeFocus(document.body);
    }
  } catch (e) {}
}

function markCatalogReady() {
  try {
    if (document.body) document.body.classList.add('fs-tv-catalog-ready');
    suppressHostParasites();
  } catch (e) {}
}

function showViewPane(viewName) {
  var names = Object.keys(app.views);
  for (var i = 0; i < names.length; i++) {
    var vs = app.views[names[i]];
    if (names[i] === viewName) vs.paneEl.classList.add('is-visible');
    else vs.paneEl.classList.remove('is-visible');
  }
}

function cacheNavPillMetrics() {
  var metrics = [];
  var count = Math.min(5, app.navNodes.length);
  var valid = false;
  for (var i = 0; i < count; i++) {
    var btn = app.navNodes[i];
    var x = btn.offsetLeft || 0;
    var w = btn.offsetWidth || 0;
    if (w > 0) valid = true;
    metrics.push({ x: x, w: w });
  }
  app.navPillMetrics = valid ? metrics : null;
  return app.navPillMetrics;
}

function moveNavPillToIndex(idx) {
  var pill = app.navPillEl;
  if (!pill) return;
  if (idx < 0 || idx >= 5) {
    pill.style.opacity = '0';
    return;
  }
  var metrics = app.navPillMetrics || cacheNavPillMetrics();
  if (!metrics || !metrics[idx] || !metrics[idx].w) return;
  var m = metrics[idx];
  var sx = Math.round((m.w / 100) * 1000) / 1000;
  pill.style.opacity = '1';
  pill.style.transform = 'translate3d(' + m.x + 'px, 0, 0) scaleX(' + sx + ')';
}

function updateNavActive() {
  for (var i = 0; i < app.navNodes.length; i++) {
    var btn = app.navNodes[i];
    if (btn.getAttribute('data-view') === app.view) {
      btn.classList.add('is-active');
      app.navIndex = i;
      moveNavPillToIndex(i);
    } else {
      btn.classList.remove('is-active');
    }
  }
}

/* O(1) Focus Primitives (Zero synchronous el.focus() on rapid D-pad, zero getBoundingClientRect!) */
function clearFocus() {
  if (app.focusDeferTimer) { clearTimeout(app.focusDeferTimer); app.focusDeferTimer = null; }
  if (app.focused) {
    app.focused.classList.remove(FOCUS_CLASS);
    app.focused = null;
  }
}

function setFocusNode(node, nativeFocus) {
  if (!node) return false;
  var prev = app.focused;
  if (prev && prev !== node) {
    prev.classList.remove(FOCUS_CLASS);
  }
  app.focused = node;
  if (prev !== node) node.classList.add(FOCUS_CLASS);

  if (app.focusDeferTimer) {
    clearTimeout(app.focusDeferTimer);
    app.focusDeferTimer = null;
  }

  /* Only run synchronous focus for explicit INPUT activation; defer button focus after GPU glide starts! */
  if (nativeFocus && node.tagName === 'INPUT') {
    safeNativeFocus(node);
    return true;
  }
  if (app.isInputFocused) {
    try { if (document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur(); } catch (eB) {}
    app.isInputFocused = false;
  }
  app.focusDeferTimer = setTimeout(function () {
    app.focusDeferTimer = null;
    if (app.focused === node && node.tagName !== 'INPUT') {
      safeNativeFocus(node);
    }
  }, 90);

  if (app.nativeMode) {
    try { node.scrollIntoView({ block: 'nearest' }); } catch (eS) {}
  }
  return true;
}

function applyRailTrackTransform(rail, itemIdx) {
  if (!rail || !rail.trackEl || !rail.itemPitch) return;
  var totalW = (rail.nodes.length * rail.itemPitch) - (rail.gap || POSTER_GAP);
  var maxOff = Math.max(0, totalW - TRACK_VISIBLE_W);
  /* Soft Apple-TV glide starting right from card 0 -> 1! */
  var target = itemIdx <= 0 ? 0 : ((itemIdx * rail.itemPitch) - 160);
  if (target > maxOff) target = maxOff;
  if (target < 0) target = 0;
  if (target !== rail.offsetPx) {
    rail.offsetPx = target;
    rail.trackEl.style.transform = 'translate3d(' + (-target) + 'px, 0, 0)';
  }
}

function cullOffscreenRails(vs, scrollY) {
  if (!vs || !vs.rails) return;
  var minY = scrollY - 960;
  var maxY = scrollY + CANVAS_H + 960;
  var rails = vs.rails;
  for (var i = 0; i < rails.length; i++) {
    var r = rails[i];
    if (!r || !r.sectionEl || (r.type !== 'shelf' && r.type !== 'grid-row')) continue;
    var off = (r.topY + r.height) < minY || r.topY > maxY;
    if (off !== !!r._offscreen) {
      r._offscreen = off;
      if (off) r.sectionEl.classList.add('is-offscreen');
      else r.sectionEl.classList.remove('is-offscreen');
    }
  }
}

function applyViewVerticalTransform(vs) {
  if (!vs || !vs.canvasEl) return;
  var targetY = 0;
  if (!vs.inNav && vs.rails.length) {
    var rail = vs.rails[vs.railIndex];
    if (rail && vs.railIndex > 0) {
      var ideal = rail.topY - Math.floor((CANVAS_H - rail.height) / 2);
      var maxScroll = Math.max(0, vs.totalHeight - CANVAS_H + 40);
      if (ideal < 0) ideal = 0;
      if (ideal > maxScroll) ideal = maxScroll;
      targetY = ideal;
    }
  }
  if (targetY !== vs.scrollY) {
    vs.scrollY = targetY;
    vs.canvasEl.style.transform = 'translate3d(0, ' + (-targetY) + 'px, 0)';
    cullOffscreenRails(vs, targetY);
  }
}

function recomputeViewLayout(vs) {
  var y = 0;
  for (var i = 0; i < vs.rails.length; i++) {
    var r = vs.rails[i];
    r.topY = y;
    y += r.height;
  }
  vs.totalHeight = y;
  cullOffscreenRails(vs, vs.scrollY || 0);
}

function setActiveTrack(trackEl) {
  if (app.activeTrackEl === trackEl) return;
  if (app.activeTrackEl && app.activeTrackEl.classList) {
    app.activeTrackEl.classList.remove('is-active-track');
  }
  app.activeTrackEl = trackEl || null;
  if (app.activeTrackEl && app.activeTrackEl.classList) {
    app.activeTrackEl.classList.add('is-active-track');
  }
}

function cancelHeroSync() {
  if (app.heroSyncTimer) {
    clearTimeout(app.heroSyncTimer);
    app.heroSyncTimer = null;
  }
}

function applyHomeHeroItem(item) {
  var refs = app.homeHeroRefs;
  if (!refs || !item || !item.id || refs.itemId === String(item.id)) return;
  refs.itemId = String(item.id);
  app.heroItem = item;
  if (refs.contentEl) refs.contentEl.classList.add('is-swapping');
  if (refs.titleEl) refs.titleEl.textContent = item.name || '';
  if (refs.eyebrowEl) refs.eyebrowEl.textContent = item.mediaType === 'tv' ? 'Featured series' : 'Featured film';
  if (refs.descEl) refs.descEl.textContent = item.overview || '';
  if (refs.metaEl) {
    refs.metaEl.innerHTML = '';
    refs.metaEl.appendChild(el('span', 'fs-tv-meta-pill', '4K UHD'));
    refs.metaEl.appendChild(el('span', 'fs-tv-meta-pill fs-tv-meta-pill-accent', 'FlyPass'));
    if (item.vote) refs.metaEl.appendChild(el('span', 'fs-tv-meta-item fs-tv-rating', '\u2605 ' + item.vote));
    if (item.year) refs.metaEl.appendChild(el('span', 'fs-tv-meta-item', item.year));
    refs.metaEl.appendChild(el('span', 'fs-tv-meta-item', item.mediaType === 'tv' ? 'Series' : 'Film'));
  }
  if (refs.wlBtn) {
    var inList = isInWatchlist(item);
    refs.wlBtn.innerHTML = '';
    refs.wlBtn.appendChild(makeIcon(inList ? 'check' : 'plus'));
    refs.wlBtn.appendChild(el('span', 'fs-tv-btn-label', inList ? 'In My List' : 'My List'));
  }
  if (refs.imgEl) {
    var bd = imgUrl(item.backdropPath || item.posterPath, 'w1280');
    if (bd) {
      refs.imgEl.classList.remove('is-loaded');
      preloadBackdropInto(refs.imgEl, bd);
    }
  }
  setTimeout(function () {
    if (refs.contentEl) refs.contentEl.classList.remove('is-swapping');
  }, 40);
}

function scheduleHeroSync(item) {
  cancelHeroSync();
  if (!item || app.view !== 'home' || !app.homeHeroRefs) return;
  if (String(item.id) === app.homeHeroRefs.itemId) return;
  app.heroSyncTimer = setTimeout(function () {
    app.heroSyncTimer = null;
    if (app.view === 'home') applyHomeHeroItem(item);
  }, 350);
}

function focusViewPosition(vs, railIdx, itemIdx, opts) {
  opts = opts || {};
  if (!vs) return false;
  if (!vs.rails.length) {
    vs.inNav = true;
    setActiveTrack(null);
    cancelHeroSync();
    var nb = app.navNodes[app.navIndex] || app.navNodes[0];
    return nb ? setFocusNode(nb, false) : false;
  }
  vs.inNav = false;
  if (railIdx < 0) railIdx = 0;
  if (railIdx >= vs.rails.length) railIdx = vs.rails.length - 1;
  var rail = vs.rails[railIdx];
  while (rail && !rail.nodes.length && railIdx < vs.rails.length - 1) {
    railIdx += 1;
    rail = vs.rails[railIdx];
  }
  if (!rail || !rail.nodes.length) return false;
  vs.railIndex = railIdx;
  if (itemIdx < 0) itemIdx = 0;
  if (itemIdx >= rail.nodes.length) itemIdx = rail.nodes.length - 1;
  rail.lastIndex = itemIdx;
  setActiveTrack(rail.trackEl || null);
  applyRailTrackTransform(rail, itemIdx);
  applyViewVerticalTransform(vs);
  if (vs.name === 'home' && railIdx === 1 && rail.allItems && rail.allItems[itemIdx]) {
    scheduleHeroSync(rail.allItems[itemIdx]);
  } else {
    cancelHeroSync();
  }
  return setFocusNode(rail.nodes[itemIdx], !!opts.nativeFocus);
}

function focusCurrentView() {
  if (app.turnstileActive) {
    var tBtn = document.querySelector('#fs-tv-turnstile-banner [data-nav="1"]');
    if (tBtn) { setFocusNode(tBtn, false); return; }
  }
  if (app.nativeMode) {
    var firstNative = getNativeCandidates()[0];
    if (firstNative) setFocusNode(firstNative, false);
    return;
  }
  if (app.player.active) {
    if (app.player.drawerOpen && app.player.drawerNodes.length) {
      var di = Math.max(0, Math.min(app.player.drawerIndex, app.player.drawerNodes.length - 1));
      app.player.drawerIndex = di;
      setFocusNode(app.player.drawerNodes[di], false);
      return;
    }
    if (app.player.errorActive && app.player.statusNodes.length) {
      app.player.statusIndex = 0;
      setFocusNode(app.player.statusNodes[0], false);
      return;
    }
    if (app.player.upNextVisible && app.player.upNextNodes.length) {
      app.player.upNextIndex = 0;
      setFocusNode(app.player.upNextNodes[0], false);
      return;
    }
    if (app.player.osdVisible && app.player.osdNodes.length) {
      var oi = Math.max(0, Math.min(app.player.osdIndex, app.player.osdNodes.length - 1));
      app.player.osdIndex = oi;
      setFocusNode(app.player.osdNodes[oi], false);
      return;
    }
    return;
  }
  var vs = app.views[app.view];
  if (!vs) return;
  if (vs.inNav && app.navNodes.length) {
    setFocusNode(app.navNodes[app.navIndex] || app.navNodes[0], false);
    return;
  }
  if (!vs.rails.length) {
    vs.inNav = true;
    setFocusNode(app.navNodes[app.navIndex] || app.navNodes[0], false);
    return;
  }
  var ri = Math.max(0, Math.min(vs.railIndex, vs.rails.length - 1));
  var r = vs.rails[ri];
  var ii = r ? Math.max(0, Math.min(r.lastIndex || 0, r.nodes.length - 1)) : 0;
  focusViewPosition(vs, ri, ii);
}

/* ============================================================================
 * UI COMPONENT BUILDERS (POSTER CARDS, +LOAD MORE, SHELVES, HERO)
 * ========================================================================== */
function makePosterCard(item, opts) {
  opts = opts || {};
  var card = el('button', 'fs-tv-card');
  card.type = 'button';
  card.setAttribute('data-nav', '1');
  card.setAttribute('data-media-type', item.mediaType || 'movie');
  card.setAttribute('data-tmdb-id', String(item.id || ''));

  var artOuter = el('div', 'fs-tv-card-art-outer');
  artOuter.style.position = 'relative';
  artOuter.style.width = POSTER_CARD_W + 'px';
  artOuter.style.height = '324px';

  var art = el('div', 'fs-tv-card-art');
  art.appendChild(el('div', 'fs-tv-card-placeholder', item.name || ''));

  var src = imgUrl(item.posterPath || item.backdropPath, 'w342');
  if (src) {
    var img = el('img');
    img.alt = item.name || '';
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
    img.addEventListener('load', function () {
      img.classList.add('is-loaded');
    });
    img.addEventListener('error', function () {
      if (img.parentNode) img.parentNode.removeChild(img);
    });
    img.src = src;
    if (img.complete && img.naturalWidth > 0) img.classList.add('is-loaded');
    art.appendChild(img);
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

  artOuter.appendChild(art);
  artOuter.appendChild(el('div', 'fs-glass-ring'));

  var body = el('div', 'fs-tv-card-body');
  body.appendChild(el('div', 'fs-tv-card-title', item.name || 'Untitled'));
  var metaText = opts.continueEntry
    ? ('Resume ' + formatTime(opts.continueEntry.position))
    : ((item.year ? (item.year + '  ') : '') + (item.mediaType === 'tv' ? 'Series' : 'Film'));
  body.appendChild(el('div', 'fs-tv-card-meta', metaText));

  card.appendChild(artOuter);
  card.appendChild(body);
  if (!opts.delegated) {
    card.addEventListener('click', function (ev) {
      var now = Date.now();
      if (card.__fsLastClickAt && (now - card.__fsLastClickAt) < 250) { stopEvt(ev); return; }
      card.__fsLastClickAt = now;
      if (opts.continueEntry) {
        startPlayback(item, opts.continueEntry.season, opts.continueEntry.episode, opts.continueEntry.position);
      } else {
        openDetail(item.mediaType, item.id, item);
      }
    });
  }
  return card;
}

function attachDelegatedCardClick(container, getHandler) {
  var lastClickAt = 0;
  container.addEventListener('click', function (ev) {
    var t = ev.target;
    while (t && t !== container && (!t.getAttribute || t.getAttribute('data-card-idx') === null)) {
      t = t.parentNode;
    }
    if (!t || t === container) return;
    var now = Date.now();
    if (now - lastClickAt < 250) { stopEvt(ev); return; }
    lastClickAt = now;
    var idx = Number(t.getAttribute('data-card-idx'));
    getHandler(idx, t);
  });
}

function makeLoadMoreCard(remainingCount, onExpand) {
  var card = el('button', 'fs-tv-card fs-tv-loadmore-card');
  card.type = 'button';
  card.setAttribute('data-nav', '1');
  var artOuter = el('div', 'fs-tv-card-art-outer');
  artOuter.style.position = 'relative';
  artOuter.style.width = POSTER_CARD_W + 'px';
  artOuter.style.height = '324px';
  var art = el('div', 'fs-tv-loadmore-art');
  art.appendChild(makeIcon('plus'));
  art.appendChild(el('div', 'fs-tv-loadmore-title', 'Load More'));
  art.appendChild(el('div', 'fs-tv-loadmore-sub', '+' + String(remainingCount) + ' titles'));
  artOuter.appendChild(art);
  artOuter.appendChild(el('div', 'fs-glass-ring'));
  card.appendChild(artOuter);
  var body = el('div', 'fs-tv-card-body');
  body.appendChild(el('div', 'fs-tv-card-title', 'Show more titles'));
  body.appendChild(el('div', 'fs-tv-card-meta', 'Expand shelf'));
  card.appendChild(body);
  card.addEventListener('click', onExpand);
  return card;
}

function buildShelfBlock(vs, shelfKey, title, items, opts) {
  opts = opts || {};
  var section = el('section', 'fs-tv-shelf');
  section.setAttribute('data-shelf-key', shelfKey);
  var head = el('div', 'fs-tv-shelf-head');
  head.appendChild(el('h2', 'fs-tv-shelf-title', title));
  var countEl = el('span', 'fs-tv-shelf-count', plural(items.length, 'title'));
  head.appendChild(countEl);
  section.appendChild(head);

  var viewport = el('div', 'fs-tv-row-viewport');
  var track = el('div', 'fs-tv-track');
  viewport.appendChild(track);
  section.appendChild(viewport);

  var rail = {
    id: shelfKey,
    type: 'shelf',
    sectionEl: section,
    trackEl: track,
    countEl: countEl,
    nodes: [],
    itemPitch: POSTER_PITCH,
    gap: POSTER_GAP,
    topY: 0,
    height: SHELF_H,
    offsetPx: 0,
    lastIndex: 0,
    allItems: items.slice(),
    renderedCount: 0,
    isContinue: !!opts.isContinue
  };

  function appendBatch(batchSize) {
    var startIdx = rail.renderedCount;
    var endIdx = Math.min(rail.allItems.length, startIdx + batchSize);
    /* Remove existing load-more card if present */
    if (rail.loadMoreNode && rail.loadMoreNode.parentNode) {
      rail.loadMoreNode.parentNode.removeChild(rail.loadMoreNode);
      var lmPos = rail.nodes.indexOf(rail.loadMoreNode);
      if (lmPos >= 0) rail.nodes.splice(lmPos, 1);
      rail.loadMoreNode = null;
    }
    for (var i = startIdx; i < endIdx; i++) {
      var card = makePosterCard(rail.allItems[i], rail.isContinue ? { continueEntry: rail.allItems[i], delegated: true } : { delegated: true });
      card.setAttribute('data-card-idx', String(i));
      track.appendChild(card);
      rail.nodes.push(card);
    }
    rail.renderedCount = endIdx;
    var rem = rail.allItems.length - rail.renderedCount;
    if (rem > 0) {
      var lm = makeLoadMoreCard(rem, function () {
        var focusTarget = rail.renderedCount;
        appendBatch(MAX_SHELF_CARDS);
        var rIdx = vs.rails.indexOf(rail);
        if (rIdx >= 0) focusViewPosition(vs, rIdx, Math.min(focusTarget, rail.nodes.length - 1));
      });
      rail.loadMoreNode = lm;
      track.appendChild(lm);
      rail.nodes.push(lm);
    }
  }

  /* Single delegated click listener per shelf track (zero per-card closure allocation!) */
  attachDelegatedCardClick(track, function (idx) {
    var item = rail.allItems[idx];
    if (!item) return;
    if (rail.isContinue) startPlayback(item, item.season, item.episode, item.position);
    else openDetail(item.mediaType, item.id, item);
  });

  appendBatch(MAX_SHELF_CARDS);
  return rail;
}

function buildHeroBlock(item, kicker, isDetail, detailObj) {
  var hero = el('section', isDetail ? 'fs-tv-hero fs-tv-hero-detail' : 'fs-tv-hero');
  var nodes = [];
  if (!item) return { sectionEl: hero, nodes: nodes, height: isDetail ? DETAIL_HERO_H : HERO_H };

  var img = el('img', 'fs-tv-hero-img');
  img.alt = item.name || '';
  hero.appendChild(img);
  var bd = imgUrl(item.backdropPath || item.posterPath, 'w1280');
  if (bd) preloadBackdropInto(img, bd);
  hero.appendChild(el('div', 'fs-tv-hero-scrim'));

  var content = el('div', 'fs-tv-hero-content');
  var eyebrowEl = el('div', 'fs-tv-eyebrow', kicker || (item.mediaType === 'tv' ? 'Series' : 'Featured film'));
  content.appendChild(eyebrowEl);
  var titleEl = el('h1', 'fs-tv-hero-title', item.name || '');
  content.appendChild(titleEl);

  var meta = el('div', 'fs-tv-hero-meta');
  meta.appendChild(el('span', 'fs-tv-meta-pill', '4K UHD'));
  meta.appendChild(el('span', 'fs-tv-meta-pill fs-tv-meta-pill-accent', 'FlyPass'));
  if (item.vote) meta.appendChild(el('span', 'fs-tv-meta-item fs-tv-rating', '\u2605 ' + item.vote));
  if (item.year) meta.appendChild(el('span', 'fs-tv-meta-item', item.year));
  if (isDetail && detailObj && detailObj.runtimeMin) {
    meta.appendChild(el('span', 'fs-tv-meta-item', detailObj.runtimeMin + ' min'));
  } else {
    meta.appendChild(el('span', 'fs-tv-meta-item', item.mediaType === 'tv' ? 'Series' : 'Film'));
  }
  content.appendChild(meta);

  var descEl = el('p', 'fs-tv-hero-desc', item.overview || '');
  content.appendChild(descEl);

  var actions = el('div', 'fs-tv-actions');
  var ce = getContinueEntry(item.mediaType, item.id);
  var playLabel = isDetail
    ? (ce ? ('Resume ' + (ce.mediaType === 'tv' ? 'S' + ce.season + 'E' + ce.episode + ' ' : '') + formatTime(ce.position)) : 'Play')
    : 'Play';
  var playBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'play', playLabel, function () {
    var activeItem = (!isDetail && app.homeHeroRefs && app.heroItem) ? app.heroItem : item;
    var activeCe = getContinueEntry(activeItem.mediaType, activeItem.id);
    if (activeCe) startPlayback(activeItem, activeCe.season, activeCe.episode, activeCe.position);
    else startPlayback(activeItem, activeItem.mediaType === 'tv' ? (isDetail ? app.detailSeasonNum : 1) : null, activeItem.mediaType === 'tv' ? 1 : null, 0);
  });
  actions.appendChild(playBtn);
  nodes.push(playBtn);

  var inList = isInWatchlist(item);
  var wlBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', inList ? 'check' : 'plus', inList ? 'In My List' : 'My List', function () {
    var activeItem = (!isDetail && app.homeHeroRefs && app.heroItem) ? app.heroItem : item;
    var added = toggleWatchlist(activeItem);
    wlBtn.innerHTML = '';
    wlBtn.appendChild(makeIcon(added ? 'check' : 'plus'));
    wlBtn.appendChild(el('span', 'fs-tv-btn-label', added ? 'In My List' : 'My List'));
  });
  actions.appendChild(wlBtn);
  nodes.push(wlBtn);

  if (!isDetail) {
    var detBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', 'info', 'Details', function () {
      var activeItem = (app.homeHeroRefs && app.heroItem) ? app.heroItem : item;
      openDetail(activeItem.mediaType, activeItem.id, activeItem);
    });
    actions.appendChild(detBtn);
    nodes.push(detBtn);
  }

  content.appendChild(actions);
  hero.appendChild(content);

  if (!isDetail && kicker === 'Featured tonight') {
    app.homeHeroRefs = {
      itemId: String(item.id || ''),
      imgEl: img,
      contentEl: content,
      eyebrowEl: eyebrowEl,
      titleEl: titleEl,
      metaEl: meta,
      descEl: descEl,
      wlBtn: wlBtn
    };
  }

  return {
    id: isDetail ? 'detail-hero' : 'hero',
    type: 'hero',
    sectionEl: hero,
    trackEl: null,
    nodes: nodes,
    itemPitch: 0,
    topY: 0,
    height: isDetail ? DETAIL_HERO_H : HERO_H,
    offsetPx: 0,
    lastIndex: 0
  };
}

function updateLoadingStatusText() {
  var st = getEl('fs-tv-loading-status');
  if (st) st.textContent = app.statusMessage;
  var tel = getEl('fs-tv-telemetry');
  if (tel) tel.textContent = formatTelemetryLine();
}

function buildStatePanelBlock(isError) {
  var panel = el('section', 'fs-tv-state-panel');
  panel.id = 'fs-tv-state-panel';
  panel.appendChild(el('div', 'fs-tv-eyebrow', isError ? 'Catalog unavailable' : ('FlyStream TV v' + USER_SCRIPT_VERSION)));
  panel.appendChild(el('h1', 'fs-tv-state-title', isError ? 'Session check required' : 'Loading screening room'));
  var desc = el('p', 'fs-tv-state-desc', isError
    ? 'FlyStream did not return live catalog data in time. Retry now, browse your cached catalog, or switch to Live Site.'
    : app.statusMessage);
  desc.id = 'fs-tv-loading-status';
  panel.appendChild(desc);

  var tel = el('div', 'fs-tv-state-code', formatTelemetryLine());
  tel.id = 'fs-tv-telemetry';
  panel.appendChild(tel);

  var actions = el('div', 'fs-tv-actions');
  var nodes = [];
  var retryBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'refresh', 'Retry Catalog', function () {
    loadHomeData(true);
  });
  actions.appendChild(retryBtn);
  nodes.push(retryBtn);

  var cacheBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', 'archive', 'Browse Cached Catalog', function () {
    var stale = readCatalogCache(true);
    if (stale && stale.shelves && stale.shelves.length) {
      applyCachedCatalogToHome(stale, 'cache-recovery');
      showToast('Loaded cached catalog', 1600);
    } else {
      showToast('No cached catalog stored yet', 1800);
    }
  });
  actions.appendChild(cacheBtn);
  nodes.push(cacheBtn);

  var nativeBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', 'external', 'Switch to Native Site View', function () {
    toggleNativeSiteView(true);
  });
  actions.appendChild(nativeBtn);
  nodes.push(nativeBtn);

  panel.appendChild(actions);
  return {
    id: 'state-panel',
    type: 'panel',
    sectionEl: panel,
    trackEl: null,
    nodes: nodes,
    itemPitch: 0,
    topY: 0,
    height: 420,
    offsetPx: 0,
    lastIndex: 0
  };
}

/* ============================================================================
 * VIEW RENDERERS (INCREMENTAL MOUNTING + ZERO-REBUILD VIEW CACHING)
 * ========================================================================== */
function resetViewCanvas(vs) {
  vs.canvasEl.innerHTML = '';
  vs.canvasEl.style.transform = 'translate3d(0, 0, 0)';
  vs.rails = [];
  vs.shelfMap = {};
  vs.railIndex = 0;
  vs.scrollY = 0;
  vs.totalHeight = 0;
  vs.hasHero = false;
  vs.hasStatePanel = false;
}

function buildSkeletonHome(vs) {
  var hero = el('section', 'fs-tv-hero fs-tv-skeleton-pulse');
  hero.id = 'fs-tv-skeleton-hero';
  hero.appendChild(el('div', 'fs-tv-hero-scrim'));
  var hc = el('div', 'fs-tv-hero-content');
  var t1 = el('div', 'fs-tv-skeleton-bar');
  t1.style.cssText = 'width:180px;height:18px;margin-bottom:16px;';
  var t2 = el('div', 'fs-tv-skeleton-bar');
  t2.style.cssText = 'width:460px;height:62px;margin-bottom:18px;';
  var t3 = el('div', 'fs-tv-skeleton-bar');
  t3.style.cssText = 'width:540px;height:22px;margin-bottom:30px;';
  hc.appendChild(t1); hc.appendChild(t2); hc.appendChild(t3);
  var acts = el('div', 'fs-tv-actions');
  var retryBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'refresh', 'Retry', function () {
    loadHomeData(true);
  });
  acts.appendChild(retryBtn);
  hc.appendChild(acts);
  hero.appendChild(hc);
  vs.canvasEl.appendChild(hero);
  vs.rails.push({
    id: 'skeleton-hero',
    type: 'panel',
    sectionEl: hero,
    trackEl: null,
    nodes: [retryBtn],
    itemPitch: 0,
    topY: 0,
    height: HERO_H,
    offsetPx: 0,
    lastIndex: 0
  });

  var shelf = el('section', 'fs-tv-shelf fs-tv-skeleton-pulse');
  var shHead = el('div', 'fs-tv-shelf-head');
  shHead.appendChild(el('h2', 'fs-tv-shelf-title', 'Loading screening room'));
  shelf.appendChild(shHead);
  var vp = el('div', 'fs-tv-row-viewport');
  var tr = el('div', 'fs-tv-track');
  for (var si = 0; si < 7; si++) {
    var sc = el('div', 'fs-tv-card');
    sc.appendChild(el('div', 'fs-tv-card-art'));
    tr.appendChild(sc);
  }
  vp.appendChild(tr);
  shelf.appendChild(vp);
  vs.canvasEl.appendChild(shelf);
  vs.hasStatePanel = true;
}

function renderHomeFull() {
  var vs = app.views.home;
  if (!vs) return;
  app.metrics.homeFullRenders += 1;
  resetViewCanvas(vs);

  var cont = getContinueList();
  var heroItem = app.heroItem || (app.homeShelves[0] && app.homeShelves[0].items[0]) || null;

  if (!heroItem) {
    app.homeHeroRefs = null;
    if (app.loadingState === 'error') {
      var panelRail = buildStatePanelBlock(true);
      vs.canvasEl.appendChild(panelRail.sectionEl);
      vs.rails.push(panelRail);
      vs.hasStatePanel = true;
    } else {
      buildSkeletonHome(vs);
    }
    if (cont.length) {
      var cRailErr = buildShelfBlock(vs, 'continue', 'Continue Watching', cont, { isContinue: true });
      vs.canvasEl.appendChild(cRailErr.sectionEl);
      vs.rails.push(cRailErr);
      vs.shelfMap['continue'] = cRailErr;
    }
    recomputeViewLayout(vs);
    vs.mounted = true;
    if (app.view === 'home') focusViewPosition(vs, 0, 0);
    return;
  }

  var heroRail = buildHeroBlock(heroItem, 'Featured tonight', false, null);
  vs.canvasEl.appendChild(heroRail.sectionEl);
  vs.rails.push(heroRail);
  vs.hasHero = true;

  if (cont.length) {
    var cRail = buildShelfBlock(vs, 'continue', 'Continue Watching', cont, { isContinue: true });
    vs.canvasEl.appendChild(cRail.sectionEl);
    vs.rails.push(cRail);
    vs.shelfMap['continue'] = cRail;
  }

  for (var i = 0; i < app.homeShelves.length; i++) {
    var sh = app.homeShelves[i];
    var sRail = buildShelfBlock(vs, sh.key, sh.title, sh.items, false);
    vs.canvasEl.appendChild(sRail.sectionEl);
    vs.rails.push(sRail);
    vs.shelfMap[sh.key] = sRail;
  }

  recomputeViewLayout(vs);
  vs.mounted = true;
  if (app.view === 'home') focusViewPosition(vs, 0, 0);
}

function shelfItemsSignature(items) {
  if (!items || !items.length) return '';
  var parts = [String(items.length)];
  var lim = Math.min(items.length, 4);
  for (var i = 0; i < lim; i++) parts.push(String(items[i].mediaType) + ':' + String(items[i].id));
  return parts.join(',');
}

/* Surgical incremental shelf append/update: NEVER wipes Home DOM or steals user focus! */
function mountOrUpdateHomeShelf(key, title, items, opts) {
  opts = opts || {};
  var vs = app.views.home;
  if (!vs || !items || !items.length) return;

  /* If Home is still showing the empty loading/error state panel, do the single initial full mount */
  if (!vs.mounted || vs.hasStatePanel || !vs.hasHero) {
    if (!app.heroItem) app.heroItem = items[0];
    renderHomeFull();
    return;
  }

  var existing = vs.shelfMap[key];
  if (existing) {
    if (shelfItemsSignature(existing.allItems) === shelfItemsSignature(items)) return;
    var oldIdx = vs.rails.indexOf(existing);
    var wasFocusedInThisShelf = (app.view === 'home' && !vs.inNav && vs.railIndex === oldIdx);
    var prevItemIdx = existing.lastIndex;
    var replacement = buildShelfBlock(vs, key, title, items, opts);
    replacement.lastIndex = Math.min(prevItemIdx, Math.max(0, replacement.nodes.length - 1));
    if (existing.sectionEl.parentNode) {
      existing.sectionEl.parentNode.replaceChild(replacement.sectionEl, existing.sectionEl);
    }
    if (oldIdx >= 0) vs.rails[oldIdx] = replacement;
    vs.shelfMap[key] = replacement;
    recomputeViewLayout(vs);
    if (wasFocusedInThisShelf) focusViewPosition(vs, oldIdx, replacement.lastIndex);
    return;
  }

  /* Brand new shelf: append surgically to canvas without touching existing DOM or focus! */
  var newRail = buildShelfBlock(vs, key, title, items, opts);
  if (opts.insertAfterHero && vs.rails.length >= 1) {
    var afterEl = vs.rails[0].sectionEl.nextSibling;
    vs.canvasEl.insertBefore(newRail.sectionEl, afterEl);
    vs.rails.splice(1, 0, newRail);
    if (vs.railIndex >= 1) vs.railIndex += 1;
  } else {
    vs.canvasEl.appendChild(newRail.sectionEl);
    vs.rails.push(newRail);
  }
  vs.shelfMap[key] = newRail;
  app.metrics.homeShelfAppends += 1;
  recomputeViewLayout(vs);
}

function syncContinueShelfOnHome() {
  var vs = app.views.home;
  if (!vs || !vs.mounted || vs.hasStatePanel) return;
  var cont = getContinueList();
  if (!cont.length) return;
  mountOrUpdateHomeShelf('continue', 'Continue Watching', cont, { isContinue: true, insertAfterHero: true });
}

function renderCategoryView(viewName, shelves, kicker) {
  var vs = app.views[viewName];
  if (!vs) return;
  resetViewCanvas(vs);
  var heroItem = shelves[0] && shelves[0].items[0] ? shelves[0].items[0] : null;
  if (heroItem) {
    var hr = buildHeroBlock(heroItem, kicker, false, null);
    vs.canvasEl.appendChild(hr.sectionEl);
    vs.rails.push(hr);
    vs.hasHero = true;
  }
  for (var i = 0; i < shelves.length; i++) {
    var sr = buildShelfBlock(vs, viewName + '-' + i, shelves[i].title, shelves[i].items, false);
    vs.canvasEl.appendChild(sr.sectionEl);
    vs.rails.push(sr);
    vs.shelfMap[sr.id] = sr;
  }
  if (!shelves.length) {
    var pr = buildStatePanelBlock(app.loadingState === 'error');
    vs.canvasEl.appendChild(pr.sectionEl);
    vs.rails.push(pr);
    vs.hasStatePanel = true;
  }
  recomputeViewLayout(vs);
  vs.mounted = true;
  if (app.view === viewName) focusViewPosition(vs, 0, 0);
}

function renderSearchView() {
  var vs = app.views.search;
  if (!vs) return;
  resetViewCanvas(vs);

  var bar = el('div', 'fs-tv-search-bar');
  var input = el('input', 'fs-tv-search-input');
  input.id = 'fs-tv-search-input';
  input.type = 'search';
  input.setAttribute('inputmode', 'search');
  input.setAttribute('data-nav', '1');
  input.placeholder = 'Search films and series (press Mic on remote)...';
  input.value = app.searchQuery || '';
  input.addEventListener('focus', function () { app.isInputFocused = true; });
  input.addEventListener('blur', function () { app.isInputFocused = false; });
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
  vs.canvasEl.appendChild(bar);

  vs.rails.push({
    id: 'search-bar',
    type: 'search-bar',
    sectionEl: bar,
    trackEl: null,
    nodes: [input, voiceBtn],
    itemPitch: 0,
    topY: 0,
    height: SEARCH_BAR_H,
    offsetPx: 0,
    lastIndex: 0
  });

  var resultsWrap = el('div');
  resultsWrap.id = 'fs-tv-search-results';
  vs.canvasEl.appendChild(resultsWrap);

  vs.mounted = true;
  populateSearchResults();
  if (app.view === 'search') focusViewPosition(vs, 0, 0);
}

function populateSearchResults() {
  var vs = app.views.search;
  var wrap = getEl('fs-tv-search-results');
  if (!vs || !wrap) return;
  wrap.innerHTML = '';
  /* Keep rail 0 (search-bar), drop old result grid rails */
  vs.rails.length = 1;

  var items;
  if (!app.searchQuery || !app.searchQuery.trim()) {
    items = (app.homeShelves[0] && app.homeShelves[0].items) ? app.homeShelves[0].items.slice(0, 14) : [];
  } else {
    items = app.searchResults.slice(0, MAX_GRID_CARDS);
  }

  if (!items.length) {
    wrap.appendChild(el('div', 'fs-tv-empty', app.searchQuery ? ('No results for "' + app.searchQuery + '"') : 'Start typing or use Voice Search'));
    recomputeViewLayout(vs);
    return;
  }

  for (var i = 0; i < items.length; i += GRID_COLS) {
    var rowEl = el('div', 'fs-tv-grid-row');
    var rowNodes = [];
    for (var j = i; j < Math.min(items.length, i + GRID_COLS); j++) {
      var c = makePosterCard(items[j], { delegated: true });
      c.setAttribute('data-card-idx', String(j));
      rowEl.appendChild(c);
      rowNodes.push(c);
    }
    attachDelegatedCardClick(rowEl, function (idx) {
      var it = items[idx];
      if (it) openDetail(it.mediaType, it.id, it);
    });
    wrap.appendChild(rowEl);
    vs.rails.push({
      id: 'search-row-' + Math.floor(i / GRID_COLS),
      type: 'grid-row',
      sectionEl: rowEl,
      trackEl: null,
      nodes: rowNodes,
      itemPitch: 0,
      topY: 0,
      height: GRID_ROW_H,
      offsetPx: 0,
      lastIndex: 0
    });
  }
  recomputeViewLayout(vs);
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
  setFocusNode(inputEl, true);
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

function renderWatchlistView() {
  var vs = app.views.watchlist;
  if (!vs) return;
  resetViewCanvas(vs);
  vs.dirty = false;

  var list = getWatchlist();
  var head = el('div', 'fs-tv-watchlist-head');
  head.appendChild(el('h2', 'fs-tv-shelf-title', 'My List'));
  head.appendChild(el('span', 'fs-tv-shelf-count', String(list.length) + ' saved'));
  vs.canvasEl.appendChild(head);

  if (!list.length) {
    vs.canvasEl.appendChild(el('div', 'fs-tv-empty', 'Nothing saved yet. Select "My List" on any film or series.'));
    vs.mounted = true;
    vs.totalHeight = 300;
    if (app.view === 'watchlist') focusCurrentView();
    return;
  }

  var lim = Math.min(list.length, MAX_GRID_CARDS);
  var y = WATCHLIST_HEAD_H;
  for (var i = 0; i < lim; i += GRID_COLS) {
    var rowEl = el('div', 'fs-tv-grid-row');
    var rowNodes = [];
    for (var j = i; j < Math.min(lim, i + GRID_COLS); j++) {
      var c = makePosterCard(list[j]);
      rowEl.appendChild(c);
      rowNodes.push(c);
    }
    vs.canvasEl.appendChild(rowEl);
    vs.rails.push({
      id: 'wl-row-' + Math.floor(i / GRID_COLS),
      type: 'grid-row',
      sectionEl: rowEl,
      trackEl: null,
      nodes: rowNodes,
      itemPitch: 0,
      topY: y,
      height: GRID_ROW_H,
      offsetPx: 0,
      lastIndex: 0
    });
    y += GRID_ROW_H;
  }
  vs.totalHeight = y;
  vs.mounted = true;
  if (app.view === 'watchlist') focusViewPosition(vs, 0, 0);
}

function buildEpisodeCardsIntoTrack(trackEl, item, episodes) {
  trackEl.innerHTML = '';
  trackEl.style.transform = 'translate3d(0, 0, 0)';
  var nodes = [];
  for (var e = 0; e < episodes.length; e++) {
    var ep = episodes[e];
    var card = el('button', 'fs-tv-ep-card');
    card.type = 'button';
    card.setAttribute('data-nav', '1');
    card.setAttribute('data-card-idx', String(e));
    card.setAttribute('data-ep-num', String(ep.episode_number));
    var artOuter = el('div', 'fs-tv-ep-art-outer');
    artOuter.style.position = 'relative';
    artOuter.style.width = EP_CARD_W + 'px';
    artOuter.style.height = '194px';
    var art = el('div', 'fs-tv-ep-art');
    art.appendChild(el('div', 'fs-tv-card-placeholder', 'E' + ep.episode_number));
    /* Tizen 6.5 image budget: w300 for episode stills! */
    var still = imgUrl(ep.still_path || item.backdropPath, 'w300');
    if (still) {
      (function (imgEl, srcUrl, altTxt) {
        imgEl.alt = altTxt;
        imgEl.setAttribute('loading', 'lazy');
        imgEl.setAttribute('decoding', 'async');
        imgEl.addEventListener('load', function () { imgEl.classList.add('is-loaded'); });
        imgEl.addEventListener('error', function () { if (imgEl.parentNode) imgEl.parentNode.removeChild(imgEl); });
        imgEl.src = srcUrl;
        if (imgEl.complete && imgEl.naturalWidth > 0) imgEl.classList.add('is-loaded');
        art.appendChild(imgEl);
      })(el('img'), still, ep.name || '');
    }
    art.appendChild(el('div', 'fs-tv-badge', 'E' + ep.episode_number + (ep.runtime ? (' \u00B7 ' + ep.runtime + 'm') : '')));
    var ece = getContinueEntry('tv', item.id, app.detailSeasonNum, ep.episode_number);
    if (ece && ece.duration > 0) {
      var pt = el('div', 'fs-tv-progress-track');
      var pf = el('div', 'fs-tv-progress-fill');
      pf.style.width = Math.max(4, Math.min(100, Math.round((ece.position / ece.duration) * 100))) + '%';
      pt.appendChild(pf);
      art.appendChild(pt);
    }
    artOuter.appendChild(art);
    artOuter.appendChild(el('div', 'fs-glass-ring'));
    var body = el('div', 'fs-tv-ep-body');
    body.appendChild(el('div', 'fs-tv-ep-title', ep.name || ('Episode ' + ep.episode_number)));
    body.appendChild(el('div', 'fs-tv-ep-desc', ep.overview || ''));
    card.appendChild(artOuter);
    card.appendChild(body);
    trackEl.appendChild(card);
    nodes.push(card);
  }
  if (!trackEl.__fsEpDelegated) {
    trackEl.__fsEpDelegated = true;
    attachDelegatedCardClick(trackEl, function (idx) {
      var detItem = (app.detail && app.detail.item) ? app.detail.item : item;
      var epObj = app.detailEpisodes && app.detailEpisodes[idx];
      if (!epObj || !detItem) return;
      var eCont = getContinueEntry('tv', detItem.id, app.detailSeasonNum, epObj.episode_number);
      startPlayback(detItem, app.detailSeasonNum, epObj.episode_number, eCont ? eCont.position : 0);
    });
  }
  return nodes;
}

function renderDetailView() {
  var vs = app.views.detail;
  if (!vs || !app.detail) return;
  resetViewCanvas(vs);
  var d = app.detail;
  var item = d.item;

  var heroRail = buildHeroBlock(item, item.mediaType === 'tv' ? 'Series' : 'Featured film', true, d);
  vs.canvasEl.appendChild(heroRail.sectionEl);
  vs.rails.push(heroRail);

  var y = DETAIL_HERO_H;

  if (item.mediaType === 'tv' && d.seasons && d.seasons.length) {
    var epSec = el('section', 'fs-tv-ep-section');
    var sHead = el('div', 'fs-tv-shelf-head');
    sHead.appendChild(el('h2', 'fs-tv-shelf-title', 'Episodes'));
    sHead.appendChild(el('span', 'fs-tv-shelf-count', plural(d.seasons.length, 'season')));
    epSec.appendChild(sHead);

    var tabsWrap = el('div', 'fs-tv-detail-seasons');
    var tabsTrack = el('div', 'fs-tv-track');
    tabsWrap.appendChild(tabsTrack);
    var tabNodes = [];
    for (var s = 0; s < d.seasons.length; s++) {
      (function (sn, sIdx) {
        var tb = el('button', 'fs-tv-season-tab' + (sn.season_number === app.detailSeasonNum ? ' is-active' : ''), sn.name || ('Season ' + sn.season_number));
        tb.type = 'button';
        tb.setAttribute('data-nav', '1');
        tb.setAttribute('data-season-num', String(sn.season_number));
        tb.addEventListener('click', function () {
          loadSeasonEpisodes(item.id, sn.season_number, sIdx);
        });
        tabsTrack.appendChild(tb);
        tabNodes.push(tb);
      })(d.seasons[s], s);
    }
    epSec.appendChild(tabsWrap);

    var epViewport = el('div', 'fs-tv-ep-viewport');
    var epTrack = el('div', 'fs-tv-track');
    epTrack.id = 'fs-tv-episodes-track';
    epViewport.appendChild(epTrack);
    epSec.appendChild(epViewport);
    vs.canvasEl.appendChild(epSec);

    var tabsRail = {
      id: 'detail-seasons',
      type: 'tabs',
      sectionEl: tabsWrap,
      trackEl: tabsTrack,
      nodes: tabNodes,
      itemPitch: 160,
      gap: 12,
      topY: y + EP_SECTION_HEAD_H + 24,
      height: SEASON_TABS_H,
      offsetPx: 0,
      lastIndex: 0
    };
    vs.rails.push(tabsRail);

    var epNodes = buildEpisodeCardsIntoTrack(epTrack, item, app.detailEpisodes);
    var epRail = {
      id: 'detail-episodes',
      type: 'episodes',
      sectionEl: epViewport,
      trackEl: epTrack,
      nodes: epNodes,
      itemPitch: EP_PITCH,
      gap: EP_GAP,
      topY: y + EP_SECTION_HEAD_H + 24 + SEASON_TABS_H,
      height: EP_ROW_H,
      offsetPx: 0,
      lastIndex: 0
    };
    vs.rails.push(epRail);
    vs.shelfMap['episodes'] = epRail;
    vs.shelfMap['seasons'] = tabsRail;
    y += 24 + EP_SECTION_HEAD_H + SEASON_TABS_H + EP_ROW_H;
  }

  if (d.recommendations && d.recommendations.length) {
    var recRail = buildShelfBlock(vs, 'detail-recs', 'Related Titles', d.recommendations, false);
    recRail.topY = y;
    vs.canvasEl.appendChild(recRail.sectionEl);
    vs.rails.push(recRail);
    y += SHELF_H;
  }

  vs.totalHeight = y;
  vs.mounted = true;
  if (app.view === 'detail') focusViewPosition(vs, 0, 0);
}

/* Surgical season switch: updates ONLY active tab class & episode track (NO hero/backdrop rebuild!) */
function updateDetailEpisodesSurgically(seasonNum, keepTabFocus) {
  var vs = app.views.detail;
  if (!vs || !app.detail) return;
  var tabsRail = vs.shelfMap['seasons'];
  var epRail = vs.shelfMap['episodes'];
  if (!tabsRail || !epRail) {
    renderDetailView();
    return;
  }
  var activeTabIdx = 0;
  for (var i = 0; i < tabsRail.nodes.length; i++) {
    var n = tabsRail.nodes[i];
    var isAct = Number(n.getAttribute('data-season-num')) === Number(seasonNum);
    if (isAct) { n.classList.add('is-active'); activeTabIdx = i; }
    else n.classList.remove('is-active');
  }
  epRail.nodes = buildEpisodeCardsIntoTrack(epRail.trackEl, app.detail.item, app.detailEpisodes);
  epRail.offsetPx = 0;
  epRail.lastIndex = 0;
  if (keepTabFocus && app.view === 'detail') {
    var tabRailIdx = vs.rails.indexOf(tabsRail);
    if (tabRailIdx >= 0) focusViewPosition(vs, tabRailIdx, activeTabIdx);
  }
}

/* ============================================================================
 * DATA LOADING (3-PATH BOOTSTRAP + 6H LOCALSTORAGE CACHE + ZERO-STEAL APPEND)
 * ========================================================================== */
function disconnectDomObserver() {
  stopBootstrapPoller();
}

function clearHardBootWatchdog() {
  if (app.hardBootWatchdog) {
    clearTimeout(app.hardBootWatchdog);
    app.hardBootWatchdog = null;
  }
}

function armHardBootWatchdog() {
  clearHardBootWatchdog();
  app.hardBootWatchdog = setTimeout(function () {
    app.hardBootWatchdog = null;
    if (app.cinemaReady || app.homeShelves.length) return;
    app.loadingState = 'error';
    app.stage = 'Session check required';
    if (app.uiMode === 'cinema' && app.view === 'home') {
      renderHomeFull();
    }
    updateLoadingStatusText();
    /* 100% Cinema UI Lock: NEVER drop to Browser UI automatically! */
  }, 5000);
}

function upsertHomeShelfData(key, title, items) {
  if (!items || !items.length) return;
  clearHardBootWatchdog();
  disconnectDomObserver();
  markCatalogReady();
  app.cinemaReady = true;
  var found = false;
  for (var i = 0; i < app.homeShelves.length; i++) {
    if (app.homeShelves[i].key === key) {
      app.homeShelves[i].items = items;
      found = true;
      break;
    }
  }
  if (app.heroItem && app.homeHeroRefs && String(app.heroItem.id) === String(items[0].id) && app.heroItem.overview !== items[0].overview) {
    app.homeHeroRefs.itemId = '';
    applyHomeHeroItem(items[0]);
  }
  if (!found) {
    app.homeShelves.push({ key: key, title: title, items: items });
  }
  mountOrUpdateHomeShelf(key, title, items, false);
}

function applyCachedCatalogToHome(cached, sourceLabel) {
  clearHardBootWatchdog();
  disconnectDomObserver();
  markCatalogReady();
  app.cinemaReady = true;
  app.heroItem = cached.hero || (cached.shelves[0] && cached.shelves[0].items[0]) || null;
  app.homeShelves = [];
  for (var i = 0; i < cached.shelves.length; i++) {
    app.homeShelves.push({
      key: cached.shelves[i].key || ('cached-' + i),
      title: cached.shelves[i].title,
      items: cached.shelves[i].items
    });
  }
  app.loadingState = 'ready';
  setBootStage('[3/3] Rendered from cache');
  markInteractive(sourceLabel || 'cache');
  renderHomeFull();
}

function tryHarvestDomFallback() {
  if (app.homeShelves.length) { disconnectDomObserver(); clearHardBootWatchdog(); return false; }
  var harvested = harvestDomTitles();
  if (harvested.length) {
    app.heroItem = harvested[0];
    app.homeShelves = [{ key: 'dom-featured', title: 'Featured on FlyStream', items: harvested }];
    app.loadingState = 'fallback';
    disconnectDomObserver();
    clearHardBootWatchdog();
    markCatalogReady();
    markInteractive('dom');
    renderHomeFull();
    return true;
  }
  return false;
}

function loadHomeData(isRetry) {
  if (app.shelfQueueTimer) { clearTimeout(app.shelfQueueTimer); app.shelfQueueTimer = null; }
  if (app.probeDelayTimer) { clearTimeout(app.probeDelayTimer); app.probeDelayTimer = null; }
  app.lastError = '';

  if (isRetry) {
    app.homeShelves = [];
    app.heroItem = null;
    app.turnstileState = 'idle';
    app.loadingState = 'loading';
    app.cinemaReady = false;
    app.autoNativeTriggered = false;
    if (app.uiMode === 'cinema') renderHomeFull();
  }

  /* Path 0 (Stale-While-Revalidate): render even >6h/7d cache in <20ms on Frame 1, refresh silently! */
  var hydratedFromCache = false;
  if (!isRetry && !app.homeShelves.length) {
    var cached = readCatalogCache(true);
    if (cached) {
      hydratedFromCache = true;
      applyCachedCatalogToHome(cached, 'cache');
    }
  }

  /* Path 1 (Cold boot, no cache): stay 100% in Cinema UI with sleek Liquid Glass skeleton! */
  if (!app.homeShelves.length) {
    app.loadingState = 'loading';
    armHardBootWatchdog();
    setBootStage('Loading screening room...');
    var ssrItems = extractSsrCatalog();
    if (ssrItems.length) {
      app.heroItem = ssrItems[0];
      app.loadingState = 'ready';
      app.cinemaReady = true;
      markInteractive('ssr');
      upsertHomeShelfData('ssr-featured', 'Featured Tonight', ssrItems);
      setBootStage('[3/3] Rendering shelves...');
    } else if (app.uiMode === 'cinema' && app.view === 'home') {
      renderHomeFull();
    }
  }

  /* Path 2 (Delayed Staggered Background API): 300ms after paint & initial ticks */
  var restFeeds = [
    { key: 'trending-tv', title: 'Trending Series', path: '/api/tmdb/trending/tv/day', type: 'tv', params: { language: 'en-US', page: '1' } },
    { key: 'popular-movie', title: 'Popular Films', path: '/api/tmdb/movie/popular', type: 'movie', params: { language: 'en-US', page: '1' } },
    { key: 'popular-tv', title: 'Popular Series', path: '/api/tmdb/tv/popular', type: 'tv', params: { language: 'en-US', page: '1' } },
    { key: 'top-movie', title: 'Top Rated Films', path: '/api/tmdb/movie/top_rated', type: 'movie', params: { language: 'en-US', page: '1' } }
  ];

  function loadRemainingSequentially(idx) {
    if (idx >= restFeeds.length) {
      saveCatalogCache();
      return;
    }
    var f = restFeeds[idx];
    apiFetch(f.path, f.params, false, 3000).then(function (res) {
      if (res.ok) {
        var items = mapTitles(res.data, f.type);
        if (items.length) {
          upsertHomeShelfData(f.key, f.title, items);
        }
      }
      app.shelfQueueTimer = setTimeout(function () {
        loadRemainingSequentially(idx + 1);
      }, 160);
    });
  }

  function runFirstProbe() {
    if (app.apiProbeInFlight) return;
    app.apiProbeInFlight = true;
    setBootStage('Background check: /api/tmdb/trending/movie/day...');
    apiFetch('/api/tmdb/trending/movie/day', { language: 'en-US', page: '1' }, !hydratedFromCache, 2800).then(function (res) {
      app.apiProbeInFlight = false;
      if (res.ok) {
        var probeItems = mapTitles(res.data, 'movie');
        if (probeItems.length) {
          var wasFallback = app.loadingState === 'fallback';
          app.loadingState = 'ready';
          app.cinemaReady = true;
          if (!app.heroItem || app.heroItem.isDomFallback || !app.heroItem.backdropPath) {
            app.heroItem = probeItems[0];
          }
          markInteractive('api');
          markCatalogReady();
          setBootStage('[3/3] Cinema UI ready (HTTP 200)');
          if (wasFallback) {
            app.homeShelves = [{ key: 'trending-movie', title: 'Trending Films', items: probeItems }];
            renderHomeFull();
          } else {
            upsertHomeShelfData('trending-movie', 'Trending Films', probeItems);
          }
          saveCatalogCache();
          if (app.uiMode === 'live' && !app.userChoseLive && !app.player.active) {
            switchUiMode('cinema', false);
          }
          app.shelfQueueTimer = setTimeout(function () {
            loadRemainingSequentially(0);
          }, 140);
          return;
        }
      }
      if (!app.cinemaReady) {
        app.loadingState = 'idle';
        app.stage = 'Live Site active (waiting for session)';
        updateLoadingStatusText();
      }
    });
  }

  app.probeDelayTimer = setTimeout(runFirstProbe, hydratedFromCache ? 500 : 300);
}

function loadCategoryFeeds(feeds, targetProp, viewName, kicker) {
  var vs = app.views[viewName];
  if (app[targetProp].length && vs && vs.mounted) {
    focusCurrentView();
    return;
  }
  if (app.categoryTimers[viewName]) {
    clearTimeout(app.categoryTimers[viewName]);
    app.categoryTimers[viewName] = null;
  }
  app[targetProp] = [];
  var loaded = 0;
  function loadNext(idx) {
    if (idx >= feeds.length) return;
    var f = feeds[idx];
    apiFetch(f.path, f.params, idx === 0, 3500).then(function (res) {
      if (res.ok) {
        var items = mapTitles(res.data, f.type);
        if (items.length) {
          loaded += 1;
          if (app.categoryTimers[viewName]) {
            clearTimeout(app.categoryTimers[viewName]);
            app.categoryTimers[viewName] = null;
          }
          app[targetProp].push({ title: f.title, items: items });
          if (loaded === 1) {
            renderCategoryView(viewName, app[targetProp], kicker);
          } else if (vs && vs.mounted) {
            var sr = buildShelfBlock(vs, viewName + '-' + (app[targetProp].length - 1), f.title, items, false);
            vs.canvasEl.appendChild(sr.sectionEl);
            vs.rails.push(sr);
            recomputeViewLayout(vs);
          }
        }
      }
      setTimeout(function () { loadNext(idx + 1); }, 140);
    });
  }
  loadNext(0);
  app.categoryTimers[viewName] = setTimeout(function () {
    app.categoryTimers[viewName] = null;
    if (!loaded && app.view === viewName) {
      app.loadingState = 'error';
      renderCategoryView(viewName, [], kicker);
    }
  }, 5500);
}

function loadMoviesData() {
  loadCategoryFeeds([
    { title: 'Trending Films', path: '/api/tmdb/trending/movie/day', type: 'movie', params: { language: 'en-US', page: '1' } },
    { title: 'Popular Films', path: '/api/tmdb/movie/popular', type: 'movie', params: { language: 'en-US', page: '1' } },
    { title: 'Top Rated Films', path: '/api/tmdb/movie/top_rated', type: 'movie', params: { language: 'en-US', page: '1' } }
  ], 'movieShelves', 'movies', 'Films');
}

function loadTvData() {
  loadCategoryFeeds([
    { title: 'Trending Series', path: '/api/tmdb/trending/tv/day', type: 'tv', params: { language: 'en-US', page: '1' } },
    { title: 'Popular Series', path: '/api/tmdb/tv/popular', type: 'tv', params: { language: 'en-US', page: '1' } }
  ], 'tvShelves', 'tv', 'Series');
}

function openDetail(mediaType, id, stubItem) {
  app.detailRequestId += 1;
  var reqId = app.detailRequestId;
  if (app.view !== 'detail') app.viewStack.push(app.view);
  app.view = 'detail';
  updateNavActive();
  showViewPane('detail');
  app.detail = {
    item: stubItem || { mediaType: mediaType, id: id, name: 'Loading...', posterPath: null, backdropPath: null, overview: '', year: '', vote: null },
    imdbId: null, runtimeMin: null, seasons: [], recommendations: []
  };
  app.detailEpisodes = [];
  app.detailSeasonNum = 1;
  renderDetailView();

  apiFetch('/api/tmdb/' + mediaType + '/' + id, {
    language: 'en-US',
    append_to_response: 'external_ids,recommendations'
  }, true, 4000).then(function (res) {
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
      renderDetailView();
      loadSeasonEpisodes(id, app.detailSeasonNum, 0, false);
    } else if (app.view === 'detail') {
      renderDetailView();
    }
  });
}

function loadSeasonEpisodes(tvId, seasonNum, tabIdx, keepTabFocus) {
  app.seasonRequestId += 1;
  var reqId = app.seasonRequestId;
  app.detailSeasonNum = seasonNum;
  apiFetch('/api/tmdb/tv/' + tvId + '/season/' + seasonNum, { language: 'en-US' }, true, 4000).then(function (res) {
    if (reqId !== app.seasonRequestId) return;
    app.detailEpisodes = (res.ok && res.data && Array.isArray(res.data.episodes)) ? res.data.episodes : [];
    if (app.view === 'detail') {
      updateDetailEpisodesSurgically(seasonNum, keepTabFocus !== false);
    }
  });
}

function navigateTo(view, clearStack) {
  if (app.player.active) closePlayer({ skipRestore: true });
  if (clearStack) app.viewStack = [];
  app.view = view;
  updateNavActive();
  showViewPane(view);

  var vs = app.views[view];
  if (view === 'home') {
    if (!vs.mounted) renderHomeFull();
    else { syncContinueShelfOnHome(); focusCurrentView(); }
  } else if (view === 'movies') {
    loadMoviesData();
  } else if (view === 'tv') {
    loadTvData();
  } else if (view === 'search') {
    if (!vs.mounted) renderSearchView();
    else focusCurrentView();
  } else if (view === 'watchlist') {
    if (!vs.mounted || vs.dirty) renderWatchlistView();
    else focusCurrentView();
  }
}

function switchUiMode(mode, isUserAction) {
  var root = getEl(ROOT_ID);
  var liveBar = getEl(LIVE_BAR_ID);
  if (mode === 'cinema') {
    app.uiMode = 'cinema';
    app.nativeMode = false;
    if (isUserAction) app.userChoseLive = false;
    document.body.classList.remove('fs-tv-live-mode');
    document.body.classList.remove('fs-tv-native-nav');
    document.body.classList.add('fs-tv-active');
    if (app.cinemaReady) document.body.classList.add('fs-tv-catalog-ready');
    if (root) root.classList.remove('is-hidden');
    if (liveBar) liveBar.classList.add('is-hidden');
    suppressHostParasites();
    var vs = app.views[app.view];
    if (vs && !vs.mounted && app.view === 'home') renderHomeFull();
    focusCurrentView();
    if (isUserAction) showToast('Cinema UI active (Green: Live Site)', 1600);
  } else {
    if (app.player.active) closePlayer({ skipRestore: true });
    app.uiMode = 'live';
    app.nativeMode = true;
    if (isUserAction) app.userChoseLive = true;
    document.body.classList.remove('fs-tv-active');
    document.body.classList.remove('fs-tv-catalog-ready');
    document.body.classList.add('fs-tv-live-mode');
    document.body.classList.add('fs-tv-native-nav');
    if (root) root.classList.add('is-hidden');
    if (liveBar) liveBar.classList.remove('is-hidden');
    focusCurrentView();
    if (isUserAction) showToast('Live Site UI active (Green: Cinema UI)', 1600);
  }
}

function toggleNativeSiteView(enableNative, targetPath) {
  if (enableNative && targetPath) {
    app.nativeTargetPath = targetPath;
    try {
      var host = String((window.location && window.location.hostname) || '').toLowerCase();
      if (/(?:^|\.)flystream\.net$/i.test(host)) {
        var existingLink = document.querySelector('#fs-app a[href="' + targetPath + '"]');
        if (existingLink) existingLink.click();
        else window.location.href = targetPath;
      } else if (window.history && typeof window.history.pushState === 'function') {
        window.history.pushState({}, '', targetPath);
      }
    } catch (eNav) {}
  }
  switchUiMode(enableNative ? 'live' : 'cinema', true);
}

/* ============================================================================
 * MODULE E: CINEMA PLAYER (LAZY HLS.JS, DIRECT MP4, DEBOUNCED SCRUB, UP-NEXT)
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

function stripSegmentWrapper(buf) {
  if (!buf || !(buf instanceof ArrayBuffer) || buf.byteLength < 20) return buf;
  var bytes = new Uint8Array(buf);
  /* Already clean MPEG-TS */
  if (bytes[0] === 0x47 && (buf.byteLength < 189 || bytes[188] === 0x47)) return buf;
  /* Exact 12-byte JFIF disguise header (MPEG-TS or fMP4) */
  var jfifMatch = true;
  for (var i = 0; i < JFIF_DISGUISE.length; i++) {
    if (bytes[i] !== JFIF_DISGUISE[i]) { jfifMatch = false; break; }
  }
  if (jfifMatch) {
    var b12 = bytes[12];
    var isTs = b12 === 0x47 && (buf.byteLength < 201 || bytes[200] === 0x47);
    var box = String.fromCharCode(bytes[16], bytes[17], bytes[18], bytes[19]);
    var isMp4 = box === 'ftyp' || box === 'styp' || box === 'moof' || box === 'sidx' || box === 'moov';
    if (isTs || isMp4) return buf.slice(12);
  }
  /* Small non-TS prefix scan (first 64 bytes) for disguised PNG/GIF/JFIF sync pairs */
  var scanMax = Math.min(64, buf.byteLength - 189);
  for (var s = 1; s <= scanMax; s++) {
    if (bytes[s] === 0x47 && bytes[s + 188] === 0x47) {
      return buf.slice(s);
    }
  }
  return buf;
}

function buildOriginSegmentFallbackUrl(urlStr) {
  try {
    var curOrigin = (window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : ORIGIN;
    var u = new window.URL(String(urlStr || ''), curOrigin);
    if (!u.searchParams.has('sg')) return '';
    if (!/^\/(?:flyhigh-seg|source-hls|flypass-hls)\//.test(u.pathname)) return '';
    u.searchParams.delete('sg');
    var q = u.searchParams.toString();
    return curOrigin + u.pathname + (q ? ('?' + q) : '');
  } catch (e) {
    return '';
  }
}

function createFsHlsLoader() {
  if (!window.Hls || !window.Hls.DefaultConfig || !window.Hls.DefaultConfig.loader) return undefined;
  var BaseLoader = window.Hls.DefaultConfig.loader;
  function FsHlsLoader(cfg) {
    BaseLoader.call(this, cfg);
    this._fsCfg = cfg;
    this._fsRetriedOrigin = false;
    this._fsRetriedAuth = false;
    this._fsRetry = null;
    this._fsAborted = false;
  }
  FsHlsLoader.prototype = Object.create(BaseLoader.prototype);
  FsHlsLoader.prototype.constructor = FsHlsLoader;
  FsHlsLoader.prototype.abort = function () {
    this._fsAborted = true;
    if (this._fsRetry) { try { this._fsRetry.abort(); } catch (eA) {} }
    return BaseLoader.prototype.abort.call(this);
  };
  FsHlsLoader.prototype.destroy = function () {
    this._fsAborted = true;
    if (this._fsRetry) { try { this._fsRetry.destroy(); } catch (eD) {} this._fsRetry = null; }
    return BaseLoader.prototype.destroy.call(this);
  };
  FsHlsLoader.prototype.load = function (context, config, callbacks) {
    var self = this;
    var origUrl = String((context && context.url) || '');
    var isProtectedSeg = /\/(?:source-hls|flypass-hls)\//i.test(origUrl);
    var wrappedCallbacks = {
      onSuccess: function (response, stats, ctx, networkDetails) {
        if (response && response.data instanceof ArrayBuffer) {
          response.data = stripSegmentWrapper(response.data);
        }
        callbacks.onSuccess(response, stats, ctx, networkDetails);
      },
      onProgress: callbacks.onProgress,
      onTimeout: function (stats, ctx, networkDetails) {
        var fbUrl = (!self._fsRetriedOrigin) ? buildOriginSegmentFallbackUrl(origUrl) : '';
        if (fbUrl && !self._fsAborted) {
          self._fsRetriedOrigin = true;
          var nextCtx = { url: fbUrl, responseType: context.responseType, rangeStart: context.rangeStart, rangeEnd: context.rangeEnd, headers: context.headers };
          var retryLoader = new FsHlsLoader(self._fsCfg);
          retryLoader._fsRetriedOrigin = true;
          self._fsRetry = retryLoader;
          retryLoader.load(nextCtx, config, callbacks);
          return;
        }
        if (callbacks.onTimeout) callbacks.onTimeout(stats, ctx, networkDetails);
      },
      onError: function (response, ctx, networkDetails, stats) {
        var code = Number(response && response.code) || 0;
        /* ?sg= CDN-to-origin failover */
        var fbUrl = (!self._fsRetriedOrigin) ? buildOriginSegmentFallbackUrl(origUrl) : '';
        if (fbUrl && !self._fsAborted) {
          self._fsRetriedOrigin = true;
          var nextCtx = { url: fbUrl, responseType: context.responseType, rangeStart: context.rangeStart, rangeEnd: context.rangeEnd, headers: context.headers };
          var retryLoader = new FsHlsLoader(self._fsCfg);
          retryLoader._fsRetriedOrigin = true;
          self._fsRetry = retryLoader;
          retryLoader.load(nextCtx, config, callbacks);
          return;
        }
        /* 401/403 session restore retry for protected FlyStream HLS segments */
        if ((code === 401 || code === 403) && isProtectedSeg && !self._fsRetriedAuth && typeof window.SiteSessionRestore === 'function' && !self._fsAborted) {
          self._fsRetriedAuth = true;
          withTimeout(window.SiteSessionRestore(), 4000, 'SiteSessionRestore timeout').then(function (ok) {
            if (self._fsAborted) return;
            if (ok !== false) {
              var retryAuth = new FsHlsLoader(self._fsCfg);
              retryAuth._fsRetriedAuth = true;
              retryAuth._fsRetriedOrigin = self._fsRetriedOrigin;
              self._fsRetry = retryAuth;
              retryAuth.load(context, config, callbacks);
            } else if (callbacks.onError) {
              callbacks.onError(response, ctx, networkDetails, stats);
            }
          }).catch(function () {
            if (callbacks.onError) callbacks.onError(response, ctx, networkDetails, stats);
          });
          return;
        }
        if (callbacks.onError) callbacks.onError(response, ctx, networkDetails, stats);
      }
    };
    return BaseLoader.prototype.load.call(this, context, config, wrappedCallbacks);
  };
  return FsHlsLoader;
}

function sealedPlaybackFetch(url, timeoutMs) {
  var tMs = timeoutMs || 20000;
  var seal = null;
  try {
    seal = typeof window.FlyGuardSeal === 'function' ? window.FlyGuardSeal() : null;
  } catch (eS) { seal = null; }

  var hdrs = { 'Accept': 'application/json' };
  var capKeys = Object.keys(app.capturedHeaders || {});
  for (var hi = 0; hi < capKeys.length; hi++) {
    hdrs[capKeys[hi]] = app.capturedHeaders[capKeys[hi]];
  }
  if (seal && seal.id) hdrs['X-FS-Seal'] = String(seal.id);

  var ctrl = typeof window.AbortController === 'function' ? new window.AbortController() : null;
  var abortTimer = null;
  if (ctrl) {
    abortTimer = setTimeout(function () { try { ctrl.abort(); } catch (eA) {} }, tMs);
  }
  var opts = {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: hdrs
  };
  if (ctrl) opts.signal = ctrl.signal;

  var fetchFn = window.__FS_ORIG_FETCH__ || window.fetch;
  var work = fetchFn.call(window, url, opts).then(function (res) {
    var status = res.status || 0;
    return res.json().then(function (data) {
      if (res.ok && data && typeof data.enc === 'string' && seal && typeof seal.open === 'function') {
        return Promise.resolve(seal.open(data.enc)).then(function (opened) {
          if (opened && typeof opened === 'object') {
            return { ok: true, status: status, data: opened, error: '', sealed: true };
          }
          return rawFetchJson(url, tMs);
        }).catch(function () {
          return rawFetchJson(url, tMs);
        });
      }
      return {
        ok: !!res.ok,
        status: status,
        data: data,
        error: res.ok ? '' : ((data && data.error) ? String(data.error) : ('HTTP ' + status)),
        sealed: !!(seal && seal.id)
      };
    }).catch(function () {
      return { ok: false, status: status, data: null, error: 'Invalid JSON response', sealed: !!(seal && seal.id) };
    });
  });

  return withTimeout(work, tMs, 'Timeout after ' + (tMs / 1000).toFixed(1) + 's').then(function (out) {
    if (abortTimer) clearTimeout(abortTimer);
    return out;
  }).catch(function (err) {
    if (abortTimer) clearTimeout(abortTimer);
    var msg = err && err.name === 'AbortError'
      ? ('Timeout after ' + (tMs / 1000).toFixed(1) + 's')
      : (err && err.message ? err.message : 'Network error');
    return { ok: false, status: 0, data: null, error: msg, sealed: !!(seal && seal.id) };
  });
}

function fetchSealedPlaybackSearch(params, tok) {
  var url = '/api/playback-search' + qs(params);
  var pre = Promise.resolve();
  if (typeof window.TurnstileFresh === 'function') {
    pre = pre.then(function () {
      return withTimeout(window.TurnstileFresh(), 4000, 'TurnstileFresh timeout').catch(function () {});
    });
  }
  if (typeof window.FlyGuardFresh === 'function') {
    pre = pre.then(function () {
      return withTimeout(window.FlyGuardFresh(), 4000, 'FlyGuardFresh timeout').catch(function () {});
    });
  }

  var reauthedSession = false;
  function handleReauthOnce(res) {
    var d = res && res.data;
    if (!d) return Promise.resolve(res);
    if (res.status === 403 && d.error === 'Unavailable' && typeof window.TurnstileReverify === 'function') {
      return withTimeout(window.TurnstileReverify(), 4500, 'TurnstileReverify').then(function (ok) {
        return ok ? sealedPlaybackFetch(url, 25000) : res;
      }).catch(function () { return res; });
    }
    if (d.reauth === 'session' && typeof window.SiteSessionRestore === 'function' && !reauthedSession) {
      reauthedSession = true;
      return withTimeout(window.SiteSessionRestore(), 4500, 'SiteSessionRestore').then(function (ok) {
        return ok ? sealedPlaybackFetch(url, 25000) : res;
      }).catch(function () { return res; });
    }
    if (d.reauth === 'turnstile' && typeof window.TurnstileReverify === 'function') {
      return withTimeout(window.TurnstileReverify(), 4500, 'TurnstileReverify').then(function (ok) {
        return ok ? sealedPlaybackFetch(url, 25000) : res;
      }).catch(function () { return res; });
    }
    if (d.reauth === 'guard' && typeof window.FlyGuardAttest === 'function') {
      return withTimeout(window.FlyGuardAttest(), 4500, 'FlyGuardAttest').then(function (ok) {
        return ok ? sealedPlaybackFetch(url, 25000) : res;
      }).catch(function () { return res; });
    }
    if (d.error === 'SESSION_REBIND_REQUIRED' && !reauthedSession) {
      reauthedSession = true;
      return sealedPlaybackFetch(url, 25000);
    }
    return Promise.resolve(res);
  }

  function pollBusy(res, attempt) {
    var p = app.player;
    if (!p.active || p.sessionToken !== tok) return Promise.resolve(res);
    var d = res && res.data;
    var hasStreams = d && ((Array.isArray(d.streams) && d.streams.length > 0) || (Array.isArray(d.sources) && d.sources.length > 0) || (d.url && typeof d.url === 'string'));
    if (d && d.busy === true && !hasStreams && attempt < 3) {
      var waitMs = Math.min(5000, Math.max(1000, Number(d.retryAfterMs) || 2500));
      setPlayerStatus('loading', p.item ? p.item.name : 'Loading', 'Warming stream server...');
      return new Promise(function (resolve) {
        setTimeout(function () {
          if (!p.active || p.sessionToken !== tok) { resolve(res); return; }
          sealedPlaybackFetch(url, 25000).then(function (nextRes) {
            resolve(pollBusy(nextRes, attempt + 1));
          });
        }, waitMs);
      });
    }
    return Promise.resolve(res);
  }

  function waitForGuardSealIfLive() {
    var host = String((window.location && window.location.hostname) || '').toLowerCase();
    if (!/(?:^|\.)flystream\.net$/i.test(host) || typeof window.FlyGuardSeal === 'function') {
      return Promise.resolve();
    }
    return new Promise(function (resolve) {
      var waited = 0;
      var t = setInterval(function () {
        waited += 150;
        if (typeof window.FlyGuardSeal === 'function' || waited >= 2500 || !app.player.active || app.player.sessionToken !== tok) {
          clearInterval(t);
          resolve();
        }
      }, 150);
    });
  }

  return waitForGuardSealIfLive().then(function () {
    return pre;
  }).then(function () {
    if (!app.player.active || app.player.sessionToken !== tok) return { ok: false, status: 0, data: null, error: 'Cancelled' };
    return sealedPlaybackFetch(url, 25000);
  }).then(function (res) {
    if (!app.player.active || app.player.sessionToken !== tok) return res;
    return handleReauthOnce(res);
  }).then(function (res) {
    if (!app.player.active || app.player.sessionToken !== tok) return res;
    return pollBusy(res, 0);
  });
}

function detachAdoptedListeners() {
  var p = app.player;
  if (p.adoptPollTimer) { clearInterval(p.adoptPollTimer); p.adoptPollTimer = null; }
  if (p.video && p.adoptListeners) {
    var keys = Object.keys(p.adoptListeners);
    for (var i = 0; i < keys.length; i++) {
      try { p.video.removeEventListener(keys[i], p.adoptListeners[keys[i]]); } catch (eR) {}
    }
  }
  p.adoptListeners = null;
}

function adoptLiveWebPlayer(item, season, episode, resumeSec, fallbackReason) {
  var p = app.player;
  if (!p.active || !item) return;
  var tok = p.sessionToken;
  p.adoptedMode = true;
  destroyPlayerEngine();
  if (document.body) document.body.classList.add('fs-tv-adopt-player');
  setPlayerStatus('loading', item.name || 'Loading', 'Launching live FlyStream player...');

  /* Navigate #fs-app in-place to the watch route if no live video is mounted yet */
  var existingVid = document.querySelector('#player-slot video') || document.querySelector('#fs-app video');
  if (!existingVid) {
    var targetPath = item.mediaType === 'tv'
      ? ('/tv/' + item.id + '?play=1' + (season ? ('&season=' + season) : '') + (episode ? ('&episode=' + episode) : ''))
      : ('/movie/' + item.id + '?play=1');
    try {
      var host = String((window.location && window.location.hostname) || '').toLowerCase();
      var spaLink = document.querySelector('#fs-app a[href^="/' + (item.mediaType === 'tv' ? 'tv/' : 'movie/') + item.id + '"]');
      if (spaLink && typeof spaLink.click === 'function') {
        spaLink.click();
      } else if (/(?:^|\.)flystream\.net$/i.test(host) && window.history && typeof window.history.pushState === 'function') {
        window.history.pushState({}, '', targetPath);
        window.dispatchEvent(new window.PopStateEvent('popstate'));
      } else if (window.history && typeof window.history.pushState === 'function') {
        window.history.pushState({}, '', targetPath);
        try { window.dispatchEvent(new window.PopStateEvent('popstate')); } catch (ePop) {}
      }
      setTimeout(function () {
        if (!p.active || p.sessionToken !== tok) return;
        if (!document.querySelector('#player-slot video')) {
          var playBtn = document.querySelector('#fs-app [data-play], #fs-app .play-btn');
          if (playBtn && typeof playBtn.click === 'function') {
            try { playBtn.click(); } catch (eCl) {}
          }
        }
      }, 350);
    } catch (eNav) {}
  }

  var ticks = 0;
  var maxTicks = 48; /* 12000ms @ 250ms */
  function checkVideo() {
    if (!p.active || p.sessionToken !== tok) {
      if (p.adoptPollTimer) { clearInterval(p.adoptPollTimer); p.adoptPollTimer = null; }
      return true;
    }
    var cand = document.querySelector('#player-slot video') || document.querySelector('#fs-app video');
    if (cand && (cand.currentSrc || cand.getAttribute('src') || cand.readyState >= 1)) {
      if (p.adoptPollTimer) { clearInterval(p.adoptPollTimer); p.adoptPollTimer = null; }
      p.video = cand;
      p.activeDeliveryType = 'WEB';
      p.activeQualityLabel = cand.videoHeight >= 2000 ? '4K UHD' : (cand.videoHeight >= 720 ? (cand.videoHeight + 'P') : 'WEB HD');
      p.adoptListeners = {
        timeupdate: function () { updateSeekBar(false); },
        play: function () {
          setScreenSaverDisabled(true);
          var pb = getEl('fs-tv-play-btn');
          if (pb) { pb.innerHTML = ''; pb.appendChild(makeIcon('pause')); pb.appendChild(el('span', 'fs-tv-btn-label', 'Pause')); }
        },
        pause: function () {
          setScreenSaverDisabled(false);
          var pb = getEl('fs-tv-play-btn');
          if (pb) { pb.innerHTML = ''; pb.appendChild(makeIcon('play')); pb.appendChild(el('span', 'fs-tv-btn-label', 'Play')); }
          if (p.item) saveContinueProgress(p.item, p.season, p.episode, cand.currentTime, cand.duration);
        },
        ended: function () {
          setScreenSaverDisabled(false);
          if (p.item) saveContinueProgress(p.item, p.season, p.episode, cand.currentTime, cand.duration);
        }
      };
      var lk = Object.keys(p.adoptListeners);
      for (var i = 0; i < lk.length; i++) cand.addEventListener(lk[i], p.adoptListeners[lk[i]]);
      if (resumeSec && resumeSec > 1) { try { cand.currentTime = resumeSec; } catch (eS) {} }
      try { cand.playbackRate = p.playbackRate || 1; } catch (ePr) {}
      var pr = cand.play();
      if (pr && pr.catch) pr.catch(function () {});
      setPlayerStatus('hidden');
      updatePlayerBadges();
      showOsd(true);
      showToast('Playing via live web player', 1600);
      return true;
    }
    ticks += 1;
    if (ticks >= maxTicks) {
      if (p.adoptPollTimer) { clearInterval(p.adoptPollTimer); p.adoptPollTimer = null; }
      p.adoptedMode = false;
      if (document.body) document.body.classList.remove('fs-tv-adopt-player');
      setPlayerStatus('error', 'Stream unavailable', fallbackReason || 'Could not start stream in Cinema Player or live web player.');
      return true;
    }
    return false;
  }

  if (!checkVideo()) {
    p.adoptPollTimer = setInterval(checkVideo, 250);
  }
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
  if (parts.length === 3) return (Number(parts[0]) * 3600) + (Number(parts[1]) * 60) + Number(parts[2]);
  if (parts.length === 2) return (Number(parts[0]) * 60) + Number(parts[1]);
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

function applySubtitleStyling() {
  var capEl = getEl('fs-tv-captions');
  if (!capEl) return;
  var prefs = app.player.subPrefs;
  if (prefs.size === 'large') capEl.classList.add('is-large');
  else capEl.classList.remove('is-large');
  if (prefs.bg === 'shadow') capEl.classList.add('is-shadow');
  else capEl.classList.remove('is-shadow');
}

function renderActiveCue(sec) {
  var capEl = getEl('fs-tv-captions');
  if (!capEl) return;
  var p = app.player;
  var adjSec = sec + (p.subPrefs.offset || 0);
  var text = '';
  if (p.vttCues && p.vttCues.length) {
    for (var i = 0; i < p.vttCues.length; i++) {
      var c = p.vttCues[i];
      if (adjSec >= c.start && adjSec <= c.end) { text = c.text; break; }
    }
  }
  if (text === p.activeCueText) return;
  p.activeCueText = text;
  capEl.innerHTML = '';
  if (text) capEl.appendChild(el('span', '', text));
}

function hideUpNextCard(dismissForEpisode) {
  var p = app.player;
  if (p.upNextTimer) { clearInterval(p.upNextTimer); p.upNextTimer = null; }
  p.upNextVisible = false;
  if (dismissForEpisode) p.upNextDismissed = true;
  p.upNextNodes = [];
  var card = getEl('fs-tv-upnext');
  if (card) card.classList.add('is-hidden');
}

function playNextEpisode() {
  var p = app.player;
  if (!p.item || p.item.mediaType !== 'tv') return;
  hideUpNextCard(true);
  startPlayback(p.item, p.season || 1, (p.episode || 1) + 1, 0);
}

function showUpNextCard() {
  var p = app.player;
  if (!p.active || !p.item || p.item.mediaType !== 'tv' || p.upNextVisible || p.upNextDismissed) return;
  var card = getEl('fs-tv-upnext');
  if (!card) return;
  var nextEpNum = (p.episode || 1) + 1;
  var nextTitle = 'Season ' + (p.season || 1) + '  Episode ' + nextEpNum;
  if (p.episodes && p.episodes.length) {
    for (var i = 0; i < p.episodes.length; i++) {
      if (Number(p.episodes[i].episode_number) === nextEpNum && p.episodes[i].name) {
        nextTitle = 'E' + nextEpNum + ': ' + p.episodes[i].name;
        break;
      }
    }
  }
  p.upNextVisible = true;
  p.upNextCountdown = 15;
  card.innerHTML = '';
  card.classList.remove('is-hidden');
  card.appendChild(el('div', 'fs-tv-eyebrow', 'Up next'));
  card.appendChild(el('div', 'fs-tv-upnext-title', nextTitle));
  var cdEl = el('div', 'fs-tv-upnext-sub', 'Next Episode in ' + p.upNextCountdown + 's');
  cdEl.id = 'fs-tv-upnext-cd';
  card.appendChild(cdEl);

  var acts = el('div', 'fs-tv-actions');
  var playNowBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'next', 'Play Now', playNextEpisode);
  var cancelBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', null, 'Cancel', function () {
    hideUpNextCard(true);
    showToast('Auto-next cancelled', 1200);
  });
  acts.appendChild(playNowBtn);
  acts.appendChild(cancelBtn);
  card.appendChild(acts);

  p.upNextNodes = [playNowBtn, cancelBtn];
  p.upNextIndex = 0;
  if (!p.drawerOpen && !p.errorActive) setFocusNode(playNowBtn, false);

  if (p.upNextTimer) clearInterval(p.upNextTimer);
  p.upNextTimer = setInterval(function () {
    if (!p.active || !p.upNextVisible) { clearInterval(p.upNextTimer); p.upNextTimer = null; return; }
    p.upNextCountdown -= 1;
    var cd = getEl('fs-tv-upnext-cd');
    if (cd) cd.textContent = 'Next Episode in ' + Math.max(0, p.upNextCountdown) + 's';
    if (p.upNextCountdown <= 0) {
      playNextEpisode();
    }
  }, 1000);
}

function getNativeRouteForItem(item, season, episode) {
  if (!item) return '/';
  if (item.mediaType === 'tv') {
    return '/tv/' + item.id + (season && episode ? ('?season=' + season + '&episode=' + episode) : '');
  }
  return '/movie/' + item.id;
}

function setPlayerStatus(mode, title, detail) {
  var p = app.player;
  var box = getEl('fs-tv-player-status');
  if (!box) return;
  if (mode === 'hidden') {
    p.errorActive = false;
    p.loadingStream = false;
    p.errorMessage = '';
    p.statusNodes = [];
    box.classList.add('is-hidden');
    box.innerHTML = '';
    if (p.active && !p.drawerOpen && !p.upNextVisible) {
      if (p.osdVisible && p.osdNodes.length) setFocusNode(p.osdNodes[p.osdIndex] || p.osdNodes[0], false);
      else clearFocus();
    }
    return;
  }
  box.innerHTML = '';
  box.classList.remove('is-hidden');
  var isErr = mode === 'error';
  p.errorActive = isErr;
  p.loadingStream = !isErr;
  p.errorMessage = isErr ? (detail || title || 'Playback failed') : '';
  box.appendChild(el('div', 'fs-tv-eyebrow', isErr ? 'Playback error' : 'Resolving stream'));
  box.appendChild(el('h2', 'fs-tv-state-title', title || (isErr ? 'Stream unavailable' : 'Loading...')));
  if (detail) box.appendChild(el('p', 'fs-tv-state-desc', detail));
  var acts = el('div', 'fs-tv-actions');
  acts.style.flexWrap = 'wrap';
  var nodes = [];
  if (isErr) {
    var curT = (p.video && isFinite(p.video.currentTime) && p.video.currentTime > 1) ? p.video.currentTime : p.pendingSeek;
    var retryBtn = makeButton('fs-tv-btn fs-tv-btn-primary', 'refresh', 'Retry Stream', function () {
      startPlayback(p.item, p.season, p.episode, curT);
    });
    retryBtn.style.marginBottom = '10px';
    acts.appendChild(retryBtn);
    nodes.push(retryBtn);
    if (p.streams.length > 1) {
      var swBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', 'settings', 'Switch Server', function () {
        setPlayerStatus('hidden');
        openSettingsDrawer();
      });
      swBtn.style.marginBottom = '10px';
      acts.appendChild(swBtn);
      nodes.push(swBtn);
    }
    var nativePlayerBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', 'external', 'Open in Native FlyStream Player', function () {
      var route = getNativeRouteForItem(p.item, p.season, p.episode);
      closePlayer({ skipRestore: true });
      toggleNativeSiteView(true, route);
    });
    nativePlayerBtn.style.marginBottom = '10px';
    acts.appendChild(nativePlayerBtn);
    nodes.push(nativePlayerBtn);
  }
  var backBtn = makeButton('fs-tv-btn fs-tv-btn-secondary', null, 'Back to Details', function () { closePlayer(); });
  backBtn.style.marginBottom = '10px';
  acts.appendChild(backBtn);
  nodes.push(backBtn);

  box.appendChild(acts);
  p.statusNodes = nodes;
  p.statusIndex = 0;
  if (nodes.length) setFocusNode(nodes[0], false);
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
  if (p.item && !p.adoptedMode) {
    adoptLiveWebPlayer(p.item, p.season, p.episode, p.pendingSeek, reason || 'All available stream servers failed.');
    return;
  }
  p.adoptedMode = false;
  if (document.body) document.body.classList.remove('fs-tv-adopt-player');
  setPlayerStatus('error', 'Unable to play stream', reason || 'All available stream servers failed.');
}

function destroyPlayerEngine() {
  var p = app.player;
  if (p.heartbeatTimer) { clearInterval(p.heartbeatTimer); p.heartbeatTimer = null; }
  if (p.seekCommitTimer) { clearTimeout(p.seekCommitTimer); p.seekCommitTimer = null; }
  detachAdoptedListeners();
  p.seekBaseTime = null;
  p.seekDelta = 0;
  hideUpNextCard(false);
  if (p.hls) { try { p.hls.destroy(); } catch (e) {} p.hls = null; }
  p.vttCues = [];
  p.activeCueText = '';
  var capEl = getEl('fs-tv-captions');
  if (capEl) capEl.innerHTML = '';
  if (p.video && p.video.id === 'fs-tv-video') {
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
  } else if (p.video) {
    try { p.video.pause(); } catch (e3) {}
  }
}

function closePlayer(opts) {
  opts = opts || {};
  var p = app.player;
  p.sessionToken += 1;
  setScreenSaverDisabled(false);
  if (p.video && p.item) saveContinueProgress(p.item, p.season, p.episode, p.video.currentTime, p.video.duration);
  if (p.saveTimer) { clearInterval(p.saveTimer); p.saveTimer = null; }
  if (p.heartbeatTimer) { clearInterval(p.heartbeatTimer); p.heartbeatTimer = null; }
  if (p.osdTimer) { clearTimeout(p.osdTimer); p.osdTimer = null; }
  var wasAdopted = p.adoptedMode;
  destroyPlayerEngine();
  if (wasAdopted) {
    if (window._reelPlayerInstance && typeof window._reelPlayerInstance.destroy === 'function') {
      try { window._reelPlayerInstance.destroy(); } catch (eRp) {}
      window._reelPlayerInstance = null;
    }
    var pSlot = getEl('player-slot');
    if (pSlot) pSlot.innerHTML = '';
  }
  if (document.body) {
    document.body.classList.remove('fs-tv-adopt-player');
    if (app.uiMode === 'cinema') document.body.classList.add('fs-tv-active');
  }
  var wrap = getEl('fs-tv-player-wrap');
  if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
  var dr = getEl('fs-tv-drawer');
  if (dr && dr.parentNode) dr.parentNode.removeChild(dr);
  p.active = false; p.adoptedMode = false; p.drawerOpen = false; p.osdVisible = false; p.video = null;
  p.failedStreams = {}; p.errorActive = false; p.loadingStream = false; p.errorMessage = '';
  p.mediaErrorRecovered = false; p.vttCues = []; p.activeCueText = '';
  p.upNextDismissed = false; p.upNextVisible = false;

  if (opts.skipRestore) return;
  app.view = app.viewStack.length ? app.viewStack.pop() : 'home';
  updateNavActive();
  showViewPane(app.view);
  if (app.view === 'home') {
    syncContinueShelfOnHome();
    focusCurrentView();
  } else if (app.view === 'detail') {
    focusCurrentView();
  } else {
    focusCurrentView();
  }
}

function startPlayback(item, season, episode, resumeSec) {
  if (!item) return;
  loadSubPrefs();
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
  p.audioTracks = []; p.activeAudioIndex = 0; p.qualityChoice = 'auto';
  p.activeQualityLabel = 'Auto'; p.activeBitrateMbps = 0; p.activeDeliveryType = 'HLS';
  p.playbackRate = 1;
  p.drawerOpen = false; p.pendingSeek = Number(resumeSec) || 0;
  p.upNextDismissed = false; p.upNextVisible = false;
  p.seekBaseTime = null; p.seekDelta = 0;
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

  fetchSealedPlaybackSearch(params, tok).then(function (res) {
    if (!p.active || p.sessionToken !== tok) return;
    if (!res.ok || !res.data) {
      adoptLiveWebPlayer(item, p.season, p.episode, p.pendingSeek, res.error || 'FlyStream did not return playback data.');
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
    var compat = [];
    var uncompat = [];
    for (var ci = 0; ci < chosen.length; ci++) {
      if (isStreamCodecSupported(chosen[ci].videoCodec)) compat.push(chosen[ci]);
      else uncompat.push(chosen[ci]);
    }
    p.streams = compat.concat(uncompat);
    if (!p.streams.length) {
      if (res.data.unreleased) {
        setPlayerStatus('error', 'Stream unavailable', 'This title is not released digitally yet.');
        return;
      }
      adoptLiveWebPlayer(item, p.season, p.episode, p.pendingSeek, 'No direct browser streams were returned for this title.');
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
      if (p.drawerOpen) renderSettingsDrawer(true);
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
  var p = app.player;
  var qBadge = getEl('fs-tv-q-badge');
  var sBadge = getEl('fs-tv-s-badge');
  var rBadge = getEl('fs-tv-rate-badge');
  var st = p.streams[p.streamIndex];
  var delivery = st
    ? (st.sourceName === 'flypass' ? 'FLYPASS' : (st.serverSlot ? ('SERVER ' + st.serverSlot) : (p.activeDeliveryType || 'DIRECT')))
    : (p.activeDeliveryType || 'FLYPASS');
  var bitrateStr = p.activeBitrateMbps > 0 ? (' · ' + p.activeBitrateMbps.toFixed(1) + ' Mbps') : '';
  if (qBadge) qBadge.textContent = p.activeQualityLabel + bitrateStr + ' · ' + delivery;
  if (sBadge) sBadge.textContent = p.activeDeliveryType;
  if (rBadge) {
    if (p.playbackRate !== 1) {
      rBadge.textContent = String(p.playbackRate) + 'X';
      rBadge.style.display = 'block';
    } else {
      rBadge.style.display = 'none';
    }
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
  var isMp4 = st.isMp4 === true || st.type === 'mp4' || /\.mp4(\?|$)/i.test(absUrl);
  var isHls = !isMp4 && (st.isHls === true || (st.isHls !== false && /\.m3u8|\/(?:hls|source-hls|edge-hls|flypass-hls)\//i.test(absUrl)));
  p.activeDeliveryType = isHls ? 'HLS' : 'MP4';
  p.activeBitrateMbps = 0;

  if (st.quality === '2160p' || /4k|2160/i.test(String(st.quality || ''))) p.activeQualityLabel = '4K UHD';
  else if (st.quality) p.activeQualityLabel = String(st.quality).toUpperCase();
  else p.activeQualityLabel = 'AUTO';
  updatePlayerBadges();

  p.videoErrorHandler = function () {
    if (!p.active || p.sessionToken !== tok) return;
    handleStreamFailure(idx, 'Video decode or network error');
  };
  p.video.addEventListener('error', p.videoErrorHandler);

  if (isHls && typeof window.Hls !== 'function') {
    var bootHls = window.initVendorHls || window.__FS_ENSURE_HLS__;
    if (typeof bootHls === 'function') {
      try { bootHls(); } catch (eHlsBoot) {}
    }
  }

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
        var curOrigin = (window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : ORIGIN;
        if (st.viewerTorbox === true || (url && (url.charAt(0) === '/' || url.indexOf(curOrigin) === 0))) {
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
      if (hls.levels && hls.levels.length && p.qualityChoice === 'auto') {
        var topIdx = 0;
        var topH = 0;
        for (var li = 0; li < hls.levels.length; li++) {
          var lh = hls.levels[li].height || 0;
          if (lh >= topH) { topH = lh; topIdx = li; }
        }
        hls.startLevel = topIdx;
        if (topH >= 2000) p.activeQualityLabel = '4K UHD';
        else if (topH > 0) p.activeQualityLabel = topH + 'P';
        if (hls.levels[topIdx].bitrate) p.activeBitrateMbps = hls.levels[topIdx].bitrate / 1000000;
        updatePlayerBadges();
      }
      if (seekTo && seekTo > 1) { try { p.video.currentTime = seekTo; } catch (eS) {} }
      try { p.video.playbackRate = p.playbackRate || 1; } catch (ePr) {}
      if (hls.audioTracks && hls.audioTracks.length) p.audioTracks = hls.audioTracks.slice();
      var pr = p.video.play();
      if (pr && pr.catch) pr.catch(function () {});
      if (p.qualityChoice !== 'auto') applyQualityChoice(p.qualityChoice);
    });
    hls.on(window.Hls.Events.LEVEL_SWITCHED, function (_, data) {
      if (!p.active || p.sessionToken !== tok) return;
      if (hls.levels && data && hls.levels[data.level]) {
        var lvl = hls.levels[data.level];
        var h = lvl.height;
        if (h >= 2000) p.activeQualityLabel = '4K UHD';
        else if (h) p.activeQualityLabel = h + 'P';
        if (lvl.bitrate) p.activeBitrateMbps = lvl.bitrate / 1000000;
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
    /* Direct MP4 progressive fallback (does NOT evaluate hls.js!) */
    p.video.src = absUrl;
    p.videoMetaHandler = function () {
      if (p.video && p.videoMetaHandler) {
        p.video.removeEventListener('loadedmetadata', p.videoMetaHandler);
        p.videoMetaHandler = null;
      }
      if (!p.active || p.sessionToken !== tok) return;
      setPlayerStatus('hidden');
      if (p.video.videoHeight >= 2000) p.activeQualityLabel = '4K UHD';
      else if (p.video.videoHeight >= 720) p.activeQualityLabel = p.video.videoHeight + 'P';
      updatePlayerBadges();
      if (seekTo && seekTo > 1) { try { p.video.currentTime = seekTo; } catch (eS2) {} }
      try { p.video.playbackRate = p.playbackRate || 1; } catch (ePr2) {}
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
        if (p.hls.levels[bestIdx].bitrate) p.activeBitrateMbps = p.hls.levels[bestIdx].bitrate / 1000000;
      }
    }
  } else {
    p.activeQualityLabel = choice === 'auto' ? 'AUTO' : (Number(choice) >= 2000 ? '4K UHD' : (choice + 'P'));
  }
  updatePlayerBadges();
  syncSettingsDrawerActiveClasses();
}

function applyPlaybackRate(rate) {
  var p = app.player;
  var r = Number(rate) || 1;
  p.playbackRate = r;
  if (p.video) {
    try { p.video.playbackRate = r; } catch (eR) {}
  }
  updatePlayerBadges();
  syncSettingsDrawerActiveClasses();
}

function updateSubPrefs(patch) {
  var p = app.player;
  if (patch.size) p.subPrefs.size = patch.size === 'large' ? 'large' : 'normal';
  if (patch.bg) p.subPrefs.bg = patch.bg === 'shadow' ? 'shadow' : 'box';
  if (patch.offset !== undefined) {
    p.subPrefs.offset = Math.round(Math.max(-1, Math.min(1, Number(patch.offset))) * 10) / 10;
  }
  saveSubPrefs();
  applySubtitleStyling();
  if (p.video) renderActiveCue(isFinite(p.video.currentTime) ? p.video.currentTime : 0);
  syncSettingsDrawerActiveClasses();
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
  syncSettingsDrawerActiveClasses();
}

function applyAudioChoice(idx) {
  var p = app.player;
  p.activeAudioIndex = idx;
  if (p.hls && typeof p.hls.audioTrack === 'number') { try { p.hls.audioTrack = idx; } catch (e) {} }
  else if (p.video && p.video.audioTracks && p.video.audioTracks.length) {
    for (var i = 0; i < p.video.audioTracks.length; i++) p.video.audioTracks[i].enabled = (i === idx);
  }
  syncSettingsDrawerActiveClasses();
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
  applySubtitleStyling();

  var upNext = el('div', 'fs-tv-upnext is-hidden');
  upNext.id = 'fs-tv-upnext';
  wrap.appendChild(upNext);

  var pStatus = el('div', 'fs-tv-player-status is-hidden');
  pStatus.id = 'fs-tv-player-status';
  wrap.appendChild(pStatus);

  var top = el('div', 'fs-tv-osd-top');
  top.id = 'fs-tv-osd-top';
  var tLeft = el('div');
  tLeft.appendChild(el('div', 'fs-tv-osd-title', p.item.name || ''));
  if (p.item.mediaType === 'tv') tLeft.appendChild(el('div', 'fs-tv-osd-sub', 'Season ' + p.season + ' \u00B7 Episode ' + p.episode));
  top.appendChild(tLeft);

  var badges = el('div', 'fs-tv-osd-badges');
  var qb = el('div', 'fs-tv-pill', p.activeQualityLabel);
  qb.id = 'fs-tv-q-badge';
  var sb = el('div', 'fs-tv-pill', 'HLS');
  sb.id = 'fs-tv-s-badge';
  var rb = el('div', 'fs-tv-pill', '1X');
  rb.id = 'fs-tv-rate-badge';
  rb.style.display = 'none';
  badges.appendChild(qb); badges.appendChild(sb); badges.appendChild(rb);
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
  var osdNodes = [];

  var playBtn = makeButton('fs-tv-osd-btn', 'pause', 'Pause', togglePlayPause);
  playBtn.id = 'fs-tv-play-btn';
  ctrls.appendChild(playBtn); osdNodes.push(playBtn);

  var rwBtn = makeButton('fs-tv-osd-btn', 'rewind', '10s', function () { seekBy(-10); });
  ctrls.appendChild(rwBtn); osdNodes.push(rwBtn);

  var ffBtn = makeButton('fs-tv-osd-btn', 'forward', '10s', function () { seekBy(10); });
  ctrls.appendChild(ffBtn); osdNodes.push(ffBtn);

  if (p.item.mediaType === 'tv') {
    var nxBtn = makeButton('fs-tv-osd-btn', 'next', 'Next Ep', playNextEpisode);
    ctrls.appendChild(nxBtn); osdNodes.push(nxBtn);
  }
  var setBtn = makeButton('fs-tv-osd-btn', 'settings', 'Settings', openSettingsDrawer);
  setBtn.id = 'fs-tv-settings-btn';
  ctrls.appendChild(setBtn); osdNodes.push(setBtn);

  p.osdNodes = osdNodes;
  p.osdIndex = 0;

  var timeEl = el('div', 'fs-tv-time', '0:00 / 0:00');
  timeEl.id = 'fs-tv-time';
  row.appendChild(ctrls); row.appendChild(timeEl);
  bot.appendChild(row);
  wrap.appendChild(bot);
  document.body.appendChild(wrap);
  updatePlayerBadges();
}

function updateSeekBar(forceDom, previewSec) {
  var p = app.player;
  var v = p.video;
  if (!v) return;
  var dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 0;
  var cur = (typeof previewSec === 'number') ? previewSec : (isFinite(v.currentTime) ? v.currentTime : 0);
  renderActiveCue(cur);

  /* Up-Next Episode Auto-Play trigger during final 25 seconds of a TV episode */
  if (p.item && p.item.mediaType === 'tv' && !p.upNextDismissed && !p.upNextVisible && !p.drawerOpen && !p.errorActive && dur >= 26) {
    var remaining = dur - cur;
    if (remaining > 0 && remaining <= 25) {
      showUpNextCard();
    }
  }

  if (!forceDom && !p.osdVisible) return;
  var fill = getEl('fs-tv-seekfill');
  if (fill && dur > 0) fill.style.width = Math.max(0, Math.min(100, (cur / dur) * 100)) + '%';
  var tEl = getEl('fs-tv-time');
  if (tEl) {
    var prefix = (p.seekDelta !== 0) ? ((p.seekDelta > 0 ? '+' : '') + p.seekDelta + 's  ') : '';
    tEl.textContent = prefix + formatTime(cur) + ' / ' + formatTime(dur);
  }
}

function showOsd(keepFocus) {
  var p = app.player;
  p.osdVisible = true;
  updateSeekBar(true);
  var top = getEl('fs-tv-osd-top');
  var bot = getEl('fs-tv-osd-bottom');
  if (top) top.classList.remove('fs-tv-osd-hidden');
  if (bot) bot.classList.remove('fs-tv-osd-hidden');
  if (keepFocus && !p.drawerOpen && !p.errorActive && !p.upNextVisible && p.osdNodes.length) {
    setFocusNode(p.osdNodes[p.osdIndex] || p.osdNodes[0], false);
  }
  if (p.osdTimer) clearTimeout(p.osdTimer);
  if (!p.drawerOpen) p.osdTimer = setTimeout(hideOsd, 3500);
}

function hideOsd() {
  var p = app.player;
  if (p.drawerOpen) return;
  p.osdVisible = false;
  var top = getEl('fs-tv-osd-top');
  var bot = getEl('fs-tv-osd-bottom');
  if (top) top.classList.add('fs-tv-osd-hidden');
  if (bot) bot.classList.add('fs-tv-osd-hidden');
  if (!p.upNextVisible && !p.errorActive) clearFocus();
}

function openSettingsDrawer() {
  var p = app.player;
  p.drawerOpen = true;
  if (p.osdTimer) { clearTimeout(p.osdTimer); p.osdTimer = null; }
  var topBar = getEl('fs-tv-osd-top');
  if (topBar) topBar.classList.add('has-drawer');
  var botBar = getEl('fs-tv-osd-bottom');
  if (botBar) botBar.classList.add('has-drawer');
  showOsd(false);
  renderSettingsDrawer(false);
  p.drawerIndex = 0;
  if (p.drawerNodes.length) setFocusNode(p.drawerNodes[0], false);
}

function closeSettingsDrawer() {
  var p = app.player;
  p.drawerOpen = false;
  var topBar = getEl('fs-tv-osd-top');
  if (topBar) topBar.classList.remove('has-drawer');
  var botBar = getEl('fs-tv-osd-bottom');
  if (botBar) botBar.classList.remove('has-drawer');
  var dr = getEl('fs-tv-drawer');
  if (dr && dr.parentNode) dr.parentNode.removeChild(dr);
  p.drawerNodes = [];
  if (p.upNextVisible && p.upNextNodes.length) {
    showOsd(false);
    p.upNextIndex = 0;
    setFocusNode(p.upNextNodes[0], false);
    return;
  }
  showOsd(true);
  var sbIdx = p.osdNodes.length - 1;
  if (sbIdx >= 0) {
    p.osdIndex = sbIdx;
    setFocusNode(p.osdNodes[sbIdx], false);
  }
}

function syncSettingsDrawerActiveClasses() {
  var p = app.player;
  if (!p.drawerOpen || !p.drawerNodes.length) return;
  for (var i = 0; i < p.drawerNodes.length; i++) {
    var b = p.drawerNodes[i];
    var grp = b.getAttribute('data-grp');
    var val = b.getAttribute('data-val');
    var active = false;
    if (grp === 'quality') active = (p.qualityChoice === val);
    else if (grp === 'stream') active = (String(p.streamIndex) === val);
    else if (grp === 'rate') active = (String(p.playbackRate) === val);
    else if (grp === 'sub') active = (String(p.activeSubId) === val);
    else if (grp === 'sub-size') active = (p.subPrefs.size === val);
    else if (grp === 'sub-bg') active = (p.subPrefs.bg === val);
    else if (grp === 'sub-offset') active = (String(p.subPrefs.offset) === val);
    else if (grp === 'audio') active = (String(p.activeAudioIndex) === val);
    if (active) b.classList.add('is-active');
    else b.classList.remove('is-active');
  }
}

function renderSettingsDrawer(preserveIndex) {
  var p = app.player;
  var dr = getEl('fs-tv-drawer');
  if (!dr) {
    dr = el('div', 'fs-tv-drawer');
    dr.id = 'fs-tv-drawer';
    document.body.appendChild(dr);
  }
  dr.innerHTML = '';
  var nodes = [];
  dr.appendChild(el('h2', '', 'Playback Settings'));

  function addOpt(grp, val, label, onClick) {
    var b = el('button', 'fs-tv-drawer-opt', label);
    b.type = 'button';
    b.setAttribute('data-nav', '1');
    b.setAttribute('data-grp', grp);
    b.setAttribute('data-val', String(val));
    b.addEventListener('click', onClick);
    dr.appendChild(b);
    nodes.push(b);
    return b;
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Resolution'));
  var qOpts = [
    { id: '2160', label: '4K / 2160p UHD' },
    { id: '1080', label: '1080p Full HD' },
    { id: '720', label: '720p HD' },
    { id: 'auto', label: 'Auto (Highest)' }
  ];
  for (var qi = 0; qi < qOpts.length; qi++) {
    (function (qo) {
      addOpt('quality', qo.id, qo.label, function () {
        applyQualityChoice(qo.id);
        showToast('Quality: ' + qo.label, 1200);
      });
    })(qOpts[qi]);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Server / Delivery'));
  var sList = p.streams.length ? p.streams : [{ sourceName: 'flypass', quality: '2160p' }];
  for (var si = 0; si < sList.length; si++) {
    (function (st, idx) {
      var label = streamLabel(st);
      addOpt('stream', idx, label, function () {
        var curT = p.video ? p.video.currentTime : 0;
        if (p.streams.length) loadStreamIndex(idx, curT);
        syncSettingsDrawerActiveClasses();
        showToast('Delivery: ' + label, 1200);
      });
    })(sList[si], si);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Playback Speed'));
  for (var ri = 0; ri < PLAYBACK_RATES.length; ri++) {
    (function (rate) {
      addOpt('rate', rate, String(rate) + 'x', function () {
        applyPlaybackRate(rate);
        showToast('Speed: ' + rate + 'x', 1100);
      });
    })(PLAYBACK_RATES[ri]);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Subtitles'));
  addOpt('sub', 'off', 'Off', function () { applySubtitleChoice('off'); showToast('Subtitles: Off', 1000); });
  for (var subi = 0; subi < p.subtitles.length; subi++) {
    (function (sb) {
      addOpt('sub', sb.id, sb.label, function () { applySubtitleChoice(sb.id); showToast('Subtitles: ' + sb.label, 1200); });
    })(p.subtitles[subi]);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Subtitle Size & Style'));
  addOpt('sub-size', 'normal', 'Size: Normal', function () { updateSubPrefs({ size: 'normal' }); showToast('Subtitle Size: Normal', 1000); });
  addOpt('sub-size', 'large', 'Size: Large', function () { updateSubPrefs({ size: 'large' }); showToast('Subtitle Size: Large', 1000); });
  addOpt('sub-bg', 'box', 'Style: Cinema Box', function () { updateSubPrefs({ bg: 'box' }); showToast('Subtitle Style: Cinema Box', 1000); });
  addOpt('sub-bg', 'shadow', 'Style: Drop Shadow', function () { updateSubPrefs({ bg: 'shadow' }); showToast('Subtitle Style: Drop Shadow', 1000); });

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Subtitle Sync Offset'));
  for (var oi = 0; oi < SUB_OFFSETS.length; oi++) {
    (function (offVal) {
      var lbl = (offVal > 0 ? '+' : '') + offVal.toFixed(1) + 's';
      addOpt('sub-offset', offVal, 'Sync: ' + lbl, function () { updateSubPrefs({ offset: offVal }); showToast('Subtitle Sync: ' + lbl, 1000); });
    })(SUB_OFFSETS[oi]);
  }

  dr.appendChild(el('div', 'fs-tv-drawer-sec', 'Audio Track'));
  var aList = (p.audioTracks && p.audioTracks.length) ? p.audioTracks : [{ name: 'Default Audio' }];
  for (var ai = 0; ai < aList.length; ai++) {
    (function (au, idx) {
      var lbl = au.name || au.label || au.lang || ('Track ' + (idx + 1));
      addOpt('audio', idx, lbl, function () { applyAudioChoice(idx); showToast('Audio: ' + lbl, 1200); });
    })(aList[ai], ai);
  }

  p.drawerNodes = nodes;
  syncSettingsDrawerActiveClasses();
  if (preserveIndex && nodes.length) {
    p.drawerIndex = Math.max(0, Math.min(p.drawerIndex, nodes.length - 1));
    setFocusNode(nodes[p.drawerIndex], false);
  }
}

function togglePlayPause() {
  var p = app.player;
  var v = p.video;
  if (!v) return;
  var now = Date.now();
  if (now - (p.lastPlayToggleAt || 0) < 320) return;
  p.lastPlayToggleAt = now;
  var wantPlay = !!v.paused;
  showOsd(false);
  if (wantPlay) {
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () {});
    showToast('Play', 900);
  } else {
    v.pause();
    showToast('Paused', 900);
  }
}

/* Debounced accumulative seek: rapid presses preview (+10/+20/+30s) and commit 1 single seek after 350ms! */
function seekBy(stepSec) {
  var p = app.player;
  var v = p.video;
  if (!v) return;
  var dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 999999;
  if (p.seekBaseTime === null) {
    p.seekBaseTime = isFinite(v.currentTime) ? v.currentTime : 0;
    p.seekDelta = 0;
  }
  p.seekDelta += stepSec;
  var target = Math.max(0, Math.min(dur, p.seekBaseTime + p.seekDelta));
  showOsd(false);
  updateSeekBar(true, target);
  showToast((p.seekDelta > 0 ? '+' : '') + p.seekDelta + 's  ' + formatTime(target), 1200);

  if (p.seekCommitTimer) clearTimeout(p.seekCommitTimer);
  p.seekCommitTimer = setTimeout(function () {
    p.seekCommitTimer = null;
    if (!p.active || !p.video) { p.seekBaseTime = null; p.seekDelta = 0; return; }
    var finalDur = (isFinite(p.video.duration) && p.video.duration > 0) ? p.video.duration : 999999;
    var finalTarget = Math.max(0, Math.min(finalDur, (p.seekBaseTime || 0) + p.seekDelta));
    p.seekBaseTime = null;
    p.seekDelta = 0;
    try { p.video.currentTime = finalTarget; } catch (e) {}
    app.metrics.seekCommitCount += 1;
    updateSeekBar(true, finalTarget);
  }, 350);
}

/* ============================================================================
 * MODULE F: O(1) DETERMINISTIC 2D NAVIGATION + FALLBACK SPATIAL NAV (NATIVE/TS)
 * ========================================================================== */
function getNativeCandidates() {
  var scope = document.getElementById('fs-app') || document.body;
  var nodes = scope.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]), [role="button"], summary, [tabindex="0"]');
  var out = [];
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    if (n.id === FOCUS_ANCHOR_ID) continue;
    var r = n.getBoundingClientRect();
    if (r.width >= 2 && r.height >= 2) out.push(n);
  }
  var cinBtn = getEl('fs-tv-cinema-toggle');
  if (cinBtn && cinBtn.offsetParent !== null) out.push(cinBtn);
  return out;
}

/* Geometric fallback ONLY for Native Site View / irregular dialogs */
function findGeometricNext(cur, dir, list) {
  if (!list.length) return null;
  if (!cur) return list[0];
  var fr = cur.getBoundingClientRect();
  var fcx = fr.left + fr.width / 2;
  var fcy = fr.top + fr.height / 2;
  var best = null;
  var bestScore = Infinity;
  var isHoriz = dir === 'left' || dir === 'right';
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
    var score = isHoriz ? (primary + ortho * 2.2) : (primary * 1.15 + ortho * 0.9);
    if (score < bestScore) { bestScore = score; best = c; }
  }
  return best;
}

function handleStandardDirection(dir) {
  var vs = app.views[app.view];
  if (!vs) return;
  app.metrics.dpadMoves += 1;

  if (vs.inNav) {
    setActiveTrack(null);
    cancelHeroSync();
    if (dir === 'left' && app.navIndex > 0) {
      app.navIndex -= 1;
      moveNavPillToIndex(app.navIndex);
      setFocusNode(app.navNodes[app.navIndex], false);
    } else if (dir === 'right' && app.navIndex < app.navNodes.length - 1) {
      app.navIndex += 1;
      moveNavPillToIndex(app.navIndex);
      setFocusNode(app.navNodes[app.navIndex], false);
    } else if (dir === 'down' && vs.rails.length) {
      var firstRail = vs.rails[0];
      focusViewPosition(vs, 0, firstRail ? (firstRail.lastIndex || 0) : 0);
    }
    return;
  }

  if (!vs.rails.length) {
    vs.inNav = true;
    setFocusNode(app.navNodes[app.navIndex] || app.navNodes[0], false);
    return;
  }

  var curRail = vs.rails[vs.railIndex];
  if (!curRail || !curRail.nodes.length) {
    focusViewPosition(vs, 0, 0);
    return;
  }
  var curItem = curRail.lastIndex || 0;

  if (dir === 'left') {
    if (curItem > 0) focusViewPosition(vs, vs.railIndex, curItem - 1);
  } else if (dir === 'right') {
    if (curItem < curRail.nodes.length - 1) focusViewPosition(vs, vs.railIndex, curItem + 1);
  } else if (dir === 'up') {
    if (vs.railIndex > 0) {
      var upIdx = vs.railIndex - 1;
      while (upIdx > 0 && !vs.rails[upIdx].nodes.length) upIdx -= 1;
      var upRail = vs.rails[upIdx];
      if (upRail && upRail.nodes.length) {
        /* Preserve column in Grid rows; restore Shelf Memory in Shelves/Tabs! */
        var targetUpItem = (curRail.type === 'grid-row' && upRail.type === 'grid-row')
          ? Math.min(curItem, upRail.nodes.length - 1)
          : Math.min(upRail.lastIndex || 0, upRail.nodes.length - 1);
        focusViewPosition(vs, upIdx, targetUpItem);
        return;
      }
    }
    vs.inNav = true;
    setActiveTrack(null);
    cancelHeroSync();
    setFocusNode(app.navNodes[app.navIndex] || app.navNodes[0], false);
  } else if (dir === 'down') {
    if (vs.railIndex < vs.rails.length - 1) {
      var dnIdx = vs.railIndex + 1;
      while (dnIdx < vs.rails.length - 1 && !vs.rails[dnIdx].nodes.length) dnIdx += 1;
      var dnRail = vs.rails[dnIdx];
      if (dnRail && dnRail.nodes.length) {
        var targetDnItem = (curRail.type === 'grid-row' && dnRail.type === 'grid-row')
          ? Math.min(curItem, dnRail.nodes.length - 1)
          : Math.min(dnRail.lastIndex || 0, dnRail.nodes.length - 1);
        focusViewPosition(vs, dnIdx, targetDnItem);
      }
    }
  }
}

function handlePlayerDirection(dir) {
  var p = app.player;
  if (p.drawerOpen) {
    if (!p.drawerNodes.length) return;
    if (dir === 'up' && p.drawerIndex > 0) p.drawerIndex -= 1;
    else if (dir === 'down' && p.drawerIndex < p.drawerNodes.length - 1) p.drawerIndex += 1;
    else if (dir === 'left') { closeSettingsDrawer(); return; }
    var target = p.drawerNodes[p.drawerIndex];
    setFocusNode(target, false);
    /* Keep focused option visible in drawer scroll container without global layout thrash */
    var dr = getEl('fs-tv-drawer');
    if (dr && target) {
      var ot = target.offsetTop;
      if (ot < dr.scrollTop + 40) dr.scrollTop = Math.max(0, ot - 60);
      else if (ot + 50 > dr.scrollTop + dr.clientHeight - 40) dr.scrollTop = ot - dr.clientHeight + 120;
    }
    return;
  }
  if (p.errorActive) {
    if (!p.statusNodes.length) return;
    if (dir === 'left' && p.statusIndex > 0) p.statusIndex -= 1;
    else if (dir === 'right' && p.statusIndex < p.statusNodes.length - 1) p.statusIndex += 1;
    setFocusNode(p.statusNodes[p.statusIndex], false);
    return;
  }
  if (p.upNextVisible && p.upNextNodes.length) {
    if (dir === 'left' && p.upNextIndex > 0) p.upNextIndex -= 1;
    else if (dir === 'right' && p.upNextIndex < p.upNextNodes.length - 1) p.upNextIndex += 1;
    setFocusNode(p.upNextNodes[p.upNextIndex], false);
    return;
  }
  if (!p.osdVisible) {
    if (dir === 'left') { seekBy(-10); return; }
    if (dir === 'right') { seekBy(10); return; }
    showOsd(true);
    return;
  }
  showOsd(false);
  if (dir === 'left' && p.osdIndex > 0) p.osdIndex -= 1;
  else if (dir === 'right' && p.osdIndex < p.osdNodes.length - 1) p.osdIndex += 1;
  if (p.osdNodes[p.osdIndex]) setFocusNode(p.osdNodes[p.osdIndex], false);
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
  if (app.uiMode === 'live') {
    if (app.cinemaReady) { switchUiMode('cinema', true); return; }
    var nowLive = Date.now();
    if (app.backExitArmedAt && nowLive - app.backExitArmedAt < 3000) {
      app.backExitArmedAt = 0;
      try {
        if (window.tizen && window.tizen.application) {
          window.tizen.application.getCurrentApplication().exit();
          return;
        }
      } catch (eL) {}
      showToast('Exiting FlyStream TV', 1400);
    } else {
      app.backExitArmedAt = nowLive;
      showToast('Press Back again to exit', 2600);
    }
    return;
  }
  if (app.player.drawerOpen) { closeSettingsDrawer(); return; }
  if (app.player.upNextVisible) { hideUpNextCard(true); return; }
  if (app.player.active) { closePlayer(); return; }
  /* 0ms Instant View-Cached Back Navigation (ZERO innerHTML rebuilds!) */
  if (app.view === 'detail' && app.viewStack.length) {
    app.view = app.viewStack.pop();
    app.metrics.backRestores += 1;
    updateNavActive();
    showViewPane(app.view);
    focusCurrentView();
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

function showKeyHud(code, key, evType) {
  app.lastKeyCode = code;
  app.lastKeyType = evType;
  if (!app.debugHudEnabled) return;
  try {
    if (!document.body) return;
    var hud = getEl(KEY_HUD_ID);
    if (!hud) {
      hud = el('div', 'fs-tv-key-hud');
      hud.id = KEY_HUD_ID;
      document.body.appendChild(hud);
    }
    hud.textContent = 'v' + USER_SCRIPT_VERSION + ' | KEY: ' + String(code) + ' | ' + (app.uiMode === 'cinema' ? 'CINEMA' : 'LIVE');
    hud.classList.add('is-visible');
    if (app.keyDebugTimer) clearTimeout(app.keyDebugTimer);
    app.keyDebugTimer = setTimeout(function () {
      hud.classList.remove('is-visible');
    }, 2000);
  } catch (e) {}
}

function isInterceptedRemoteCode(code, key) {
  return code === 37 || code === 38 || code === 39 || code === 40 ||
    code === 13 || code === 32 || code === 10009 || code === 461 || code === 27 || code === 8 ||
    code === 403 || code === 404 || code === 405 || code === 406 ||
    code === 412 || code === 413 || code === 415 || code === 417 || code === 19 || code === 10252 ||
    key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown' ||
    key === 'Enter' || key === 'Select' || key === ' ' || key === 'XF86Back' || key === 'Escape';
}

function handleHardwareKeyEvent(e, evType) {
  try {
    if (!e || e.__fsHandled) return;
    e.__fsHandled = true;
    var code = e.keyCode || e.which || 0;
    var key = e.key || '';
    var now = Date.now();
    if (app.debugHudEnabled) showKeyHud(code, key, evType);
    else { app.lastKeyCode = code; app.lastKeyType = evType; }

    if (evType === 'keydown') {
      if (e.repeat && (code === 13 || code === 32 || code === 10009 || code === 461 || code === 27 || code === 10252 || code === 415 || code === 19 || code === 413 || (code >= 403 && code <= 406))) {
        stopEvt(e);
        return;
      }
      app.activeDownKeys[code] = now;
      processRemoteKey(e, code, key);
      return;
    }
    if (evType === 'keyup') {
      var downAt = app.activeDownKeys[code] || 0;
      delete app.activeDownKeys[code];
      /* 600ms keydown->keyup suppression: block native button click-on-keyup AND ReelPlayer keyup! */
      if (downAt && (now - downAt) < 600) {
        if (!app.isInputFocused && isInterceptedRemoteCode(code, key)) {
          stopEvt(e);
        }
        return;
      }
      processRemoteKey(e, code, key);
    }
  } catch (errKey) {
    /* Unbreakable key handler guard: never let a UI error kill remote navigation! */
  }
}

function processRemoteKey(e, code, key) {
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

  if (code === 404 || key === 'ColorF1Green') {
    stopEvt(e);
    switchUiMode(app.uiMode === 'cinema' ? 'live' : 'cinema', true);
    return;
  }

  if (code === 405 || key === 'ColorF2Yellow') {
    stopEvt(e);
    app.debugHudEnabled = !app.debugHudEnabled;
    var oldHud = getEl(KEY_HUD_ID);
    if (!app.debugHudEnabled && oldHud) oldHud.classList.remove('is-visible');
    showToast(app.debugHudEnabled ? 'Debug HUD On' : 'Debug HUD Off', 1400);
    return;
  }

  if ((code === 403 || key === 'ColorF0Red') && !app.player.active && app.uiMode === 'cinema') {
    stopEvt(e);
    navigateTo('search', false);
    return;
  }
  if (code === 10252 || key === 'MediaPlayPause') { stopEvt(e); togglePlayPause(); return; }
  if (code === 415 || key === 'MediaPlay') { stopEvt(e); if (app.player.video) { var p = app.player.video.play(); if (p && p.catch) p.catch(function(){}); showToast('Play', 900); } return; }
  if (code === 19 || key === 'MediaPause') { stopEvt(e); if (app.player.video) { app.player.video.pause(); showToast('Paused', 900); } return; }
  if (code === 417 || key === 'MediaFastForward') { stopEvt(e); seekBy(10); return; }
  if (code === 412 || key === 'MediaRewind') { stopEvt(e); seekBy(-10); return; }
  if (code === 413 || key === 'MediaStop') { stopEvt(e); if (app.player.active) closePlayer(); return; }

  var typing = app.isInputFocused;
  if (code === 32 || key === ' ') {
    if (!typing && app.player.active) {
      stopEvt(e);
      togglePlayPause();
    }
    return;
  }
  if (code === 10009 || code === 461 || key === 'XF86Back' || key === 'Escape' || code === 27 || ((code === 8 || key === 'Backspace') && !typing)) {
    stopEvt(e);
    handleBack();
    return;
  }

  if (typing) {
    var sv = app.views.search;
    if (code === 40 || key === 'ArrowDown') {
      e.preventDefault(); e.stopPropagation();
      document.activeElement.blur();
      if (sv && sv.rails.length > 1) focusViewPosition(sv, 1, 0);
      else if (sv && sv.rails[0] && sv.rails[0].nodes[1]) focusViewPosition(sv, 0, 1);
    } else if (code === 38 || key === 'ArrowUp') {
      e.preventDefault(); e.stopPropagation();
      document.activeElement.blur();
      if (sv) sv.inNav = true;
      setFocusNode(app.navNodes[app.navIndex] || app.navNodes[0], false);
    } else if (code === 13 || key === 'Enter' || key === 'Select') {
      e.preventDefault(); e.stopPropagation();
      if (app.searchTimer) { clearTimeout(app.searchTimer); app.searchTimer = null; }
      var qVal = String(document.activeElement.value || '');
      app.searchQuery = qVal;
      runSearch(qVal);
      document.activeElement.blur();
      if (sv && sv.rails.length > 1) focusViewPosition(sv, 1, 0);
      else if (sv && sv.rails[0] && sv.rails[0].nodes[1]) focusViewPosition(sv, 0, 1);
    }
    return;
  }

  var dir = null;
  if (code === 37 || key === 'ArrowLeft') dir = 'left';
  else if (code === 38 || key === 'ArrowUp') dir = 'up';
  else if (code === 39 || key === 'ArrowRight') dir = 'right';
  else if (code === 40 || key === 'ArrowDown') dir = 'down';
  var isEnter = (code === 13 || key === 'Enter' || key === 'Select');
  if (!dir && !isEnter) return;

  stopEvt(e);

  /* Key-repeat throttle: 75ms on UI navigation; allow rapid multi-tap seeking when OSD is hidden! */
  var isQuickSeek = app.player.active && !app.player.drawerOpen && !app.player.errorActive && !app.player.upNextVisible && !app.player.osdVisible && (dir === 'left' || dir === 'right');
  if (dir && !isQuickSeek) {
    var nowDir = Date.now();
    if (e.repeat || nowDir - app.lastDirKeyAt < 75) return;
    app.lastDirKeyAt = nowDir;
  } else if (dir && isQuickSeek && e.repeat) {
    var nowSeek = Date.now();
    if (nowSeek - app.lastDirKeyAt < 110) return;
    app.lastDirKeyAt = nowSeek;
  }

  if (isEnter) {
    if (app.player.active && !app.player.drawerOpen && !app.player.errorActive && !app.player.upNextVisible && !app.player.osdVisible) {
      togglePlayPause();
      return;
    }
    if (!app.focused || !app.focused.isConnected) { focusCurrentView(); return; }
    if (app.focused.tagName === 'INPUT') {
      if (app.uiMode === 'cinema') activateSearchVoice(app.focused);
      else safeNativeFocus(app.focused);
      return;
    }
    app.focused.click();
    return;
  }

  if (app.turnstileActive) {
    var tb = document.querySelector('#fs-tv-turnstile-banner [data-nav="1"]');
    if (tb) setFocusNode(tb, false);
    return;
  }

  if (app.uiMode === 'live' || app.nativeMode) {
    var natList = getNativeCandidates();
    if (!natList.length) return;
    var nxtNat = findGeometricNext(app.focused, dir, natList);
    if (nxtNat) setFocusNode(nxtNat, false);
    else if (!app.focused) setFocusNode(natList[0], false);
    return;
  }

  if (app.player.active) {
    handlePlayerDirection(dir);
    return;
  }

  handleStandardDirection(dir);
}

/* ============================================================================
 * BOOT (FRAME-0 REMOTE LISTENER) & DIAGNOSTIC API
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
  if (!app.focused || !app.focused.isConnected) focusCurrentView();
  if (elapsed >= 60000) {
    rawFetchJson('/api/status', 5000).then(function (res) {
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

function bindRemoteListeners() {
  /* Single-target window capture listener: keydown + keyup ONLY (no duplicate targets, no keypress!) */
  window.addEventListener('keydown', function (ev) {
    handleHardwareKeyEvent(ev, 'keydown');
  }, true);
  window.addEventListener('keyup', function (ev) {
    handleHardwareKeyEvent(ev, 'keyup');
  }, true);
}

function boot() {
  if (app.booted) return;
  app.booted = true;
  loadSubPrefs();
  checkServiceWorkerState();

  /* Frame-0 remote control registration & single window capture BEFORE any network call */
  registerTizenKeys();
  bindRemoteListeners();
  document.addEventListener('visibilitychange', handleVisibilityChange);

  installPopupShield();
  injectStyles();
  buildShell();
  updateNavActive();
  showViewPane('home');

  /* 100% Cinema UI Lock: render stale cache or skeleton immediately on Frame 0 */
  startFocusAnchorHeartbeat();
  startBootstrapPoller();
  app.sweepTimer = setInterval(sweepClickjackOverlays, 6000);
  loadHomeData(false);
}

function waitForReady() {
  if (app.booted) return;
  if (isBotChallenge()) {
    setTimeout(waitForReady, 200);
    return;
  }
  boot();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', waitForReady, { once: true });
}

window.__FLYSTREAM_TV__ = {
  version: '6.0.0',
  isChallenge: isBotChallenge,
  getState: function () {
    var vs = app.views[app.view];
    var curRail = (vs && !vs.inNav && vs.rails[vs.railIndex]) ? vs.rails[vs.railIndex] : null;
    return {
      version: USER_SCRIPT_VERSION,
      booted: app.booted,
      uiMode: app.uiMode,
      cinemaReady: app.cinemaReady,
      bootSource: app.bootSource,
      bootInteractiveMs: app.bootInteractiveMs,
      nativeMode: app.nativeMode,
      nativeTargetPath: app.nativeTargetPath,
      autoNativeTriggered: app.autoNativeTriggered,
      interceptedCount: app.interceptedCount,
      hasFocusAnchor: !!getEl(FOCUS_ANCHOR_ID),
      swState: app.swState,
      mutationObservers: 0,
      lastKeyCode: app.lastKeyCode,
      lastKeyType: app.lastKeyType,
      activeElementTag: document.activeElement ? document.activeElement.tagName : null,
      turnstileActive: app.turnstileActive,
      turnstileState: app.turnstileState,
      stage: app.stage,
      lastUrl: app.lastUrl,
      hlsLoaded: typeof window.Hls === 'function',
      view: app.view,
      railIndex: vs ? (vs.inNav ? -1 : vs.railIndex) : -1,
      itemIndex: curRail ? curRail.lastIndex : app.navIndex,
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
  getMetrics: function () {
    return {
      homeFullRenders: app.metrics.homeFullRenders,
      homeShelfAppends: app.metrics.homeShelfAppends,
      backRestores: app.metrics.backRestores,
      dpadMoves: app.metrics.dpadMoves,
      seekCommitCount: app.metrics.seekCommitCount,
      bootSource: app.bootSource,
      bootInteractiveMs: app.bootInteractiveMs,
      uiMode: app.uiMode,
      cinemaReady: app.cinemaReady,
      liveHeartbeatTicks: app.liveHeartbeatTicks
    };
  },
  getPlayerState: function () {
    return {
      active: app.player.active,
      adoptedMode: app.player.adoptedMode,
      drawerOpen: app.player.drawerOpen,
      osdVisible: app.player.osdVisible,
      errorActive: app.player.errorActive,
      errorMessage: app.player.errorMessage,
      failedCount: Object.keys(app.player.failedStreams).length,
      qualityChoice: app.player.qualityChoice,
      activeQualityLabel: app.player.activeQualityLabel,
      activeBitrateMbps: app.player.activeBitrateMbps,
      activeDeliveryType: app.player.activeDeliveryType,
      playbackRate: app.player.playbackRate,
      streamIndex: app.player.streamIndex,
      activeSubId: app.player.activeSubId,
      subPrefs: {
        size: app.player.subPrefs.size,
        bg: app.player.subPrefs.bg,
        offset: app.player.subPrefs.offset
      },
      activeAudioIndex: app.player.activeAudioIndex,
      activeCueText: app.player.activeCueText,
      vttCueCount: app.player.vttCues.length,
      upNextVisible: app.player.upNextVisible,
      upNextCountdown: app.player.upNextCountdown,
      seekDelta: app.player.seekDelta,
      seekCommitCount: app.metrics.seekCommitCount,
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
  applyPlaybackRate: applyPlaybackRate,
  updateSubPrefs: updateSubPrefs,
  retryCatalog: function () { loadHomeData(true); },
  toggleNativeSiteView: toggleNativeSiteView
};

waitForReady();
