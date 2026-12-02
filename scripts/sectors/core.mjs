// Sectores — pure transforms (no network, no disk): ETF candles in, the object written to data/sectors.json out.
// Three aligned series per ticker, all sharing one time axis per kind so the file stays small:
//   intra  = 15-minute closes of the last 5 sessions (timestamps in seconds)
//   daily  = daily closes of the last year (yyyymmdd)
//   weekly = weekly closes of the last 10 years (yyyymmdd of the week's first session)

export const GROUPS = [['sec', 'Sectores de EE.UU.'], ['amp', 'Mercados amplios'], ['ind', 'Industrias']];
export const TICKERS = [
  ['XLK', 'Tecnología', 'sec'], ['XLC', 'Comunicaciones', 'sec'], ['XLB', 'Materiales', 'sec'], ['XLY', 'Consumo discrecional', 'sec'],
  ['XLRE', 'Bienes raíces', 'sec'], ['XLF', 'Financieras', 'sec'], ['XLU', 'Servicios públicos', 'sec'], ['XLE', 'Energía', 'sec'],
  ['XLI', 'Industriales', 'sec'], ['XLP', 'Consumo básico', 'sec'], ['XLV', 'Salud', 'sec'],
  ['SPY', 'S&P 500', 'amp'], ['QQQ', 'Nasdaq 100', 'amp'], ['DIA', 'Dow Jones', 'amp'], ['IWM', 'Russell 2000', 'amp'], ['IWB', 'Russell 1000', 'amp'],
  ['SMH', 'Semiconductores', 'ind'], ['IGV', 'Software', 'ind'], ['IBB', 'Biotecnología', 'ind'], ['KRE', 'Bancos regionales', 'ind'],
  ['XHB', 'Constructoras de vivienda', 'ind'], ['XRT', 'Comercio minorista', 'ind'], ['XOP', 'Petróleo y gas (exploración)', 'ind'],
  ['ITA', 'Aeroespacial y defensa', 'ind'], ['IYT', 'Transporte', 'ind'], ['GDX', 'Mineras de oro', 'ind'],
];

const r2 = x => Math.round(x * 100) / 100;

// series: { TICKER: { t: [x…], c: [close…] } } with different x per ticker → one shared axis, nulls where a ticker has no bar.
export function align(series) {
  const axis = [...new Set(Object.values(series).flatMap(s => s.t))].sort((a, b) => a - b);
  const at = new Map(axis.map((x, i) => [x, i]));
  const c = {};
  for (const [k, s] of Object.entries(series)) {
    const a = new Array(axis.length).fill(null);
    s.t.forEach((x, i) => { if (s.c[i] != null) a[at.get(x)] = r2(s.c[i]); });
    c[k] = a;
  }
  return { t: axis, c };
}

const iso = n => `${String(n).slice(0, 4)}-${String(n).slice(4, 6)}-${String(n).slice(6, 8)}`;

export function build({ intra, daily, weekly }, nowIso) {
  const d = align(daily);
  return {
    asof: iso(d.t[d.t.length - 1]),
    at: nowIso,
    groups: GROUPS,
    tickers: TICKERS.map(([t, n, g]) => ({ t, n, g })),
    intra: align(intra), daily: d, weekly: align(weekly),
  };
}

const lastOf = a => { for (let i = a.length - 1; i >= 0; i--) if (a[i] != null) return a[i]; return null; };
const count = a => a.filter(x => x != null).length;

// A list of problems; empty = safe to publish.
export function validate(next, prev, todayIso) {
  const err = [];
  for (const [t] of TICKERS) {
    const dc = next.daily.c[t], wc = next.weekly.c[t], ic = next.intra.c[t];
    if (!dc || count(dc) < 200) { err.push(`${t}: solo ${dc ? count(dc) : 0} cierres diarios`); continue; }
    if (!wc || count(wc) < 200) err.push(`${t}: solo ${wc ? count(wc) : 0} cierres semanales (XLC existe desde 2018)`);
    if (!ic || count(ic) < 60) err.push(`${t}: solo ${ic ? count(ic) : 0} barras intradía`);
    for (const a of [dc, wc, ic]) if (a && a.some(x => x != null && !(x > 0))) { err.push(`${t}: precio no positivo`); break; }
    const v = dc.filter(x => x != null), p = v[v.length - 1], q = v[v.length - 2];
    if (Math.abs(p / q - 1) > 0.3) err.push(`${t}: cambio diario inverosímil (${((p / q - 1) * 100).toFixed(1)} %)`);
  }
  const age = (Date.parse(todayIso) - Date.parse(next.asof)) / 864e5;
  if (age > 6) err.push(`último dato ${next.asof}, ${Math.floor(age)} días de atraso`);
  if (prev && prev.asof && next.asof < prev.asof) err.push(`el corte nuevo (${next.asof}) es anterior al publicado (${prev.asof})`);
  return err;
}

export { lastOf };
