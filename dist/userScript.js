/* FlyStream TV (tizenbrew-flystream) v1.1.0
 * Target: https://flystream.net | TizenBrew packageType: mods
 * Compatibility: ES2019 / Samsung Tizen 6.5 (Chromium 85+)
 * Built: 2026-12-29T07:22:40.239Z
 */
(function () {
'use strict';
/* FlyStream TV v1.1.0 - Strict ES5 for Samsung Tizen 6.5 (Chromium 85)
 * Includes: ES2021-ES2024 polyfills, Anubis-safe passthrough, Diagnostic Boot Pill,
 * Voice Search (Red key + button + SolarCell Mic IME / SpeechRecognition),
 * 10-foot Spatial Navigation, Smart Player Controls, and Popup Shield.
 */

if (window.__FLYSTREAM_TV_LOADED__) {
  return;
}
window.__FLYSTREAM_TV_LOADED__ = true;

/* ============================================================================
 * 0. CHROMIUM 85 ES2021-ES2024 POLYFILLS (runs unconditionally, no DOM touch)
 * ========================================================================== */
(function installEsPolyfills() {
  /* Object.hasOwn (ES2022) */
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

  /* .at() for Array, String, and TypedArrays (ES2022) */
  function atPolyfill(n) {
    var len = this.length >>> 0;
    var k = Math.trunc ? Math.trunc(Number(n)) : (Number(n) < 0 ? Math.ceil(Number(n)) : Math.floor(Number(n)));
    if (isNaN(k)) k = 0;
    if (k < 0) k = len + k;
    if (k < 0 || k >= len) return undefined;
    return this[k];
  }

  if (typeof Array.prototype.at !== 'function') {
    Object.defineProperty(Array.prototype, 'at', { configurable: true, writable: true, value: atPolyfill });
  }
  if (typeof String.prototype.at !== 'function') {
    Object.defineProperty(String.prototype, 'at', {
      configurable: true,
      writable: true,
      value: function (n) {
        var str = String(this);
        var len = str.length;
        var k = Math.trunc ? Math.trunc(Number(n)) : (Number(n) < 0 ? Math.ceil(Number(n)) : Math.floor(Number(n)));
        if (isNaN(k)) k = 0;
        if (k < 0) k = len + k;
        if (k < 0 || k >= len) return undefined;
        return str.charAt(k);
      }
    });
  }

  var typedArrayNames = [
    'Int8Array', 'Uint8Array', 'Uint8ClampedArray',
    'Int16Array', 'Uint16Array', 'Int32Array', 'Uint32Array',
    'Float32Array', 'Float64Array'
  ];
  for (var ti = 0; ti < typedArrayNames.length; ti++) {
    var TA = window[typedArrayNames[ti]];
    if (TA && TA.prototype && typeof TA.prototype.at !== 'function') {
      try {
        Object.defineProperty(TA.prototype, 'at', { configurable: true, writable: true, value: atPolyfill });
      } catch (eTa) { /* ignore */ }
    }
  }

  /* String.prototype.replaceAll (ES2021) */
  if (typeof String.prototype.replaceAll !== 'function') {
    Object.defineProperty(String.prototype, 'replaceAll', {
      configurable: true,
      writable: true,
      value: function (search, replacement) {
        if (search instanceof RegExp) {
          if (!search.global) {
            throw new TypeError('String.prototype.replaceAll called with a non-global RegExp argument');
          }
          return String(this).replace(search, replacement);
        }
        var str = String(this);
        var needle = String(search);
        if (typeof replacement === 'function') {
          var escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return str.replace(new RegExp(escaped, 'g'), replacement);
        }
        return str.split(needle).join(String(replacement));
      }
    });
  }

  /* Array.prototype.findLast / findLastIndex / toReversed / toSorted (ES2023) */
  if (typeof Array.prototype.findLast !== 'function') {
    Object.defineProperty(Array.prototype, 'findLast', {
      configurable: true,
      writable: true,
      value: function (predicate, thisArg) {
        if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
        for (var i = (this.length >>> 0) - 1; i >= 0; i--) {
          if (predicate.call(thisArg, this[i], i, this)) return this[i];
        }
        return undefined;
      }
    });
  }
  if (typeof Array.prototype.findLastIndex !== 'function') {
    Object.defineProperty(Array.prototype, 'findLastIndex', {
      configurable: true,
      writable: true,
      value: function (predicate, thisArg) {
        if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
        for (var i = (this.length >>> 0) - 1; i >= 0; i--) {
          if (predicate.call(thisArg, this[i], i, this)) return i;
        }
        return -1;
      }
    });
  }
  if (typeof Array.prototype.toReversed !== 'function') {
    Object.defineProperty(Array.prototype, 'toReversed', {
      configurable: true,
      writable: true,
      value: function () {
        var copy = Array.prototype.slice.call(this);
        return copy.reverse();
      }
    });
  }
  if (typeof Array.prototype.toSorted !== 'function') {
    Object.defineProperty(Array.prototype, 'toSorted', {
      configurable: true,
      writable: true,
      value: function (compareFn) {
        var copy = Array.prototype.slice.call(this);
        return compareFn ? copy.sort(compareFn) : copy.sort();
      }
    });
  }

  /* AggregateError & Promise.any (ES2021) */
  if (typeof window.AggregateError !== 'function') {
    var AggregateErrorPoly = function (errors, message) {
      var err = new Error(message || 'All promises were rejected');
      err.name = 'AggregateError';
      err.errors = Array.prototype.slice.call(errors || []);
      return err;
    };
    AggregateErrorPoly.prototype = Object.create(Error.prototype);
    AggregateErrorPoly.prototype.constructor = AggregateErrorPoly;
    window.AggregateError = AggregateErrorPoly;
  }

  if (typeof Promise !== 'undefined' && typeof Promise.any !== 'function') {
    Promise.any = function (iterable) {
      var items = Array.prototype.slice.call(iterable || []);
      return new Promise(function (resolve, reject) {
        if (!items.length) {
          reject(new window.AggregateError([], 'All promises were rejected'));
          return;
        }
        var errors = new Array(items.length);
        var remaining = items.length;
        var resolved = false;
        function handleItem(idx, val) {
          Promise.resolve(val).then(function (v) {
            if (!resolved) {
              resolved = true;
              resolve(v);
            }
          }, function (err) {
            errors[idx] = err;
            remaining -= 1;
            if (remaining === 0 && !resolved) {
              reject(new window.AggregateError(errors, 'All promises were rejected'));
            }
          });
        }
        for (var i = 0; i < items.length; i++) {
          handleItem(i, items[i]);
        }
      });
    };
  }

  /* structuredClone (ES2022 Web API) */
  if (typeof window.structuredClone !== 'function') {
    window.structuredClone = function (value) {
      var seenKeys = [];
      var seenVals = [];
      function clone(val) {
        if (val === null || typeof val !== 'object') return val;
        var idx = seenKeys.indexOf(val);
        if (idx !== -1) return seenVals[idx];

        if (val instanceof Date) return new Date(val.getTime());
        if (val instanceof RegExp) return new RegExp(val.source, val.flags);
        if (typeof ArrayBuffer !== 'undefined' && val instanceof ArrayBuffer) {
          return val.slice(0);
        }
        if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(val)) {
          if (typeof DataView !== 'undefined' && val instanceof DataView) {
            return new DataView(val.buffer.slice(val.byteOffset, val.byteOffset + val.byteLength));
          }
          var Ctor = val.constructor;
          return new Ctor(val.buffer.slice(val.byteOffset, val.byteOffset + val.byteLength));
        }
        if (typeof Map !== 'undefined' && val instanceof Map) {
          var m = new Map();
          seenKeys.push(val);
          seenVals.push(m);
          val.forEach(function (v, k) {
            m.set(clone(k), clone(v));
          });
          return m;
        }
        if (typeof Set !== 'undefined' && val instanceof Set) {
          var s = new Set();
          seenKeys.push(val);
          seenVals.push(s);
          val.forEach(function (v) {
            s.add(clone(v));
          });
          return s;
        }
        if (Array.isArray(val)) {
          var arr = [];
          seenKeys.push(val);
          seenVals.push(arr);
          for (var i = 0; i < val.length; i++) {
            arr[i] = clone(val[i]);
          }
          return arr;
        }
        var obj = {};
        seenKeys.push(val);
        seenVals.push(obj);
        var keys = Object.keys(val);
        for (var j = 0; j < keys.length; j++) {
          var k = keys[j];
          obj[k] = clone(val[k]);
        }
        return obj;
      }
      return clone(value);
    };
  }

  /* crypto.randomUUID (Web Crypto API) */
  if (typeof window.crypto !== 'undefined' && typeof window.crypto.randomUUID !== 'function' && typeof window.crypto.getRandomValues === 'function') {
    try {
      window.crypto.randomUUID = function () {
        var bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        var hex = [];
        for (var i = 0; i < 16; i++) {
          var h = bytes[i].toString(16);
          hex.push(h.length === 1 ? '0' + h : h);
        }
        return (
          hex[0] + hex[1] + hex[2] + hex[3] + '-' +
          hex[4] + hex[5] + '-' +
          hex[6] + hex[7] + '-' +
          hex[8] + hex[9] + '-' +
          hex[10] + hex[11] + hex[12] + hex[13] + hex[14] + hex[15]
        );
      };
    } catch (eUuid) { /* ignore */ }
  }

  /* AbortSignal.timeout (Web API) */
  if (typeof window.AbortSignal !== 'undefined' && typeof window.AbortSignal.timeout !== 'function' && typeof window.AbortController === 'function') {
    try {
      window.AbortSignal.timeout = function (ms) {
        var controller = new window.AbortController();
        setTimeout(function () {
          try { controller.abort(); } catch (eAb) {}
        }, ms);
        return controller.signal;
      };
    } catch (eAs) { /* ignore */ }
  }
})();

/* ============================================================================
 * 1. STATE, CONSTANTS & DIAGNOSTIC BOOT PILL
 * ========================================================================== */

var FOCUS_CLASS = 'fs-tv-focus';
var STYLE_ID = 'flystream-tv-style';
var TOAST_ID = 'flystream-tv-toast';
var BOOT_PILL_ID = 'fs-tv-boot-pill';
var VOICE_BTN_ID = 'fs-tv-voice-btn';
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
  'MediaStop',
  'ColorF0Red'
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
  bootHideTimer: null,
  reconcileTimer: null,
  sweepTimer: null,
  blockedPopups: 0,
  removedOverlays: 0,
  observer: null,
  historyPatched: false,
  errors: [],
  hasError: false,
  lastPillTone: 'info',
  voiceRec: null
};

