#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = name => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const engine = flag('--engine') || process.env.LADDER_MATH || 'katex';
const css = flag('--css');
const [input, output] = args;
if (!input || !output || input === output) {
  console.error('usage: math.mjs <page.src.html> <page.html> [--engine katex|temml] [--css <href to katex.min.css>]');
  process.exit(1);
}

const home = process.env.LEARNING_LADDER_HOME || join(homedir(), '.local/share/klay-learning-ladder');
const lib = createRequire(join(home, 'node', 'package.json'))(engine);
const options = engine === 'katex'
  ? displayMode => ({ displayMode, throwOnError: true, output: 'htmlAndMathml', strict: 'ignore', trust: false })
  : displayMode => ({ displayMode, throwOnError: true, annotate: true });

let count = 0, failed = 0;
const render = (tex, displayMode) => {
  count++;
  try { return lib.renderToString(tex, options(displayMode)); }
  catch (err) { failed++; console.error(`math error in "${tex.slice(0, 60)}": ${err.message}`); return tex; }
};

const convert = text => text
  .replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => render(tex.trim(), true))
  .replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => render(tex.trim(), false));

let html = readFileSync(input, 'utf8')
  .split(/(<(script|style)\b[\s\S]*?<\/\2>)/i)
  .map((part, i) => (i % 3 === 0 ? convert(part) : i % 3 === 1 ? part : ''))
  .join('');

if (engine === 'katex' && css && !html.includes(css)) {
  const link = `<link rel="stylesheet" href="${css}">\n`;
  html = /<style\b/i.test(html) ? html.replace(/<style\b/i, m => link + m) : link + html;
}

writeFileSync(output, html);
console.log(`${count} formulas, ${failed} failed (${engine}) -> ${output}`);
process.exit(failed ? 2 : 0);
