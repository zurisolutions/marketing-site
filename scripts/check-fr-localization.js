#!/usr/bin/env node
/*
  Scans the static French pages (public/fr/*.html) for leftover English.
  No dependencies: tags are stripped with regular expressions.
  Anything inside an element marked lang="en" is skipped (deliberate English,
  such as the EN switch or the tab names of the English process map).
  Fails (non-zero exit) if English is found.
*/
'use strict';

const fs = require('fs');
const path = require('path');

const FR_DIR = path.join(__dirname, '..', 'public', 'fr');

// Function words that show up in English sentences but not in this site's French copy.
const ENGLISH_MARKERS = /\b(the|and|with|your|you're|you|our|from|will|was|were|have|been|they|their|does|did|this|that|these|those)\b/i;

const ALLOWLIST = new Set(['Zuri Solutions', 'LinkedIn', 'Chrome', 'EN', 'FR', 'contact@zurisolutions.dev']);

function visibleText(html) {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  // drop elements explicitly marked as English (innermost first, repeated)
  const en = /<([a-z0-9]+)\b[^>]*\blang="en"[^>]*>(?:(?!<\1\b)[\s\S])*?<\/\1>/i;
  while (en.test(s)) s = s.replace(en, ' ');
  return s
    .replace(/<[^>]+>/g, '\n')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ')
    .split('\n').map(t => t.trim().replace(/\s+/g, ' ')).filter(Boolean);
}

let failed = 0;
for (const file of fs.readdirSync(FR_DIR).filter(f => f.endsWith('.html')).sort()) {
  const html = fs.readFileSync(path.join(FR_DIR, file), 'utf8');
  const body = html.slice(html.indexOf('<body'));
  const flagged = visibleText(body).filter(t => !ALLOWLIST.has(t) && ENGLISH_MARKERS.test(t));
  if (flagged.length) {
    failed += flagged.length;
    console.log('fr/' + file);
    flagged.forEach(t => console.log('  - ' + t));
  }
}

if (failed) {
  console.error('\n' + failed + ' text node(s) look English in the French pages.');
  process.exit(1);
}
console.log('French pages: no leftover English found.');