function updateBootPill(text, tone, autoHideMs) {
  try {
    var root = document.documentElement;
    if (!root) return;
    var pill = document.getElementById(BOOT_PILL_ID);
    if (!pill) {
      pill = document.createElement('div');
      pill.id = BOOT_PILL_ID;
      pill.setAttribute('aria-live', 'polite');
      pill.style.position = 'fixed';
      pill.style.top = '18px';
      pill.style.right = '24px';
      pill.style.zIndex = '2147483647';
      pill.style.padding = '8px 18px';
      pill.style.borderRadius = '999px';
      pill.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      pill.style.fontSize = '17px';
      pill.style.fontWeight = '600';
      pill.style.letterSpacing = '0.01em';
      pill.style.maxWidth = '720px';
      pill.style.whiteSpace = 'nowrap';
      pill.style.overflow = 'hidden';
      pill.style.textOverflow = 'ellipsis';
      pill.style.pointerEvents = 'none';
      pill.style.transition = 'opacity 250ms ease';
      pill.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.55)';
      root.appendChild(pill);
    }
    var useTone = tone || 'info';
    state.lastPillTone = useTone;
    if (useTone === 'error') {
      pill.style.background = 'rgba(72, 12, 16, 0.96)';
      pill.style.color = '#ffd6d6';
      pill.style.border = '2px solid #ff5f5f';
    } else if (useTone === 'warn') {
      pill.style.background = 'rgba(66, 44, 6, 0.95)';
      pill.style.color = '#fff0b8';
      pill.style.border = '2px solid #ffc145';
    } else if (useTone === 'ok') {
      pill.style.background = 'rgba(8, 28, 32, 0.94)';
      pill.style.color = '#d9fff8';
      pill.style.border = '2px solid #38f2ff';
    } else {
      pill.style.background = 'rgba(8, 14, 22, 0.94)';
      pill.style.color = '#e8fbff';
      pill.style.border = '2px solid rgba(56, 242, 255, 0.8)';
    }
    pill.textContent = text;
    pill.style.opacity = '1';
    pill.style.display = 'block';
    if (state.bootHideTimer) {
      clearTimeout(state.bootHideTimer);
      state.bootHideTimer = null;
    }
    if (autoHideMs && !state.hasError) {
      state.bootHideTimer = setTimeout(function () {
        var el = document.getElementById(BOOT_PILL_ID);
        if (el && !state.hasError) {
          el.style.opacity = '0';
        }
      }, autoHideMs);
    }
  } catch (err) { /* ignore */ }
}

