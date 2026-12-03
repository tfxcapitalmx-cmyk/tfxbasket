// Índice del dólar (DXY, el oficial de ICE) → data/fxindex.json. Los demás índices de divisas se calculan en la página
// con las velas de los 28 pares (assets/app.js, función fxCalc). Run: node scripts/fxindex/update.mjs (Node 20+, sin clave).
// Exit code 1 = se conserva el archivo anterior.
import { readFile, writeFile } from 'node:fs/promises';
import { dayOf, sleep } from '../markets/yahoo.mjs';

const OUT = new URL('../../data/fxindex.json', import.meta.url);
const FROM = Date.UTC(2007, 11, 1) / 1000;

async function dxy(tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    const host = i % 2 ? 'query2' : 'query1';
    const url = `https://${host}.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?period1=${FROM}&period2=${Math.floor(Date.now() / 1000) + 172800}&interval=1d`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; tfx-data-bot)' }, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json(), r = j.chart && j.chart.result && j.chart.result[0];
      if (!r) throw new Error('sin resultado');
      const cl = r.indicators.quote[0].close, t = [], c = [];
      r.timestamp.forEach((s, k) => {
        if (cl[k] == null || !Number.isFinite(cl[k])) return;
        const d = dayOf(s, r.meta.exchangeTimezoneName, r.meta.gmtoffset);
        if (t.length && t[t.length - 1] === d) { c[c.length - 1] = +cl[k].toFixed(3); return; }
        t.push(d); c.push(+cl[k].toFixed(3));
      });
      return { t, c };
    } catch (e) { last = e; if (i < tries - 1) await sleep(3000 * (i + 1)); }
  }
  throw new Error(last.message);
}

async function main() {
  let prev = null;
  try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch { /* first run */ }
  const s = await dxy(), last = s.t[s.t.length - 1], iso = `${String(last).slice(0, 4)}-${String(last).slice(4, 6)}-${String(last).slice(6, 8)}`;
  const err = [];
  if (s.t.length < 4000) err.push(`solo ${s.t.length} cierres`);
  if (s.c.some(v => !(v > 60 && v < 160))) err.push('valores fuera de 60-160');
  if ((Date.now() - Date.parse(iso)) / 864e5 > 6) err.push(`último dato ${iso}`);
  if (prev && prev.asof && iso < prev.asof) err.push(`el corte nuevo (${iso}) es anterior al publicado (${prev.asof})`);
  if (err.length) { console.error('Validación fallida; se conserva el archivo anterior:\n- ' + err.join('\n- ')); process.exit(1); }
  const next = { asof: iso, dxy: s };
  if (prev && JSON.stringify(prev) === JSON.stringify(next)) { console.log('Sin datos nuevos.'); return; }
  await writeFile(OUT, JSON.stringify(next));
  console.log(`Actualizado: DXY ${s.c[s.c.length - 1]} al ${iso} (${s.t.length} cierres)`);
}
main().catch(e => { console.error('Error:', e.message); process.exit(1); });
