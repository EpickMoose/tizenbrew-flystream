import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcPath = path.join(__dirname, 'src', 'userScript.js');
const distDir = path.join(__dirname, 'dist');
const distPath = path.join(distDir, 'userScript.js');

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
const src = fs.readFileSync(srcPath, 'utf8');

const banner = [
  `/* ${pkg.appName} (${pkg.name}) v${pkg.version}`,
  ` * Target: ${pkg.websiteURL} | TizenBrew packageType: ${pkg.packageType}`,
  ` * Compatibility: ES2019 / Samsung Tizen 6.5 (Chromium 85+)`,
  ` * Built: ${new Date().toISOString()}`,
  ` */`
].join('\n');

const output = `${banner}\n(function () {\n'use strict';\n${src.trim()}\n})();\n`;

fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(distPath, output, 'utf8');

console.log(`Built ${distPath} (${Buffer.byteLength(output, 'utf8')} bytes)`);