function recordError(kind, msg, src, line) {
  var entry = String(kind || 'Error') + ': ' + String(msg || 'Unknown error');
  if (src) {
    var shortSrc = String(src).split('/').pop();
    entry += ' (' + shortSrc + (line ? ':' + line : '') + ')';
  }
  state.errors.push(entry);
  if (state.errors.length > 20) state.errors.shift();
  state.hasError = true;
  updateBootPill('TV JS Error: ' + entry, 'error', 0);
}

try {
  window.addEventListener('error', function (ev) {
    if (!ev) return;
    recordError('Error', ev.message || (ev.error && ev.error.message) || 'Script error', ev.filename, ev.lineno);
  }, true);
  window.addEventListener('unhandledrejection', function (ev) {
    var reason = ev && ev.reason;
    var msg = reason ? (reason.message || String(reason)) : 'Unhandled promise rejection';
    recordError('Promise', msg, '', '');
  });
} catch (errHook) { /* ignore */ }

updateBootPill('FlyStream TV v1.1.0 · Booting...', 'info', 0);

/* ============================================================================
 * 2. ANUBIS / ANTI-BOT SAFE PASSTHROUGH
 * ========================================================================== */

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

/* ============================================================================
 * 3. UTILITIES & TOAST
 * ========================================================================== */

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
  } catch (err) { /* ignore */ }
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
  } catch (err) { /* ignore */ }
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

