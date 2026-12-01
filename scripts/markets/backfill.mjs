// Builds the stored history (daily, weekly and monthly candles) of the pairs in BACKFILLED from Yahoo's full daily history and writes
// it into data/markets.json. The other instruments keep the original export untouched. Candles stop at STORED_END, the cut-off of the
// stored history of every FX pair: from the next day on, the daily refresh (update.mjs) extends them through the live layer.
// Run: node scripts/markets/backfill.mjs [PAIR …]   (Node 20+, no key; repeatable: it only rewrites the pairs it builds)
//
// Yahoo's FX candles need care (see yahoo.mjs for the dating and the close). They also carry bad ticks: EURUSD=X has a low of 0.76 on
// 2012-01-27, NZDCAD=X a low of 0.26 on 2004-10-01, CHFJPY=X an open of 107 on 2021-01-01. Every pair here is a ratio of two pairs that ARE
// in the stored history (USDJPY = EURJPY / EURUSD), which gives hard limits for each day: a ratio cannot trade below low(A) / high(B) nor
// above high(A) / low(B). From 2008 the stored legs are daily; before that the weekly stored candles give the same limits for the week.
import { readFile, writeFile } from 'node:fs/promises';
import { YAHOO, BACKFILLED, STORED_END, decodeSeries, encodeSeries, toWeekly, toMonthly, weekKey } from './core.mjs';
import { yahoo, fixFx, sleep } from './yahoo.mjs';

const FILE = new URL('../../data/markets.json', import.meta.url);
const decimals = p => (p.endsWith('JPY') ? 3 : 5);
const TRI = {
  USDJPY: ['EURJPY', 'EURUSD'], USDCHF: ['EURCHF', 'EURUSD'], USDCAD: ['EURCAD', 'EURUSD'], NZDUSD: ['AUDUSD', 'AUDNZD'],
  NZDJPY: ['AUDJPY', 'AUDNZD'], NZDCHF: ['AUDCHF', 'AUDNZD'], NZDCAD: ['AUDCAD', 'AUDNZD'],
  CADJPY: ['EURJPY', 'EURCAD'], CADCHF: ['EURCHF', 'EURCAD'], CHFJPY: ['EURJPY', 'EURCHF'],
};
const WICK_TOL = 0.015;      // another day window and another feed: a wick may exceed the limit by this much before it counts as a bad tick
const OPEN_GAP = 0.025;      // an open must agree with the implied close of the previous day within this
const NEIGHBOUR_AGREE = 0.03, NEIGHBOUR_GAP = 0.05;   // where there is no stored daily leg: the neighbours' opens agree and this open is far from both
const CLOSE_GAP = 0.03;      // final guard: a rebuilt close this far from the implied one is dropped
const MAX_MEDIAN_GAP = 0.005;
const dow = n => new Date(Date.UTC(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100)).getUTCDay();

const todo = process.argv.length > 2 ? process.argv.slice(2) : BACKFILLED;
for (const p of todo) if (!BACKFILLED.includes(p)) { console.error(`${p} no está en BACKFILLED (core.mjs)`); process.exit(1); }

const raw = await readFile(FILE, 'utf8');
const mk = JSON.parse(raw);
if (JSON.stringify(mk) !== raw) { console.error('markets.json no se vuelve a escribir igual que está: se detiene para no alterar el resto del archivo.'); process.exit(1); }

const mapOf = (q, tf) => new Map(decodeSeries(mk[q][tf]).map(r => [r[0], r]));
const sameRows = (e, rows, sc) => { const d = decodeSeries(e); return d.length === rows.length && d.every((r, i) => r[0] === rows[i][0] && r.slice(1).every((v, k) => Math.abs(v - rows[i][k + 1]) <= 0.5 / sc + 1e-9)); };

// Limits of day d from the two stored legs: { lo, hi, ic } (ic = implied close, daily legs only) or null.
function limits(legs, d) {
  const [AD, BD, AW, BW] = legs, a = AD.get(d), b = BD.get(d);
  if (a && b) return { lo: a[3] / b[2], hi: a[2] / b[3], ic: a[4] / b[4] };
  const k = weekKey(d), aw = AW.get(k), bw = BW.get(k);
  return aw && bw ? { lo: aw[3] / bw[2], hi: aw[2] / bw[3], ic: null } : null;
}

