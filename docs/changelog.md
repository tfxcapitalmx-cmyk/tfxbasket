# Changelog

## 2026-12-03 — Panel Índices FX (Mercado)
- Nuevo módulo **Índices FX** con el índice de cada divisa: **DXY** (oficial del dólar), **EXY** (euro), **BXY** (libra), **JXY** (yen), **NXY** (dólar neozelandés), **CXY** (dólar canadiense), **SXY** (franco suizo) y **AXY** (dólar australiano). Tarjetas con nivel, cambio del día y mini gráfico; gráfico de rendimiento normalizado (1M a Todo, desde 2008); tabla de fuerza por periodo (1D, 1S, 1M, 3M, 6M, YTD, 1A y el periodo elegido) ordenada de la divisa más fuerte a la más débil.
- DXY viene de `data/fxindex.json` (`scripts/fxindex/`, `.github/workflows/fxindex.yml`). Los otros siete se calculan en la página con los 28 pares: media geométrica contra las otras siete divisas, con el mismo peso, base 100 el 2-ene-2008. Sus niveles no coinciden con los de otras plataformas (esas fórmulas no son públicas); la dirección y la fuerza relativa sí son comparables. Entrada en el vigilante.

## 2026-12-02 — Panel Sectores (Mercado)
- Nuevo módulo **Sectores** en Mercado: tabla de 26 ETF de EE.UU. (11 sectores, 5 mercados amplios y 10 industrias) con precio y cambio de 1 día, agrupados y plegables, con casilla de color para llevarlos a un gráfico de **rendimiento normalizado** (1D, 5D, MTD, 1M, 3M, YTD, 1Y, 3Y, 5Y, 10Y) con etiquetas al final de cada línea, chips para quitar series, orden por cambio y descarga en CSV.
- Datos: `data/sectors.json` (`scripts/sectors/`, `.github/workflows/sectors.yml`, cada 30 min en la sesión de Nueva York) y entrada en el vigilante. El panel lo recarga solo cada 5 min.

## 2026-12-01 — Guía del socio y fuentes al día con los 35 instrumentos
- `docs/guia-socio.md`: módulos de Mercado con su nueva cobertura, categorías compartidas, historia hasta el PR 20, cómo agregar un instrumento, el riesgo de las velas de divisas de Yahoo y el glosario (Managed Money / Leveraged Funds). `docs/data-sources.md`: COT de petróleo, índices y VIX, y el historial de 10 pares desde Yahoo.

## 2026-12-01 — Mercado: los 35 instrumentos en las cinco secciones, con las mismas categorías
- **Categorías compartidas** (Divisas mayores, Divisas menores, Índices y Materias primas) en DoR, Posicionamiento, Carry, Volatilidad y Estacionalidad: los selectores de instrumento van agrupados por categoría y en el mismo orden (`MKCATS`, `mkCat`, `mkOptions` en `assets/app.js`). El VIX pasa de "Materias primas" a "Índices".
- **10 pares más con precio** (USDJPY, USDCHF, USDCAD, NZDUSD, NZDJPY, NZDCHF, NZDCAD, CADJPY, CADCHF, CHFJPY), por lo que DoR, Estacionalidad y Posicionamiento ya cubren los 28 pares de Carry. Historia diaria desde 2003 (USDJPY desde 1996), semanal y mensual armadas a partir de ella: `scripts/markets/backfill.mjs`. Cada par se valida contra los dos cruces guardados de los que sale (USDJPY = EURJPY / EURUSD): mediana de diferencia 0.04-0.12 % en el cierre, y se corrigen o descartan los datos erróneos (aperturas y mechas imposibles según esos cruces; 2012-01-27, por ejemplo, traía un máximo de 1.22 en NZDUSD).
- **COT de petróleo, índices y VIX**: `WTI` (Managed Money, informe desagregado) y `US30`, `NAS100`, `SPX500` y `VIX` (Leveraged Funds y Asset Managers, informe financiero). Posicionamiento ahora tiene 35 instrumentos y su comparación pasa a "Todos los mercados" (16). Los índices y el VIX tienen la pestaña "Fondos vs gestores"; el petróleo no (como el oro y la plata). Para el petróleo, los índices y el VIX se dice "largos / cortos" en lugar de nombrar el dólar.
- **Carry**: sus 28 pares con los nombres de categoría; los 7 instrumentos sin diferencial de tasas (índices, VIX, metales y petróleo) se listan con "No aplica" en vez de omitirlos.
- **Volatilidad**: nuevo panel "Volatilidad por instrumento" con los 35 (ATRP de 1 mes frente a 1 año, razón y régimen: expansión, normal o contracción), con filtro por categoría; tocar una fila abre su DoR.
- **Arreglo en las velas vivas de FX** (`scripts/markets/yahoo.mjs`): Yahoo fecha cada vela a medianoche de Londres y, durante el horario de verano, la dejábamos un día antes (un lunes aparecía como domingo y se perdía una vela, la del 13-oct); además su "cierre" de FX es el cierre anterior (casi siempre igual a la apertura), así que el cierre del día se toma de la apertura de la vela siguiente (mediana de diferencia con las velas guardadas: 0.04-0.06 % frente a 0.25-0.30 %). La capa viva se reconstruyó desde el 13-oct con `RESET_LIVE=1`. Cambian solo `grid`, `cur` y `posm` de Estacionalidad en algunos pares (el año en curso); `node scripts/markets/check.mjs` sigue reproduciendo exacto los 25 instrumentos de referencia.
- Datos regenerados: `data/markets.json`, `data/mkt-live.json`, `data/seas.json` y `data/cot.json`.

