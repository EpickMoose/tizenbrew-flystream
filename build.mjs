import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcPath = path.join(__dirname, 'src', 'userScript.js');
const hlsPath = path.join(__dirname, 'vendor', 'hls.min.js');
const distDir = path.join(__dirname, 'dist');
const distPath = path.join(distDir, 'userScript.js');

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
const src = fs.readFileSync(srcPath, 'utf8');
const hlsSrc = fs.readFileSync(hlsPath, 'utf8').trim();

const banner = [
  `/*__FLYSTREAM_OTA_START__*/`,
  `/* ${pkg.appName} (${pkg.name}) v${pkg.version}`,
  ` * Target: ${pkg.websiteURL} | TizenBrew packageType: ${pkg.packageType}`,
  ` * Compatibility: ES5 / Samsung Tizen 6.5 (Chromium 85+)`,
  ` * Bundled: lazy hls.js 1.5.18 (loaded on first video playback only)`,
  ` * Built: ${new Date().toISOString()}`,
  ` */`
].join('\n');

const output = [
  banner,
  `(function () {`,
  `'use strict';`,
  `if (window.top !== window) { return; }`,
  `var __fsHost = String((window.location && window.location.hostname) || '').toLowerCase();`,
  `if (__fsHost && !/(?:^|\\.)flystream\\.net$/i.test(__fsHost) && __fsHost !== '127.0.0.1' && __fsHost !== 'localhost') { return; }`,
  `if (window.__FLYSTREAM_TV_LOADED__) { return; }`,
  `var __FS_BUILD_META__ = { version: '${pkg.version}' };`,
  `function initVendorHls() {`,
  `if (typeof window.Hls === 'function') { return window.Hls; }`,
  `(function () {`,
  hlsSrc,
  `}).call(window);`,
  `return window.Hls;`,
  `}`,
  `window.__FS_ENSURE_HLS__ = initVendorHls;`,
  `window.initVendorHls = initVendorHls;`,
  src.trim(),
  `})();`,
  `/*__FLYSTREAM_OTA_END__*/`,
  ``
].join('\n');

fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(distPath, output, 'utf8');

console.log(`Built ${distPath} (${Buffer.byteLength(output, 'utf8')} bytes, lazy hls.js ${Buffer.byteLength(hlsSrc, 'utf8')} bytes)`);