/* ============================================================================
 * 4. TIZEN HARDWARE KEY REGISTRATION
 * ========================================================================== */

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
  } catch (err) { /* non-Tizen browser */ }
}

/* ============================================================================
 * 5. TV CSS & VOICE SEARCH BUTTON
 * ========================================================================== */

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
    'button.round.' + FOCUS_CLASS + ', .rp__btn.' + FOCUS_CLASS + ', .hdr-btn.' + FOCUS_CLASS + ', #' + VOICE_BTN_ID + '.' + FOCUS_CLASS + ' {',
    '  border-radius: 999px !important;',
    '  transform: scale(1.07) !important;',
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
    '#' + VOICE_BTN_ID + ' {',
    '  position: fixed;',
    '  top: 18px;',
    '  left: 24px;',
    '  z-index: 2147483630;',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 8px;',
    '  padding: 10px 20px;',
    '  border-radius: 999px;',
    '  background: rgba(12, 22, 34, 0.92);',
    '  color: #eefaff;',
    '  border: 2px solid rgba(56, 242, 255, 0.55);',
    '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
    '  font-size: 18px;',
    '  font-weight: 600;',
    '  cursor: pointer;',
    '  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);',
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

function ensureVoiceButton() {
  try {
    var existing = document.getElementById(VOICE_BTN_ID);
    var inPlayer = !!getPlayerRoot();
    if (existing) {
      existing.style.display = inPlayer ? 'none' : 'inline-flex';
      return existing;
    }
    var btn = document.createElement('button');
    btn.id = VOICE_BTN_ID;
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Voice Search');
    btn.textContent = '\uD83C\uDFA4 Voice Search';
    btn.style.display = inPlayer ? 'none' : 'inline-flex';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      triggerVoiceSearch();
    });
    document.body.appendChild(btn);
    return btn;
  } catch (err) {
    return null;
  }
}