## 2026-12-01 — Posicionamiento: escala del Índice COT
- La escala del gráfico **Índice COT** iba justo de 0 a 100. Como el índice toca esos valores en cada mínimo o máximo de su ventana (la plata está hoy en 0), la línea quedaba pegada al borde, medio recortada y confundida con el eje. Ahora la escala deja margen arriba y abajo (−8 a 108); las marcas y las zonas de compra y venta saturada siguen en 0–100. Aplica también a la ventana ampliada.

## 2026-12-01 — Posicionamiento: oro (XAUUSD) y plata (XAGUSD)
- **Nuevos pares XAUUSD y XAGUSD** en Posicionamiento (selector, accesos rápidos y buscador Ctrl + K), con todas sus vistas: resumen, Posición vs precio, Índice COT, Flujo semanal, Largo / corto, Neto / OI, Precio, Fondos vs cuentas pequeñas y "Después de extremos". Mismo historial que las divisas: 1,068 semanas desde junio de 2006.
- **Datos:** el oro y la plata no están en el informe de futuros financieros que usan las divisas (*Leveraged Funds*); salen del informe desagregado de materias primas (dataset `72hh-3qpy`, futuros de COMEX 088691 y 084691), donde los fondos especulativos se llaman *Managed Money*. Ese informe no separa a los gestores de activos, así que en los metales la pestaña "Fondos vs gestores" queda desactivada con su explicación. Los dos informes se publican juntos (el 30-nov se actualizaron con 15 s de diferencia) y pasan por la misma validación. Código: `METALS` y `MARKETS` en `scripts/cot/core.mjs`; `data/cot.json` agrega `XAU` y `XAG`, y cada mercado lleva `tipo` (divisa / metal) y `cat` (nombre de la categoría de fondos). Las 9 divisas quedaron idénticas valor por valor.
- **Comparar:** en el mapa de saturación el oro y la plata son rombos; la tabla pasa a "Divisas y metales". El gráfico de TradingView abre `OANDA:XAUUSD` y `OANDA:XAGUSD`.

## 2026-12-01 — Posicionamiento: gráfico Largo / corto rediseñado y colores del tema claro restaurados
- **Largo / corto** (Posicionamiento): separación entre barras ajustada al ancho que le toca a cada una (sin separación cuando las barras miden pocos píxeles, como en 10 años o Todo); degradado vertical que se intensifica cerca de la frontera largo/corto y se desvanece hacia los extremos; línea clara en la frontera de cada semana; bordes redondeados; **línea dorada con el promedio de 4 semanas** (calculado con el historial completo, así empieza completa); **recuadro dorado en la semana actual**; animación de entrada escalonada (barras y línea crecen de izquierda a derecha; desactivada con "reducir movimiento"); al pasar el ratón la semana se resalta en color sólido. Leyenda, tooltip y lectura fijada con colores sólidos y en orden Largo, Corto, Promedio. Su "¿Cómo funciona?" explica la línea y el recuadro. Código: `poA`, `poMix`, `poGrad` y el plugin `POLS` en `assets/app.js`.
- **Arreglo:** desde el 13-nov el **tema claro** no tenía verde ni rojo (`--gain` / `--loss` vacíos) en toda la terminal: al quitar los estilos viejos de TV quedó suelta la segunda línea de una regla de dos líneas, y ese fragmento anulaba en silencio la regla siguiente, que define esos colores. Se eliminó el fragmento. Nuevo `scripts/dev/check-css.mjs` para detectar fragmentos sueltos y llaves desbalanceadas (detecta el error en la versión anterior y pasa con la actual).

## 2026-11-29 — Guía para el socio y servidor local en el repositorio
- `docs/guia-socio.md`: propósito, módulos, arquitectura, procesos automáticos, cuentas, historia completa del proyecto, forma de trabajar entre dos con Claude Code, mantenimiento manual, riesgos y glosario.
- `CLAUDE.md`: sección Equipo (dos propietarios con su propio Claude Code; `git pull` antes de empezar; qué archivos de `data/` se editan a mano) y la aprobación de `main` por uno de los propietarios.
- `scripts/dev/serve.mjs` (servidor local sin dependencias) y `.claude/launch.json` (vista previa «terminal-local»): antes vivían fuera del repositorio.
- `docs/architecture.md` y `docs/roadmap.md` al día con Reportes, TV y la experiencia de uso.

