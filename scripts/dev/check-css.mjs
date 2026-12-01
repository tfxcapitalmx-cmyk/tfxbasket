// Finds loose fragments in a stylesheet: declarations outside any rule and unbalanced braces.
// A loose fragment silently swallows the rule that follows it (on 2026-12-01 one had disabled the light-theme
// green/red colours since 2026-11-13). Run: node scripts/dev/check-css.mjs [assets/app.css]
import fs from 'fs';

const file = process.argv[2] || 'assets/app.css';
const src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
// Comments become spaces so that line numbers stay right.
let text = '', i = 0;
while (i < src.length) {
  if (src[i] === '/' && src[i + 1] === '*') { const j = src.indexOf('*/', i + 2), end = j < 0 ? src.length : j + 2; text += src.slice(i, end).replace(/[^\n]/g, ' '); i = end; }
  else text += src[i++];
}
let depth = 0, line = 1, stmt = '', stmtLine = 1;
const issues = [];
for (const ch of text) {
  if (ch === '\n') line++;
  if (ch === '{') { depth++; stmt = ''; continue; }
  if (ch === '}') { depth--; if (depth < 0) { issues.push(`línea ${line}: "}" de más`); depth = 0; } stmt = ''; continue; }
  if (depth === 0) {
    if (!stmt.trim() && ch.trim()) stmtLine = line;
    stmt += ch;
    if (ch === ';' && !/^\s*@/.test(stmt)) { issues.push(`línea ${stmtLine}: declaración fuera de una regla: ${stmt.trim().slice(0, 90)}`); stmt = ''; }
  }
}
if (depth !== 0) issues.push(`al final del archivo faltan ${depth} "}"`);
console.log(issues.length ? issues.join('\n') : `${file}: sin fragmentos sueltos`);
process.exit(issues.length ? 1 : 0);