function findSearchInput() {
  var selectors = ['input[type="search"]', 'input[placeholder*="Search" i]', 'input[aria-label*="Search" i]', 'main input[type="text"]', '#search-input'];
  for (var i = 0; i < selectors.length; i++) {
    var el = document.querySelector(selectors[i]);
    if (el && isVisible(el)) return el;
  }
  return null;
}

function startSpeechDictation(inputEl) {
  var SpeechCtor = window.webkitSpeechRecognition || window.SpeechRecognition;
  if (!SpeechCtor || !inputEl) return false;
  try {
    if (state.voiceRec && typeof state.voiceRec.abort === 'function') {
      state.voiceRec.abort();
    }
    var rec = new SpeechCtor();
    state.voiceRec = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = function () {
      showToast('Listening... Speak title', 3500);
    };
    rec.onresult = function (event) {
      var transcript = '';
      if (event && event.results && event.results[0] && event.results[0][0]) {
        transcript = String(event.results[0][0].transcript || '').trim();
      }
      if (transcript) {
        inputEl.value = transcript;
        try {
          inputEl.dispatchEvent(new Event('input', { bubbles: true }));
          inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (eEv) { /* ignore */ }
        showToast('Search: ' + transcript, 2000);
      }
    };
    rec.onerror = function () {
      showToast('Use SolarCell Mic on keyboard', 2200);
    };
    rec.onend = function () {
      state.voiceRec = null;
    };
    rec.start();
    return true;
  } catch (err) {
    return false;
  }
}

function activateSearchInputForVoice(inputEl) {
  if (!inputEl) return false;
  try {
    inputEl.setAttribute('type', 'search');
    inputEl.setAttribute('inputmode', 'search');
  } catch (err) { /* ignore */ }
  state.imeActive = true;
  setFocus(inputEl, { nativeFocus: true });
  safeClick(inputEl);
  if (!startSpeechDictation(inputEl)) {
    showToast('Press Mic on SolarCell remote to dictate', 2600);
  }
  return true;
}

function triggerVoiceSearch() {
  var existingInput = findSearchInput();
  if (existingInput) {
    return activateSearchInputForVoice(existingInput);
  }
  var searchLink = document.querySelector('a.round[aria-label="Search"][href="/search"], a[href="/search"]');
  if (searchLink) {
    safeClick(searchLink);
  } else if (window.location.pathname !== '/search') {
    try {
      window.history.pushState({}, '', '/search');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (eNav) {
      window.location.href = '/search';
    }
  }
  var tries = 0;
  function waitInput() {
    var inp = findSearchInput();
    if (inp) {
      activateSearchInputForVoice(inp);
      return;
    }
    tries += 1;
    if (tries < 20) {
      setTimeout(waitInput, 120);
    } else {
      showToast('Open Search to dictate', 1800);
    }
  }
  setTimeout(waitInput, 120);
  return true;
}

/* ============================================================================
 * 6. POPUP & CLICK-HIJACK SHIELD
 * ========================================================================== */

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
  } catch (err) { /* ignore */ }
}