## 2026-11-14 — Sin fuentes a la vista y descripciones de Mercado tras "¿Cómo funciona?"
- **Se quitó de la interfaz toda mención de dónde salen los datos**: el pie de página (lista de fuentes y "Datos con licencia de sus fuentes"), los sellos de cada módulo y sus descripciones emergentes, y los textos que nombraban Investing.com, Yahoo Finance, FRED o la CFTC. El sello ahora dice solo **"Terminal conectada"** (con la fecha del dato en su descripción emergente). Se conservan, sin nombrar fuentes, los avisos operativos: "Sin actualizar · hace N días" y "N insumos atrasados" (regla permanente: un dato desactualizado se marca). Las fuentes siguen documentadas en `docs/data-sources.md`.
- **Mercado → descripciones ocultas.** En DoR, Carry, Volatilidad y Estacionalidad, todo texto explicativo (`.cap`, `.note`, las incidencias de datos) se oculta con CSS y se reúne en una caja tras el botón **"¿Cómo funciona?"** junto al título (`howInit` / `howRefresh` en `app.js`). La caja se arma con las descripciones de lo que está en pantalla (pestaña y vista activas) y sus copias no llevan `id`. Un elemento con `data-keep` sigue visible (la lectura de fase de DoR y el resultado de cargar archivos). Posicionamiento ya tenía sus botones; ahora todos dicen "¿Cómo funciona?" y la guía de uso del gráfico (arrastrar, zoom, fijar lectura) pasó a su caja.
- **Volatilidad**: el bloque "Advertencias del estudio" del pie queda oculto y se incluye dentro de su "¿Cómo funciona?".
- **DoR → Mercados**: se quita la fila "Mercados" con la tira de tickers (repetía el selector de instrumento). La descripción del panel "Régimen de volatilidad" vuelve a verse dentro de su ventana (`data-keep`).
- **Interfaz 15 % más pequeña** en pantallas de más de 680 px (en celular no se reduce): `zoom: var(--ui)` (0.85) sobre cabecera, contenido, pie, ventanas flotantes y buscador, con el ancho máximo compensado (`1320px / --ui`) para que el contenido siga ocupando el ancho de pantalla. El lienzo de fondo, el cursor y el reproductor de TV van fuera del área ampliada.
  - Consecuencias del zoom que se corrigieron en `app.js`: el ratón llega en píxeles de pantalla y Chart.js los trata como píxeles de diseño (guía, clic para fijar lectura y mapa de saturación, en el plugin `tfxfx`: `beforeEvent`), y Chart.js mide sus contenedores en píxeles de pantalla y dibuja en los de diseño (todos los gráficos salían al 85 % de su recuadro: `chartResizeFix` parcha `Chart.prototype.resize`). Además se divide por `UIZ` el brillo que sigue al cursor en las tarjetas y el tirador de altura de los gráficos. El arrastre para acercar (plugin de zoom) funciona sin cambios.
  - Para otro tamaño basta cambiar `--ui` en `app.css`.

## 2026-11-13 — TV: canales fijos, reproductor compacto, notas y contexto
- **Canales fijos, solo del administrador.** Se quitó "Editar fuentes": los usuarios ya no pueden agregar ni quitar canales. La lista vive en `data/tv-config.json` (campos explicados en el propio archivo); se edita en GitHub o pidiéndoselo a Claude. El script `scripts/tv/update.mjs` lee ese mismo archivo, así que la lista ya no se duplica.
- **Bloomberg TV** pasa a ser el directo de YouTube «Bloomberg Business News Live» (`QB5BNdBFujE`, tipo `video` en `data/tv-config.json`); se elimina la versión que incrustaba la página de Bloomberg con su comprobación antirrobot. Si Bloomberg detiene ese directo, hay que cambiar el código del video en el archivo de canales.
- **12 canales**: Bloomberg TV, Yahoo Finance, Schwab Network, Fox Business, Negocios TV (español), Reuters, Sky News, CNA, Euronews, DW News, France 24 y Al Jazeera, comprobados en YouTube el 2026-11-13 (con directo activo y que permite incrustarse). Quedaron fuera CNBC y Bloomberg en YouTube (sin directo).
- **Resolución del video en vivo.** Para Yahoo Finance, Fox Business, Reuters, Schwab y Negocios TV el incrustado "por canal" de YouTube responde "video no disponible"; por identificador de video sí funciona y cambia con cada programa. `.github/workflows/tv.yml` (cada 30 min) lo averigua y lo guarda en `data/tv.json` (`D.snap.tvlive`); sin dato, la página usa el incrustado por canal.
- **Rediseño**: franja de canales (con filtros Todos / Mercados / Noticias / Español, el programa al aire y un punto de "en vivo"), video más chico (≈ 800 px en escritorio en lugar de todo el ancho), barra de controles (anterior / siguiente, Mini al navegar, Cine, Abrir) y dos paneles de análisis:
  - **Mis notas** (a la derecha): se guardan con hora y canal, con etiquetas (Idea, Dato, Riesgo, Trade, Duda), filtro, borrado en dos pasos, copiar y descargar en Markdown. Solo viven en el navegador del usuario; el borrador no se pierde al cambiar de canal.
  - **Contexto** (bajo el video): sesiones de mercado abiertas o cerradas con su cuenta regresiva (Sídney, Tokio, Londres, Nueva York), próximos datos de alto impacto con cuenta regresiva y el pulso de mercado (mismos datos de la cinta).
