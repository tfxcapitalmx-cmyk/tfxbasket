// Sectores refresh: Yahoo Finance candles of the sector, broad-market and industry ETFs → data/sectors.json.
// Run with `node scripts/sectors/update.mjs` (Node 20+, no key). Exit code 1 = keep the previous file.
import { readFile, writeFile } from 'node:fs/promises';
import { TICKERS, build, validate } from './core.mjs';
import { dayOf, sleep } from '../markets/yahoo.mjs';

const OUT = new URL('../../data/sectors.json', import.meta.url);

// kind: 'intra' (15 min, 5 days), 'daily' (1 year), 'weekly' (10 years). x = seconds (intra) or yyyymmdd.
const KINDS = {
  intra: { range: '5d', interval: '15m' },
  daily: { range: '1y', interval: '1d' },
  weekly: { range: '10y', interval: '1wk' },
};

async function candles(sym, kind, tries = 4) {
  const { range, interval } = KINDS[kind];
  let last;
  for (let i = 0; i < tries; i++) {
    const host = i % 2 ? 'query2' : 'query1';
    const url = `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${interval}&includeAdjustedClose=false`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; tfx-data-bot)' }, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json(), r = j.chart && j.chart.result && j.chart.result[0];
      if (!r) throw new Error('sin resultado');
      const ts = r.timestamp || [], cl = r.indicators.quote[0].close, tz = r.meta.exchangeTimezoneName, off = r.meta.gmtoffset;
      const t = [], c = [];
      ts.forEach((s, k) => { if (cl[k] == null || !Number.isFinite(cl[k])) return; const x = kind === 'intra' ? s - (s % 900) : dayOf(s, tz, off);   // the live tick joins its 15-minute slot
        if (t.length && t[t.length - 1] === x) { c[c.length - 1] = cl[k]; return; }
        t.push(x); c.push(cl[k]); });
      return { t, c };
    } catch (e) { last = e; if (i < tries - 1) await sleep(3000 * (i + 1)); }
  }
  throw new Error(`${sym} ${kind}: ${last.message}`);
}

async function main() {
  let prev = null;
  try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch { /* first run */ }
  const raw = { intra: {}, daily: {}, weekly: {} };
  for (const [t] of TICKERS) {
    for (const k of Object.keys(KINDS)) { raw[k][t] = await candles(t, k); await sleep(250); }
    console.log(`${t}: ${raw.intra[t].t.length} barras · ${raw.daily[t].t.length} días · ${raw.weekly[t].t.length} semanas`);
  }
  const now = new Date(), next = build(raw, now.toISOString());
  const problems = validate(next, prev, now.toISOString().slice(0, 10));
  if (problems.length) { console.error('Validación fallida; se conserva el archivo anterior:\n- ' + problems.join('\n- ')); process.exit(1); }
  const norm = o => JSON.stringify({ ...o, at: null });
  if (prev && norm(prev) === norm(next)) { console.log('Sin datos nuevos.'); return; }
  await writeFile(OUT, JSON.stringify(next));
  console.log(`Actualizado: datos al ${next.asof}`);
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
