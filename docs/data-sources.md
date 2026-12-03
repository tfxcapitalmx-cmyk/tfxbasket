# Fuentes de datos

Estado al 2026-10-24. "Automatizable" = API oficial con uso comercial razonable; confirmar términos antes de comercializar.

| Dato en la terminal | Fuente actual | Fuente objetivo | Licencia / riesgo | Automatizable |
|---|---|---|---|---|
| CPI, Core CPI, Core PPI, desempleo, solicitudes, NFP, UST 2Y/10Y, breakeven 5Y, WTI, M2, Fed funds, permisos, OECD CLI (puntaje) | **FRED API, automático** | — | BLS/BEA/Fed/Tesoro son dominio público; revisar notas de copyright por serie | **Hecho** (2026-10-24) |
| Curva completa, ventas minoristas, gráficos históricos | FRED (manual) | FRED API | Igual | Sí |
| NFP | Libro A.E. TFX | FRED `PAYEMS` | Dominio público (BLS) | Sí |
| PIB real | Libro A.E. TFX | FRED / BEA API | Dominio público | Sí |
| OECD CLI | FRED | OECD SDMX API | Uso con atribución | Sí |
| ISM manufactura / servicios y componentes | Libro A.E. TFX | — | Copyright ISM; requiere licencia para redistribuir | No sin licencia |
| UMich sentimiento y expectativa de inflación | FRED / Libro | — | Copyright Univ. de Michigan | No sin licencia |
| LEI Conference Board | Manual | — | Propietario, de pago | No sin licencia |
| COT Leveraged Funds, Asset Managers, no reportables | **CFTC Socrata API (TFF), automático** | — | Dominio público | **Hecho** (2026-10-24) |
| COT oro y plata: Managed Money, no reportables | **CFTC Socrata API (Disaggregated), automático** | — | Dominio público | **Hecho** (2026-12-01) |
| COT petróleo: Managed Money, no reportables | **CFTC Socrata API (Disaggregated), automático** | — | Dominio público | **Hecho** (2026-12-01) |
| COT US30, NAS100, SPX500 y VIX: Leveraged Funds, Asset Managers, no reportables | **CFTC Socrata API (TFF), automático** | — | Dominio público | **Hecho** (2026-12-01) |
| Tasas de bancos centrales | **BIS WS_CBPOL + FRED (Fed), automático** | — | Oficiales (reemplaza a CB.watch) | **Hecho** (2026-10-24) |
| Calendario y consenso | **Fechas: FRED (calendarios oficiales), ISM por regla, FOMC en `scripts/calendar/fomc.json`. Consenso: ForexFactory, automático** (2026-11-11) | Consenso de proveedor con licencia | ForexFactory: feed no oficial, uso personal; puede limitar consultas (HTTP 429) o cambiar sin aviso | Hecho para uso propio; requiere contratar antes de comercializar |
| S&P 500 mensual (Gráficos) | **FRED SP500, automático** | — | Copyright S&P DJI: uso propio sí; comercial requiere licencia | Hecho, revisar en Etapa 4 |
| Velas FX, índices, metales, VIX, WTI | Histórico: Broker / Investing.com (manual). Desde 2026-11-09 la capa viva (Volatilidad y Estacionalidad) viene de **Yahoo Finance, automático** | Proveedor con licencia comercial | Yahoo: endpoint no oficial, solo uso personal; Investing.com bloquea la descarga automática (403) | Hecho para uso propio; requiere contratar antes de comercializar |
| Sectores, mercados amplios e industrias de EE.UU. (26 ETF, intradía y diario) | **Yahoo Finance, automático** (`scripts/sectors/`, 2026-12-02) | Proveedor con licencia comercial | Yahoo: endpoint no oficial, solo uso personal | Hecho; sustituir antes de comercializar |
| Índice del dólar DXY (oficial) | **Yahoo Finance, automático** (`scripts/fxindex/`, 2026-12-03) | Proveedor con licencia comercial | Yahoo: endpoint no oficial, solo uso personal | Hecho; sustituir antes de comercializar |
| Velas de 10 pares FX (USDJPY, USDCHF, USDCAD, NZDUSD, NZDJPY, NZDCHF, NZDCAD, CADJPY, CADCHF, CHFJPY) | Historial construido el 2026-12-01 desde **Yahoo Finance** (`scripts/markets/backfill.mjs`) y contrastado con los cruces guardados; luego, capa viva diaria | Proveedor con licencia comercial | Yahoo: endpoint no oficial, solo uso personal | Hecho; sustituir antes de comercializar |
| S&P 500 | Investing.com export | Proveedor con licencia | Igual que arriba | Requiere contratar |