- **Aviso sobre GitHub Actions**: YouTube responde a los servidores de GitHub con «Sign in to confirm you're not a bot». El resolvedor lee también esa versión de la página (el video vigente está en el botón de «me gusta»; los tres primeros identificadores son el siguiente video sugerido) y, si la página llega sin datos del reproductor o todos los canales salen sin directo, **conserva el `data/tv.json` anterior** en lugar de vaciarlo. Si YouTube endurece el bloqueo, la alternativa estable es la API oficial de YouTube con una clave gratuita guardada como secreto de GitHub.
- **Mini al navegar**: opcional; deja el video en una esquina cuando se baja por la página o se abre otro módulo (el reproductor vive fuera de la sección y no se reinicia). Con el botón apagado, salir de TV detiene la transmisión (antes seguía sonando oculta).
- El buscador (Ctrl + K) suma "Ver <canal>" para cada canal. Las listas guardadas por usuarios en versiones anteriores se ignoran.


## 2026-11-12 — Reportes, Bloomberg TV, gráfico de TradingView y gráficos que se amplían
- **Reportes** (grupo nuevo en el menú): biblioteca con tres secciones — Diarios, Semanales y Bancarios — con buscador, lector dentro de la página (HTML en marco aislado, PDF, Markdown, texto e imágenes; Word, Excel y PowerPoint se descargan), "Ampliar" y "Descargar".
  - Subida: el archivo se deja en `reports/entrada/` (botón "Subir reporte" → GitHub). `.github/workflows/reports.yml` ejecuta `scripts/reports/update.mjs`, que lo clasifica por nombre, título y contenido (`scripts/reports/core.mjs`), le pone la fecha, lo mueve a su carpeta y reconstruye `data/reports.json`. Reglas y casos de prueba: `node scripts/reports/check.mjs`.
  - La página lee el índice y los documentos directo del repositorio, igual que `data/`; no hace falta desplegar. El repositorio es público: lo que se suba queda visible.
- **TV → Bloomberg TV**: la fuente por defecto pasa a ser la página en vivo de Bloomberg, incrustada y encuadrada para mostrar solo el video ("Solo el video" / "Página completa"; el encuadre se ajusta con flechas en "Editar fuentes"). Bloomberg no prohíbe el incrustado, pero dentro del recuadro puede pedir su comprobación antirrobot, que hace el usuario en "Página completa". El módulo acepta ahora cualquier enlace https además de YouTube.
- **Mercado → Gráfico TradingView**: botón en la barra de Mercado (y acción en el buscador) que abre el gráfico avanzado de TradingView en una ventana flotante, con atajos de símbolo y temporalidad; en Posicionamiento abre el par en estudio.
- **Gráficos**: en todos, arrastrar sobre el gráfico acerca esa zona, Ctrl + rueda o pellizco hace zoom, Shift + arrastrar mueve y doble clic restablece. Barra de herramientas dentro de cada gráfico (alejar, acercar, restablecer, ampliar a ventana) y tirador inferior para cambiar su altura.
- Ventana flotante común (`<dialog>`) para gráficos ampliados, reportes y TradingView.

## 2026-11-12 — Rediseño visual con la marca TFX, motion e interacción
- Capa v5 al final de `assets/app.css` y bloques "Motion" e "Interacción" en `assets/app.js`. No cambia la lógica de los módulos.
- **Marca**: Syncopate en títulos y subtítulos, Montserrat en el cuerpo, Calibri en los números (Carlito donde Calibri no está instalada, por ejemplo en celulares). Colores de marca sin redefinir: dorado #FFD248, azul marino #0F1C2E, negro. La tarjeta insignia (régimen macro) va en azul marino con un haz dorado que recorre el borde.
- **Fondo**: sin rejilla. Lienzo `#fx` con ondas doradas que se apartan del cursor, más grano de película.
- **Gráficos**: animación de entrada (`CHA`), guía vertical que sigue al cursor, **clic para fijar una lectura** (cuadro bajo el gráfico; otro clic o "Soltar" la libera), doble clic restablece el zoom. Arrastrar no fija. Los de dispersión conservan su propio clic.
- **Interacción**: cursor con anillo (dice "FIJAR" sobre los gráficos), tarjetas con inclinación 3D, botones de cabecera magnéticos, onda al clic, filas de tabla con filo dorado, barras y agujas que se despliegan. Las tarjetas del resumen de Posicionamiento abren su gráfico.
- **Navegación**: buscador rápido (Ctrl/⌘ + K o "/") para saltar a un módulo, abrir un par en Posicionamiento o cambiar tema y nivel; transición entre secciones (View Transitions); intro animada una vez por sesión; título fantasma con paralaje; cinta de cotizaciones.
- Titulares que suben palabra por palabra (la última en contorno dorado), cifras que cuentan hasta su valor exacto, tarjetas que aparecen al hacer scroll. Todo se desactiva con "reducir movimiento"; el cursor y la inclinación solo existen con ratón.