function isProtectedContainer(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.id === 'fs-app' || el.id === TOAST_ID || el.id === BOOT_PILL_ID || el.id === VOICE_BTN_ID) return true;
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
  } catch (err) { /* ignore */ }
}

/* ============================================================================
 * 7. SCOPE & FOCUSABLE DISCOVERY
 * ========================================================================== */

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
  if (el.tagName && el.tagName.toUpperCase() === 'INPUT' && el.getAttribute('type') === 'checkbox' && el.closest && el.closest('label.toggle')) {
    return true;
  }
  var parent = el.parentElement;
  while (parent && parent !== document.body) {
    if (parent.matches && parent.matches('a.poster, a.still, label.toggle, button, a[href]')) {
      return true;
    }
    parent = parent.parentElement;
  }
  return false;
}

function getFocusables(scopeEl, includeVoice) {
  if (!scopeEl) return [];
  var nodes = scopeEl.querySelectorAll(INTERACTIVE_SELECTOR);
  var list = [];
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    if (!shouldSkipElement(el)) {
      list.push(el);
    }
  }
  if (includeVoice) {
    var vb = document.getElementById(VOICE_BTN_ID);
    if (vb && isVisible(vb) && list.indexOf(vb) === -1) {
      list.push(vb);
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

/* ============================================================================
 * 8. FOCUS MANAGEMENT & AUTO-SCROLL
 * ========================================================================== */

function clearFocusVisual() {
  var prev = document.querySelectorAll('.' + FOCUS_CLASS);
  for (var i = 0; i < prev.length; i++) {
    prev[i].classList.remove(FOCUS_CLASS);
  }
}

function scrollElementIntoTvView(el) {
  if (!el || el.id === VOICE_BTN_ID) return;
  try {
    el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  } catch (err) {
    try { el.scrollIntoView(false); } catch (e2) { /* ignore */ }
  }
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
  } catch (err) { /* ignore */ }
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
    var df = getFocusables(el, false);
    return df.length ? df[0] : null;
  }

  if (scope.kind === 'player') {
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
  var all = getFocusables(el, scope.kind === 'page');
  return all.length ? all[0] : null;
}

/* ============================================================================
 * 9. GEOMETRIC SPATIAL NAVIGATION SCORING
 * ========================================================================== */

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

/* ============================================================================
 * 10. VIDEO PLAYER CONTROL HELPERS
 * ========================================================================== */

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
  } catch (err) { /* ignore */ }
  showToast(inputEl.value, 900);
}

/* ============================================================================
 * 11. BACK / RETURN KEY PRIORITY CHAIN
 * ========================================================================== */

