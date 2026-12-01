// Daily refresh of Volatilidad and Estacionalidad: Yahoo Finance daily candles → data/mkt-live.json, data/vol.json, data/seas.json.
// Run with `node scripts/markets/update.mjs` (Node 20+, no key). Exit code 1 = keep the previous files.
// Stored history (data/markets.json, Investing.com) is never modified: live candles only extend it after its last date.
import { readFile, writeFile } from 'node:fs/promises';
import { INSTRUMENTS, YAHOO, kindOf, decodeSeries, mergeDaily, monthlyCloses, buildSeason, buildVol, validateSeason, validateVol, checkOverlap } from './core.mjs';
import { yahoo, sleep } from './yahoo.mjs';

const U = p => new URL(`../../data/${p}`, import.meta.url);
const ymd = t => { const d = new Date(t); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const toTs = y => Date.UTC(Math.floor(y / 10000), Math.floor(y / 100) % 100 - 1, y % 100);
const MAX_AGE_DAYS = 6; // weekends and holidays included

// Price decimals as quoted (same as the stored candles). The Yahoo fetch itself lives in yahoo.mjs.
const decimals = p => (p.endsWith('JPY') ? 3 : kindOf(p) === 'fx' ? 5 : p === 'XAGUSD' ? 3 : 2);

async function main() {
  const now = Date.now(), today = new Date(now).toISOString().slice(0, 10), todayYmd = ymd(now);
  const mk = JSON.parse(await readFile(U('markets.json'), 'utf8'));
  let prevLive = { live: {} };
  try { prevLive = JSON.parse(await readFile(U('mkt-live.json'), 'utf8')); } catch { /* first run */ }
  // RESET_LIVE=1 discards the live layer and rebuilds it from the stored cut-off (used once, after the candle dating fix in yahoo.mjs).
  if (process.env.RESET_LIVE === '1') prevLive = { live: {} };

  const storedD = {}, storedM = {}, live = {}, problems = [];
  for (const p of INSTRUMENTS) {
    storedD[p] = decodeSeries(mk[p].D); storedM[p] = decodeSeries(mk[p].M);
    const have = (prevLive.live[p] || []);
    // Re-read the last two weeks every run: the latest candle can be revised and the previous run may have caught a partial one.
    const from = toTs((have.length ? have[have.length - 1][0] : storedD[p][storedD[p].length - 1][0])) - 14 * 864e5;
    let rows = await yahoo(YAHOO[p], from, now + 2 * 864e5, decimals(p));
    // A candle dated today is still forming unless the market has closed (FX stays in progress until midnight GMT and is kept: it is the live price).
    const closed = new Date(now).getUTCHours() >= 22;
    if (kindOf(p) !== 'fx' && !closed) rows = rows.filter(r => r[0] < todayYmd);
    const bad = checkOverlap(p, storedD[p], rows); if (bad) problems.push(bad);
    const lastStored = storedD[p][storedD[p].length - 1][0];
    const merged = new Map(have.filter(r => r[0] > lastStored && r[0] < ymd(from)).map(r => [r[0], r]));
    for (const r of rows) if (r[0] > lastStored) merged.set(r[0], r);
    live[p] = [...merged.values()].sort((a, b) => a[0] - b[0]);
    console.log(`${p}: histórico hasta ${lastStored} · vivo ${live[p].length} velas hasta ${live[p].length ? live[p][live[p].length - 1][0] : '—'}`);
    await sleep(350);
  }
  if (problems.length) { console.error('Yahoo no coincide con el histórico; se conservan los archivos anteriores:\n- ' + problems.join('\n- ')); process.exit(1); }

  const daily = {}, closes = {};
  for (const p of INSTRUMENTS) {
    daily[p] = mergeDaily(storedD[p], live[p]);
    const lastM = storedM[p][storedM[p].length - 1][0];
    closes[p] = monthlyCloses(storedM[p], daily[p], Math.floor(lastM / 100));
    const lastD = daily[p][daily[p].length - 1][0], age = (now - toTs(lastD)) / 864e5;
    if (age > MAX_AGE_DAYS) problems.push(`${p}: último dato ${lastD}, ${Math.floor(age)} días de atraso`);
  }
  if (problems.length) { console.error('Datos atrasados; se conservan los archivos anteriores:\n- ' + problems.join('\n- ')); process.exit(1); }

  const vol = buildVol(daily.VIX, daily.SPX500);
  const seas = buildSeason(closes);
  const oldest = Math.min(...INSTRUMENTS.map(p => daily[p][daily[p].length - 1][0])); // the stamp shows the least up-to-date instrument
  seas.asof = `${String(oldest).slice(0, 4)}-${String(oldest).slice(4, 6)}-${String(oldest).slice(6, 8)}`;
  const errs = [...validateVol(vol, today), ...validateSeason(seas, today)];
  if (errs.length) { console.error('Validación fallida; se conservan los archivos anteriores:\n- ' + errs.join('\n- ')); process.exit(1); }

  // Only content counts as a change, not the date of the check.
  const out = [['mkt-live.json', { asof: today, source: 'Yahoo Finance', live }, o => ({ ...o, asof: null })], ['vol.json', vol, o => o], ['seas.json', seas, o => o]];
  let changed = 0;
  for (const [file, next, norm] of out) {
    let prev = null; try { prev = JSON.parse(await readFile(U(file), 'utf8')); } catch { /* first run */ }
    if (prev && JSON.stringify(norm(prev)) === JSON.stringify(norm(next))) continue;
    await writeFile(U(file), JSON.stringify(next)); changed++; console.log(`Actualizado ${file}`);
  }
  console.log(changed ? `Listo: VIX ${vol.vix} · S&P ${vol.spx} · datos al ${vol.asof}` : 'Sin datos nuevos.');
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