## 2026-11-12 — Posicionamiento ordenado para el trader que está aprendiendo
- Mercado → Posicionamiento se reorganiza en tres bloques, con los mismos datos y recursos que antes:
  1. **Resumen en 10 segundos**: la lectura del par en una frase y cuatro tarjetas con números grandes y un dibujo cada una — a qué apuestan los fondos (barras largo/corto de cada divisa), qué tan extremo (medidor 0–100 con zonas ≤ 20 y ≥ 80), si entran o salen (flecha + minigráfico de 13 semanas) y si fondos y gestores coinciden. Botón "¿Qué es el COT?" con la guía resumida.
  2. **Un gráfico grande con pestañas**: posición vs precio, índice COT, flujo semanal, fondos vs gestores, largo/corto, neto/OI, precio y fondos vs cuentas pequeñas. Todos con zoom (botones +/−, pellizco o Ctrl + rueda), arrastre para moverse y leyenda que oculta o muestra series. Con todo el rango a la vista, "alejar" amplía la ventana de tiempo.
  3. **Comparar divisas** con pestañas: mapa de saturación (con zoom; un clic en un punto abre esa divisa), tabla de todas las divisas y qué hizo el par después de un extremo.
- Las explicaciones ya no van debajo de cada gráfico: cada uno tiene un botón "Cómo leerlo" con dos o tres líneas.
- Las donas se sustituyen por barras largo/corto. El modo Pro agrega contratos, z y n a las tablas.
- Estado nuevo en el navegador (`po.tab`, `po.cmp`, `po.cc`).

## 2026-11-12 — CPI general en Cuantitativo y a/a con el mes base faltante
- Cuantitativo → Indicadores coincidentes → Inflación: nueva tarjeta **CPI general · a/a** (FRED CPIAUCSL), con el m/m y el a/a del mes previo. Es informativa: no pondera, porque el core CPI ya está en el puntaje.
- Corrección: octubre de 2025 no existe en FRED (cierre del gobierno). El cálculo tomaba el mes anterior como base, así que el "a/a" de octubre de 2026 era en realidad una variación de 13 meses (CPI 4.1 %, core 2.9 %). Ahora la base que falta se interpola geométricamente entre septiembre y noviembre de 2025 (CPI 3.9 %, core 2.8 %), el mismo criterio que ya usaba el nowcast, y la tarjeta lo indica. Solo se rellenan meses base de series mensuales; nunca un dato publicado. Los puntos del core no cambian (sigue en el tramo 2.5–3.0).

## 2026-11-12 — Portada "Hoy" para el trader, navegación por grupos y modo Simple/Pro
- Nueva vista inicial **Hoy** (`renderHoy` en `assets/app.js`), calculada con los datos automáticos, en el orden en que la lee un trader:
  1. El panorama macro en una frase, con una escala de cinco niveles y lo que suele implicar (dólar, tasa a 2 años, ciclo).
  2. El próximo dato de alto impacto: consenso, modelo TFX, previo, la barra de probabilidad y los tres escenarios.
  3. Qué cambió en los últimos 10 días, con la sorpresa frente al consenso o, si no hay, frente al dato previo. En desempleo y solicitudes, un dato más alto enfría.
  4. "Antes de operar" para un par mayor contra el USD: macro, carry, posicionamiento CFTC (extremo si el percentil a 5 años es ≤ 10 o ≥ 90), catalizador en menos de 48 h y volatilidad.
  5. Lo que dice la historia el día del CPI.
- Menú en 5 grupos (Hoy · Contexto · Catalizadores · Mercado · TV), con una segunda barra que muestra los módulos del grupo. En celular, los grupos son una barra inferior.
- Cuenta regresiva al próximo dato de alto impacto, siempre en la cabecera.
- Interruptor **Simple / Pro** (`data-nivel` en `<html>`, guardado en el navegador). Simple usa lenguaje claro; Pro agrega compuesto, líderes y catalizadores, rango del 90 %, la tabla completa del estudio de evento y el movimiento típico por tramo de VIX.
- En "Hoy", calentar y enfriar se muestran en ámbar y azul, siempre con flecha y texto. El rojo y el verde quedan para la dirección del precio.
- La vista inicial pasa a ser Hoy (clave nueva `view2` en el navegador).

## 2026-11-12 — Los 21 componentes del ISM
- `data/manual.json` → `ism_componentes` ahora lleva la tabla completa "AT A GLANCE" de ambos informes (mes y mes previo): manufactura 10 componentes, servicios 10 (incluye sentimiento de inventarios). Antes la terminal solo tenía 4.
- `scripts/macro/info.mjs` reconstruye las tarjetas en cada ejecución, con una explicación de qué anticipa cada componente y reglas propias para los índices especiales (entregas de proveedores invertido; inventarios de clientes "muy bajos" = positivo para la producción futura; sentimiento de inventarios "muy alto" = frena pedidos).
- Captura de octubre-2026 tomada de ismworld.org (2 y 4-nov). Licencia de ISM: uso personal, no comercial.

## 2026-11-12 — La terminal se muda a Cloudflare Pages
- Producción: https://tfxmacrointelligence.pages.dev (Cloudflare Pages, plan gratuito). Configuración en `docs/architecture.md` → Hosting; `_headers` replica las cabeceras que tenía `netlify.toml`.
- Netlify congelado desde el repo (`netlify.toml` → `ignore = "exit 0"`): no vuelve a construir ni a gastar créditos. tfxmacrointelligence.netlify.app y tfxterminal.netlify.app siguen en línea con su último deploy (leen los datos en vivo), sin cambios de código futuros.
- Los procesos de datos, cron-job.org y el vigilante no cambian: escriben en el repo y la página lee de ahí.

