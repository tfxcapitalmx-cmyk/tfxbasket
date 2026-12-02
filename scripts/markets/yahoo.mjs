// Yahoo Finance daily candles (unofficial chart endpoint), shared by the daily refresh (update.mjs) and the history builder (backfill.mjs).
// Retries, tries both hosts and never echoes more than the symbol. Candle row = [yyyymmdd, open, high, low, close].
export const sleep = ms => new Promise(r => setTimeout(r, ms));

// Each candle is dated in the exchange's own time zone, one timestamp at a time. FX candles are stamped at London midnight, which is
// 23:00 UTC of the previous day while London is on summer time: dating them with the single offset of the response (as this module used
// to) put summer candles one day early (Monday on Sunday) whenever the response was fetched in winter, and the reverse after the change.
export function dayOf(ts, tz, off) {
  if (tz) {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ts * 1000));
    const g = k => +p.find(x => x.type === k).value;
    return g('year') * 10000 + g('month') * 100 + g('day');
  }
  const d = new Date(ts * 1000 + (off || 0) * 1000);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

// Yahoo's daily FX candles (symbols ending in =X) have a "Close" that is the PREVIOUS close: it is equal to the open in most candles (median
// |close/open - 1| is 0.000 % on EURUSD=X over 2023-2026 against 0.23 % in the stored candles) and it only reflects the live price in the candle
// still being formed. Open, high and low are right, so the close of a day is rebuilt as the open of the next candle. Checked against the stored
// candles of EURUSD, GBPJPY and AUDCAD (2020-2026): median gap 0.04-0.06 % (p99 0.4-0.5 %) with the next open, against 0.25-0.30 % (p99 1.3-1.8 %)
// with the raw close. Flat candles (high = low) are market-closed days and are dropped; the last candle keeps the live price.
export function fixFx(rows) {
  const r = rows.filter(x => x[2] > x[3]);
  for (let i = 0; i < r.length - 1; i++) {
    const c = r[i + 1][1];
    r[i][4] = c; r[i][2] = Math.max(r[i][2], c); r[i][3] = Math.min(r[i][3], c);
  }
  return r;
}

// fromTs / toTs in milliseconds; dec = decimals the price is quoted with. fix = false returns FX candles as Yahoo sends them
// (the history builder cleans bad ticks first and then calls fixFx itself).
export async function yahoo(sym, fromTs, toTs, dec, tries = 4, fix = true) {
  let last;
  for (let i = 0; i < tries; i++) {
    const host = i % 2 ? 'query2' : 'query1';
    const url = `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?period1=${Math.floor(fromTs / 1000)}&period2=${Math.floor(toTs / 1000)}&interval=1d&includeAdjustedClose=false`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; tfx-data-bot)' }, signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      const r = j.chart && j.chart.result && j.chart.result[0];
      if (!r) throw new Error(`sin resultado (${j.chart && j.chart.error ? j.chart.error.description : 'respuesta vacía'})`);
      const t = r.timestamp || [], q = r.indicators.quote[0], tz = r.meta.exchangeTimezoneName, off = r.meta.gmtoffset, rows = [];
      for (let k = 0; k < t.length; k++) {
        if ([q.open[k], q.high[k], q.low[k], q.close[k]].some(x => x == null || !Number.isFinite(x))) continue;
        const [o, h, l, c] = [q.open[k], q.high[k], q.low[k], q.close[k]].map(x => +x.toFixed(dec));
        rows.push([dayOf(t[k], tz, off), o, Math.max(o, h, c), Math.min(o, l, c), c]); // Yahoo sometimes leaves the close a tick outside the high-low
      }
      return fix && String(sym).endsWith('=X') ? fixFx(rows) : rows;
    } catch (e) { last = e; if (i < tries - 1) await sleep(4000 * (i + 1)); }
  }
  throw new Error(`${sym}: ${last.message}`);
}