function handleBackKey() {
  var active = document.activeElement;
  if (active && isEditable(active)) {
    try { active.blur(); } catch (e) {}
    state.imeActive = false;
    setFocus(active);
    return true;
  }

  var subBack = document.querySelector('.fs-player-menu div.pm[role="dialog"] button.hdr-btn[aria-label="Back"], div.pm[role="dialog"] button.hdr-btn[aria-label="Back"]');
  if (subBack && isVisible(subBack)) {
    safeClick(subBack);
    scheduleReconcile(120);
    return true;
  }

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

/* ============================================================================
 * 12. KEYBOARD & SAMSUNG REMOTE HANDLER
 * ========================================================================== */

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

  /* Red button (ColorF0Red = 403) opens Voice Search anywhere outside player */
  if (code === 403 || key === 'ColorF0Red') {
    e.preventDefault();
    e.stopPropagation();
    triggerVoiceSearch();
    return;
  }

  /* Hardware Media keys */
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

  var activeEl = document.activeElement;
  var editing = activeEl && isEditable(activeEl);
  if (code === 10009 || key === 'XF86Back' || key === 'GoBack' || key === 'Escape' || code === 27 || ((code === 8 || key === 'Backspace') && !editing)) {
    e.preventDefault();
    e.stopPropagation();
    handleBackKey();
    return;
  }

  /* Active editable input: let typing through, escape down cleanly to leftmost result */
  if (editing) {
    if (key === 'ArrowDown' || code === 40) {
      e.preventDefault();
      e.stopPropagation();
      try { activeEl.blur(); } catch (err4) {}
      state.imeActive = false;
      var escScope = getActiveScope();
      var escList = getFocusables(escScope.el, escScope.kind === 'page');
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

  /* Video player mode (no dialog open) */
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

  var candidates = getFocusables(scope.el, scope.kind === 'page');
  if (!candidates.length) return;

  if (!state.focused || !isVisible(state.focused) || (state.focused.id !== VOICE_BTN_ID && !scope.el.contains(state.focused))) {
    var initEl = pickDefaultElement(scope) || candidates[0];
    setFocus(initEl);
    return;
  }

  var nextEl = findNext(state.focused, dir, candidates);
  if (nextEl) {
    setFocus(nextEl);
  }
}

/* ============================================================================
 * 13. SPA MUTATION OBSERVER & HISTORY RECONCILIATION
 * ========================================================================== */

function reconcile() {
  if (!state.booted) return;
  sweepClickHijackOverlays();
  ensureVoiceButton();

  var scope = getActiveScope();
  var currentPath = window.location.pathname || '/';
  var scopeChanged = scope.kind !== state.lastScopeKind;
  var pathChanged = currentPath !== state.lastPath;
  var focusInvalid = state.focused && (!isVisible(state.focused) || (state.focused.id !== VOICE_BTN_ID && !scope.el.contains(state.focused)));

  if (scope.kind === 'player' && !getActiveDialog()) {
    if (scopeChanged || pathChanged || focusInvalid) {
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
  } catch (err) { /* ignore */ }
  window.addEventListener('popstate', function () {
    scheduleReconcile(140);
  });
}

/* ============================================================================
 * 14. BOOT & DEBUG HOOK
 * ========================================================================== */

function boot() {
  if (state.booted) return;
  state.booted = true;
  state.lastPath = window.location.pathname || '/';

  registerTizenKeys();
  injectCss();
  installPopupShield();
  patchHistory();
  ensureVoiceButton();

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

  if (!state.hasError) {
    updateBootPill('FlyStream TV v1.1.0 · Ready (Red = Voice Search)', 'ok', 4500);
  }
}

function waitForApp() {
  if (isBotChallenge()) {
    if (!state.hasError) {
      updateBootPill('FlyStream TV · Anubis check...', 'info', 0);
    }
    setTimeout(waitForApp, 350);
    return;
  }
  boot();
}

window.__FLYSTREAM_TV__ = {
  version: '1.1.0',
  isChallenge: isBotChallenge,
  getFocused: function () { return state.focused; },
  getErrors: function () { return state.errors.slice(); },
  triggerVoiceSearch: triggerVoiceSearch,
  getState: function () {
    return {
      version: '1.1.0',
      booted: state.booted,
      scope: state.lastScopeKind,
      path: window.location.pathname || '/',
      playerControlsFocused: state.playerControlsFocused,
      imeActive: state.imeActive,
      blockedPopups: state.blockedPopups,
      removedOverlays: state.removedOverlays,
      errorCount: state.errors.length,
      pillText: (function () {
        var p = document.getElementById(BOOT_PILL_ID);
        return p ? p.textContent : null;
      })(),
      focusedTag: state.focused ? state.focused.tagName : null,
      focusedClass: state.focused ? state.focused.className : null,
      focusedText: state.focused ? String(state.focused.getAttribute('aria-label') || state.focused.textContent || '').trim().slice(0, 60) : null
    };
  },
  reconcile: reconcile
};

waitForApp();
})();