## 2026-11-11 — Componentes del ISM desde la captura manual; Netlify despliega solo cambios de la página
- `data/manual.json` → `ism_componentes` (nuevas órdenes, empleo, precios, actividad de servicios): las tarjetas informativas del ISM se actualizan con el proceso del puntaje; al avanzar el periodo, la lectura anterior pasa a "previo".
- Captura del 11-nov: ISM manufactura oct 55.5 (componentes 55.5 / 52.4 / 75.2), ISM servicios oct 54.5 (actividad 53.8), UMich preliminar nov 51.0 y expectativa 1 año 4.3 %.
- `netlify.toml`: el deploy solo se hace si cambian `index.html`, `assets/` o `netlify.toml`. Antes también desplegaban los cambios de scripts, workflows y documentación (15 créditos cada uno); el 11-nov se agotaron los créditos del ciclo.

## 2026-11-11 — Fase 3: nowcast automático (Modelos y Escenarios)
- Nuevo `scripts/nowcast/` → `data/nowcast.json` (→ `D.snap.nowcast`, `nc_order`, `evt`), paso "Nowcast" del workflow del puntaje, después de la agenda (de ella toma la hora de publicación y el consenso). Modelos y las pestañas Modelo y Escenarios del Catalizador dejan de depender de la carga manual del 16-oct.
- Reconstruido en JavaScript sin dependencias (`stats.mjs`): regresión con las variantes guardadas, ARIMA(p,0,q) por mínimos cuadrados condicionales con orden por AIC, ensamble por inverso del error cuadrático, GARCH(1,1) con errores t cuando la prueba ARCH-LM lo justifica, Monte Carlo de 20,000 escenarios calibrado para que la banda del 90 % cubra el 90 % de los errores históricos, abanico a 6 meses y backtest mensual desde 2016.
- `node scripts/nowcast/check.mjs` reconstruye el modelo con los datos tal como se conocían el 16-oct (ALFRED): CPI oct **0.418 frente a 0.418** guardado, mismo error de la regresión (0.145) y mismo peso del ensamble (0.743 frente a 0.742). Core CPI y NFP quedan cerca; los órdenes ARIMA difieren porque el original usó máxima verosimilitud exacta.
- Estudio de evento (Escenarios): reacción del día del CPI desde 2016 según el tercil de la sorpresa frente al modelo. El "DXY" es el índice amplio del dólar de la Fed (FRED DTWEXBGS); 2Y de FRED; S&P 500 y oro de las velas guardadas + Yahoo.
- Meses inexistentes del CPI (oct-nov 2025, cierre del gobierno): las regresiones nunca los usan; el ARIMA y la base del a/a (abanico, a/a previo) usan el índice interpolado geométricamente, como ya decía la nota bajo el gráfico.
- Sello de Modelos: "Automático · FRED". El vigilante revisa `nowcast.json`. Con esto, los 12 módulos del menú se actualizan solos.
- Decisión del propietario (2026-11-11): la terminal es de **uso propio**, no se comercializa; se pueden usar las fuentes no oficiales o con licencia (Yahoo, ForexFactory, ISM, UMich) para uso personal.

## 2026-11-11 — Fase 2: Catalizador → agenda automática
- Nuevo `scripts/calendar/` → `data/calendar.json` (→ `D.snap.calendar`), dentro del proceso del puntaje (corre a las horas exactas de los datos vía cron-job.org). Sustituye la agenda escrita a mano el 16-oct, que tenía en blanco los 11 resultados publicados desde el 22-oct.
- Fechas: FRED `release/dates` (CPI, PPI, empleo, ventas, solicitudes, PIB, PCE, ECI, JOLTS: el calendario oficial de cada agencia, 1–2 meses hacia adelante); ISM por regla (1.er y 3.er día hábil); FOMC desde `scripts/calendar/fomc.json` (se actualiza una vez al año; el vigilante avisa cuando quedan menos de 60 días cubiertos).
- Actual y previo desde FRED. Los eventos pasados conservan el dato tal como se publicó; si después se revisa, el siguiente evento marca el previo con "(rev.)" (p. ej. NFP sep: publicado +29k, hoy +60k). ISM y UMich: de `data/manual.json` (licencia).
- Consenso y hora exacta de la semana (incluye cambios por festivos): feed semanal de ForexFactory (no oficial, uso propio). Si no responde (p. ej. HTTP 429), se conserva el consenso ya guardado; el vigilante avisa si pasan más de 8 días sin consenso.
- Los años-a-año del CPI de octubre de 2026 quedan vacíos: FRED no tiene octubre de 2025 (cierre del gobierno de EE.UU.). No se rellenan.
- Sello del Catalizador: "Automático · FRED + ForexFactory". Las pestañas "Modelo vs consenso" y "Escenarios" siguen usando el nowcast manual (Modelos) y lo dicen en pantalla.
- El paso de la agenda es independiente del puntaje: si uno falla, el otro publica igual y la ejecución queda marcada como fallida (correo de GitHub).