function clean(p, all) {
  const legs = [mapOf(TRI[p][0], 'D'), mapOf(TRI[p][1], 'D'), mapOf(TRI[p][0], 'W'), mapOf(TRI[p][1], 'W')];
  const log = { open: [], close: [], low: [], high: [], weekend: 0, flat: all.filter(r => r[0] <= STORED_END && r[2] <= r[3]).length };
  let rows = all.filter(r => r[0] <= STORED_END && r[2] > r[3]);
  const wk = rows.length; rows = rows.filter(r => ![0, 6].includes(dow(r[0]))); log.weekend = wk - rows.length;

  // 1) Bad opens (the price at London midnight is wrong; it would also become the close of the day before).
  const bad = new Set();
  for (let i = 1; i < rows.length - 1; i++) {
    const d = rows[i][0], o = rows[i][1], prev = legs[0].get(rows[i - 1][0]) && legs[1].get(rows[i - 1][0]);
    const ic = prev ? legs[0].get(rows[i - 1][0])[4] / legs[1].get(rows[i - 1][0])[4] : null;
    const a = rows[i - 1][1], b = rows[i + 1][1];
    const byLegs = ic != null && Math.abs(o / ic - 1) > OPEN_GAP;
    const byNeighbours = ic == null && Math.abs(b / a - 1) <= NEIGHBOUR_AGREE && Math.abs(o / ((a + b) / 2) - 1) > NEIGHBOUR_GAP;
    if (byLegs || byNeighbours) { bad.add(d); log.open.push(d); }
  }
  rows = rows.filter(r => !bad.has(r[0]));

  // 2) Closes of the day = open of the next candle (yahoo.mjs).
  rows = fixFx(rows);

  // 3) Wicks beyond what the legs allow become the body's edge; closes far from the implied one drop the day.
  const out = [];
  for (const r of rows) {
    const L = limits(legs, r[0]);
    if (L) {
      if (L.ic != null && Math.abs(r[4] / L.ic - 1) > CLOSE_GAP) { log.close.push(r[0]); continue; }
      if (r[3] < L.lo * (1 - WICK_TOL)) { log.low.push(`${r[0]}(${r[3]})`); r[3] = Math.min(r[1], r[4]); }
      if (r[2] > L.hi * (1 + WICK_TOL)) { log.high.push(`${r[0]}(${r[2]})`); r[2] = Math.max(r[1], r[4]); }
    }
    out.push(r);
  }
  return { rows: out, log };
}

const problems = [];
for (const p of todo) {
  const sc = 10 ** decimals(p);
  const all = await yahoo(YAHOO[p], 0, Date.now() + 2 * 864e5, decimals(p), 4, false);
  const { rows, log } = clean(p, all);

  const [A, B] = TRI[p].map(q => mapOf(q, 'D')), dev = [];
  for (const r of rows) { const a = A.get(r[0]), b = B.get(r[0]); if (a && b) dev.push(Math.abs(r[4] / (a[4] / b[4]) - 1)); }
  dev.sort((x, y) => x - y);
  const med = dev.length ? dev[dev.length >> 1] : null, p99 = dev.length ? dev[Math.floor((dev.length - 1) * 0.99)] : null;
  const jumps = rows.filter((r, i) => i && Math.abs(r[4] / rows[i - 1][4] - 1) > 0.08).map(r => `${r[0]}`);
  if (rows.length < 4000) problems.push(`${p}: solo ${rows.length} velas`);
  if (med == null || med > MAX_MEDIAN_GAP) problems.push(`${p}: difiere ${med == null ? '—' : (med * 100).toFixed(2) + ' %'} de lo que dan los cruces guardados (límite ${MAX_MEDIAN_GAP * 100} %)`);

  const W = toWeekly(rows), M = toMonthly(rows);
  const e = { D: encodeSeries(rows, sc), W: encodeSeries(W, sc), M: encodeSeries(M, sc) };
  if (!sameRows(e.D, rows, sc) || !sameRows(e.W, W, sc) || !sameRows(e.M, M, sc)) problems.push(`${p}: la codificación no recupera las velas`);
  mk[p] = e;
  console.log(`${p}: ${rows.length} velas ${rows[0][0]} → ${rows[rows.length - 1][0]} · ${W.length} semanas · ${M.length} meses · vs cruces guardados: mediana ${(med * 100).toFixed(3)} % · p99 ${(p99 * 100).toFixed(2)} % (${dev.length} días)`);
  console.log(`   descartadas: planas ${log.flat}, fin de semana ${log.weekend}, apertura mala ${log.open.length}${log.open.length ? ' [' + log.open.slice(0, 8) + ']' : ''}, cierre lejos de los cruces ${log.close.length}${log.close.length ? ' [' + log.close.slice(0, 8) + ']' : ''}`);
  console.log(`   mechas corregidas: mínimos ${log.low.length}${log.low.length ? ' [' + log.low.slice(0, 6) + ']' : ''} · máximos ${log.high.length}${log.high.length ? ' [' + log.high.slice(0, 6) + ']' : ''} · saltos > 8 %: ${jumps.join(' ') || 'ninguno'}`);
  await sleep(400);
}

if (problems.length) { console.error('No se escribe nada:\n- ' + problems.join('\n- ')); process.exit(1); }
await writeFile(FILE, JSON.stringify(mk));
console.log(`Listo: ${todo.length} pares en data/markets.json (${JSON.stringify(mk).length.toLocaleString('es-MX')} caracteres).`);