## 2026-11-11 — Fase 1: bonos y curva automáticos, tarjetas desde FRED, sello por insumo y vigilante
- Cuantitativo → Rendimientos de los bonos (curva por plazos, diferenciales, régimen de la curva y tablas del 2Y y el 10Y) se calcula desde FRED en el proceso del puntaje (`scripts/macro/curve.mjs` → `data/macro.json`). Antes seguía con los datos del 14-oct bajo el sello "Automático": mostraba el 2Y en 4.82% y el 10Y en 5.19% cuando ya estaban en 4.56% y 4.88%.
- `node scripts/macro/check-curve.mjs` reconstruye la sección con los datos del 14-oct: coinciden 460 de 537 valores (85.7 %). La curva por plazo coincide en 9 de 10 plazos; el 30Y difiere por su hueco de 2002–2006; el resto son meses recientes que entran o salen por la disponibilidad del CPI (oct-2025, cierre del gobierno), con diferencias de décimas de punto básico.
- Tarjetas informativas (ventas minoristas, PPI general, ADP, PIB t/t y a/a) desde FRED (`scripts/macro/info.mjs`); ADP sale de `ADPMNUSNERSA`. Los componentes del ISM siguen siendo manuales. Ya no muestran el consenso (no hay fuente gratuita; llegará con el Catalizador automático).
- Sello por insumo: Resumen, Cuantitativo y Ciclo indican cuántos insumos van atrasados frente a su calendario habitual (al pasar el cursor se ven cuáles) y la tabla los marca como "atrasado".
- Vigilante diario (`scripts/watchdog/check.mjs` + `.github/workflows/watchdog.yml`): abre un issue (llega por correo) si un archivo de `data/` o la captura manual se atrasan, y lo cierra cuando todo vuelve a estar al día. Opcional: secreto `DISCORD_WEBHOOK_URL`.
- Guía del disparador externo para horarios puntuales: `docs/disparador-externo.md`.

## 2026-11-11 — Datos fuera de los deploys de Netlify y refresco automático
- La cuenta de Netlify está en el plan Free por créditos (300 al mes, 15 por deploy de producción) y los procesos de datos generaban unos 3 deploys al día: el 11-nov quedaban 70 créditos. `netlify.toml` omite el deploy cuando un commit solo cambia `data/`; la página lee `data/` del repo (`raw.githubusercontent.com`, rama `main`, caché de 5 minutos) y, si no responde, la copia publicada con el código.
- La página abierta revisa cada 5 minutos (solo con la pestaña visible) si cambiaron `macro`, `carry`, `vol` y `mkt-live` (el COT cada 30 minutos); si hay datos nuevos avisa y se recarga a los 30 s, conservando la sección y la posición. "Más tarde" pospone 10 minutos.

## 2026-11-09 — Distribución: datos macroeconómicos automáticos (FRED)
- Nuevo `scripts/macro/dist.mjs`, dentro del proceso diario del puntaje: las 23 series de Distribución → Datos macroeconómicos se recalculan desde FRED (historial completo), los gráficos que ya mantiene el proceso (ISM y UMich con la captura manual) y los cierres mensuales del S&P 500 (histórico + Yahoo) → `data/dist.json` (→ `D.series`).
- `scripts/macro/check-dist.mjs` compara contra los valores anteriores: coinciden 142,065 de 145,001 (97.98 %). Las diferencias son revisiones de FRED (últimos meses de CPI, PPI, NFP, permisos; OECD CLI revisa toda su historia; M2 desde 2021; PIB desde 2021) y series que venían del libro A.E. y FRED publica distinto (Fed funds mensual = promedio oficial FEDFUNDS, la misma decisión ya tomada en Gráficos; UMich ene-2025).
- ISM manufactura 1950: se corrige el mes faltante (may-1950), como en Gráficos.
- Los meses de las series diarias (WTI, bonos, breakeven, curva) solo se cuentan cerrados; las semanas incluyen la semana en curso, como antes.
- `data/snapshot.json` pasa de 3.5 MB a 0.4 MB: las series de Distribución y los datos de Volatilidad y Estacionalidad ya no se cargan de ahí. Los valores originales quedan como referencia en `scripts/reference/snapshot-2026-10-16.json` (solo para las verificaciones).
- Sello de Distribución → Datos macroeconómicos: "Automático · FRED".

## 2026-11-09 — Velas vivas en Distribución (Mercados) y Posicionamiento
- La mesa de velas (Distribución → Mercados: niveles, ATRP, DoR, percentiles, matriz, pips) y el gráfico de precio de Posicionamiento leen también `data/mkt-live.json`: las velas diarias de Yahoo se agregan tras el histórico y forman las semanas (fechadas en domingo) y los meses; la última vela guardada absorbe los días de su periodo.
- `data/mkt-live.json` es opcional para la página: si no carga, se muestran solo las velas guardadas.
- Precios de Yahoo redondeados a los decimales de cotización (5 FX, 3 JPY y plata, 2 resto) y máximo/mínimo corregidos cuando Yahoo deja el cierre fuera del rango.
- El sello de Distribución depende de la vista: Mercados = automático (Yahoo Finance); Datos macroeconómicos sigue manual.

## 2026-11-09 — Volatilidad y Estacionalidad automáticas (Yahoo Finance)
- Nuevo pipeline `scripts/markets/` + `.github/workflows/markets.yml`: velas diarias de Yahoo Finance extienden el histórico guardado (`data/markets.json`, Investing.com) → `data/mkt-live.json`; de ahí se recalculan `data/vol.json` (→ `D.snap.vol`) y `data/seas.json` (→ `D.snap.seas`) cada día hábil.
- `scripts/markets/check.mjs` reconstruye ambos módulos solo con las velas guardadas y los compara con `data/snapshot.json`: coinciden todos los valores (25 instrumentos en Estacionalidad; 7,242 sesiones en Volatilidad).
- Vol y Estacional pasan de "Manual · 16-oct" a "Automático · Yahoo Finance". US30 diario tenía un hueco desde 2025-10-31; queda cubierto.
- Investing.com bloquea la descarga automática (HTTP 403): no se usa como fuente del pipeline.

## 2026-10-24 — Ciclo automático
- Fases, reloj, frecuencias y proyección del ciclo se recalculan cada día desde el OECD CLI (FRED) con el proceso del puntaje.
- `data/manual.json` incorpora `lei_6m.previo` y `cei_6m` (índice coincidente).
- Ocultos Sentimiento, Dólar y Régimen de mercado (Ciclo y Resumen) hasta definir sus reglas.

## 2026-10-24 — Gráficos automático
- 25 series mensuales de Gráficos se actualizan con el proceso diario del puntaje (`data/charts.json`); el estado actual sale del puntaje; la proyección queda oculta.
- Corregido el orden de fechas del ISM manufactura (1950-05).
- Los procesos automáticos también se ejecutan al cambiar su propio código, para probarlo en cuanto se publica.

## 2026-10-24 — Carry simplificado e indicador de antigüedad
- Carry muestra solo los 28 pares (7 mayores y 21 menores) con tasas, diferencial y dirección del swap positivo. Se eliminaron próximas reuniones (`data/cb-calendar.json`), precios del BCE y carry en USD/día.
- Cada módulo muestra en su encabezado si sus datos son automáticos (fuente y fecha; rojo si el proceso lleva días sin datos nuevos) o manuales (fecha de carga; resaltado tras 7 días).

## 2026-10-24 — Carry automático
- Nuevo pipeline `scripts/carry/` + `.github/workflows/carry.yml`: tasas del BIS y FRED, precios del BCE, próxima reunión desde `data/cb-calendar.json` → `data/carry.json`. Sustituye a CB.watch y a los precios del bróker.
- `data/manual.json` admite `tasas` para reflejar una decisión antes que el BIS.
- Corregidos 3 textos con caracteres mal codificados introducidos en la Etapa 1 (mensaje de error de carga y aviso del lector de Excel).

## 2026-10-24 — Puntaje macro automático (FRED)
- Nuevo pipeline `scripts/macro/` + `.github/workflows/macro.yml`: 16 series de FRED + `data/manual.json` (ISM, LEI, UMich preliminar) → `data/macro.json`, dos veces por día hábil y al editar la captura manual.
- Resumen y Cuantitativo leen `data/macro.json`. Verificado: al 16-oct reproduce exactamente los 19 puntajes y el compuesto +0.93.
- Supuestos de reglas no documentadas registrados en `docs/decisions.md`.
- El workflow del COT hace `git pull --rebase` antes de publicar, para convivir con el de macro.

## 2026-10-24 — COT automático y lectura swing
- Nuevo pipeline `scripts/cot/` + `.github/workflows/cot.yml`: descarga el COT de la API de la CFTC cada semana, valida y publica `data/cot.json`. Verificado valor por valor contra los datos anteriores.
- `data/cot.json` ya incluye el informe del 2026-10-20 (la terminal estaba en el 13-oct). Se quitó el bloque `pos` de `snapshot.json`.
- Nuevo dato: neto de Asset Managers (dinero real) para cada divisa.
- Posicionamiento: sello con próximo informe y aviso de dato desactualizado; nueva sección "Lectura swing del par" con KPIs, posicionamiento del par frente al precio, índice COT (26/52/156 semanas), flujo semanal, dinero rápido frente a dinero real, mapa de saturación y retornos del par tras extremos (4/8/13 semanas).
- En pares XXXUSD el posicionamiento del par es el del contrato base (los futuros de divisas de CME ya cotizan contra el dólar); en cruces, la diferencia entre ambos contratos.

## 2026-10-24 — Etapa 1: estructura del repositorio
- Importada la terminal publicada (datos al 16-oct-2026) y dividida en `index.html`, `assets/app.css`, `assets/app.js`, `data/snapshot.json`, `data/markets.json`.
- SheetJS 0.18.5 deja de ir embebido (1.3 MB) y se descarga de cdnjs solo al subir un Excel.
- Mensaje de error visible si los datos no cargan.
- `netlify.toml` con revalidación de `/data` y cabeceras básicas.
- Verificación: los 12 módulos producen exactamente el mismo texto y número de gráficos que producción; lectura/escritura de Excel probada; sin errores de consola.

## 2026-12-16
- La terminal se mudó a la plataforma (https://tfxmacrotrading.com/terminal, repo luisalberto290803/tfx-academy-plataforma, carpeta terminal/). `index.html` aquí solo redirige allá y el repo queda archivado. El código anterior sigue en la historia de git.
