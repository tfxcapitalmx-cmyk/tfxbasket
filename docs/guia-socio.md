# Guía para el socio · TFX Macro Intelligence Terminal

Estado al 1 de diciembre de 2026. Este documento explica qué es la terminal, cómo funciona, todo lo que se ha hecho desde el inicio y cómo trabajar en ella entre los dos, con Claude Code o a mano. Si solo tienes cinco minutos, lee la sección 1 y la 6.

## 1. En dos minutos

- **Qué es.** Una terminal web de inteligencia macro para operar divisas, con foco en Estados Unidos. Reúne en un solo lugar el pulso de la economía, los próximos datos que mueven el mercado, el posicionamiento de los fondos, la volatilidad y la estacionalidad, para tomar decisiones con contexto.
- **Dónde está.** Producción: https://tfxmacrointelligence.pages.dev. Código y datos: https://github.com/tfxcapitalmx-cmyk/tfxbasket (rama `main`).
- **Cómo se actualiza.** Sola. Nueve procesos automáticos en GitHub descargan los datos varias veces al día y los guardan en la carpeta `data/`; la página los lee en cuanto se publican. Solo unos pocos datos con licencia (ISM, Universidad de Michigan, Conference Board) se capturan a mano en `data/manual.json`.
- **Cómo se cambia.** Se pide el cambio a Claude Code en español; Claude trabaja en una rama, lo prueba en la computadora y abre un *pull request* (PR) en GitHub. Al fusionarlo en `main`, el sitio se publica solo en un minuto.
- **Cuánto cuesta.** Nada: GitHub, Cloudflare Pages y cron-job.org en sus planes gratuitos. Lo único de pago es la suscripción de Claude de cada uno.

## 2. Propósito y principios

La terminal es la herramienta de análisis de TFX Academy para el trader de divisas: tanto el que opera con criterio macro como el *retail trader* que está aprendiendo a leer el contexto. Por eso tiene dos niveles de lectura (**Simple** y **Pro**, botón arriba a la derecha) y explicaciones guardadas tras botones «¿Cómo funciona?».

Principios que se respetan en todo el proyecto:

1. **Nunca inventar datos.** Si una fuente falla, se conserva el último dato válido y la terminal lo marca como atrasado.
2. **Separar siempre** dato actual, previo, revisado, consenso y pronóstico.
3. **Probabilidades e historia, no recomendaciones.** La terminal describe lo que suele pasar; no dice qué operar. Toda idea se prueba con *backtest* y en demo antes de arriesgar capital.
4. **Uso propio, no comercial** (decisión del 11-nov-2026). Por eso se pueden usar fuentes no oficiales o con licencia de uso personal. Si algún día se vende el acceso, primero hay que licenciar o sustituir esas fuentes (ver `docs/data-sources.md`).
5. **La interfaz no muestra de dónde salen los datos** (decisión del 14-nov-2026): solo dice «Terminal conectada». Las fuentes están documentadas aquí y en `docs/`, no en pantalla.
6. **Todo en español**, la interfaz y la comunicación con Claude.

## 3. Qué tiene hoy la terminal

Seis grupos en el menú superior y catorce módulos.

| Grupo | Módulo | Qué responde | Se actualiza |
|---|---|---|---|
| Hoy | Hoy (portada) | En una pantalla: régimen macro, próximo dato importante con su escenario, qué cambió en 10 días, revisión antes de operar un par y lo que dice la historia el día del CPI | Con cada dato |
| Contexto | Resumen | Sesgo TFX Macro: puntaje compuesto de −2 a +2 y tarjetas por bloque | Lunes a viernes, varias veces al día |
| Contexto | Cuantitativo | Los 19 indicadores del puntaje, bloques, curva de bonos y tarjetas informativas (ventas, PPI, ADP, PIB, CPI general, ISM con sus componentes) | Igual |
| Contexto | Ciclo | Fase del ciclo económico (reglas de la OCDE) y probabilidad de cambio de fase | Mensual |
| Contexto | Gráficos | Historial de cada indicador con fases del ciclo, comparaciones y zoom | Mensual |
| Catalizadores | Catalizador | Agenda de datos de alto impacto con consenso, escenarios y estudio de evento | Varias veces al día |
| Catalizadores | Modelos | *Nowcast*: pronóstico propio de CPI, core CPI, PPI, core PPI y NFP (regresión, ARIMA, GARCH, Monte Carlo) | Tras cada dato |
| Mercado | DoR (Distribución de retorno) | Distribución histórica de retornos y rangos: niveles de stop y objetivo por percentil, ATRP y matriz de los 35 instrumentos, con filtro por categoría | Diario |
| Mercado | Posicionamiento | Informe COT de los 35 instrumentos (divisas, oro, plata, petróleo, índices y VIX): hacia dónde apuestan los fondos, qué tan extremo está y qué pasó después de extremos parecidos | Semanal (viernes) |
| Mercado | Carry | Dirección del swap de los 28 pares de divisas según las tasas de los bancos centrales; índices, VIX, metales y petróleo salen como «No aplica» (no hay diferencial de tasas) | Diario |
| Mercado | Volatilidad | Movimiento esperado del S&P 500 según el VIX y su relación con el índice, y régimen de volatilidad (expansión, normal o contracción) de cada uno de los 35 instrumentos | Diario |
| Mercado | Sectores | Tabla de 26 ETF de EE.UU. (sectores, mercados amplios e industrias) y gráfico de rendimiento normalizado por periodo | Cada 30 min en la sesión de NY |
| Mercado | Índices FX | El índice de cada divisa (DXY, EXY, BXY, JXY, NXY, CXY, SXY, AXY): nivel, cambio, gráfico normalizado y tabla de fuerza por periodo | Diario |
| Mercado | Estacionalidad | Comportamiento histórico de cada mes en los 35 instrumentos, con prueba estadística | Diario |
| Reportes | Reportes | Biblioteca de reportes diarios, semanales y bancarios, con lector integrado | Al subir un archivo |
| TV | TV | 12 canales en vivo (Bloomberg, Yahoo Finance, Schwab, Fox Business, Negocios TV, Reuters, Sky News, CNA, Euronews, DW, France 24, Al Jazeera) con notas y contexto de mercado | Cada 30 minutos |

**Instrumentos y categorías.** Las cinco secciones de Mercado cubren los mismos 35 instrumentos (28 pares de divisas, oro, plata, petróleo, US30, NAS100, SPX500 y VIX) y los agrupan igual: Divisas mayores, Divisas menores, Índices y Materias primas. La excepción es Carry, que solo calcula divisas porque necesita dos tasas de interés.

Extras repartidos por la terminal: buscador rápido (Ctrl + K o la tecla «/»), gráfico de TradingView al instante desde Mercado, gráficos con zoom, lectura fijada al hacer clic y ventana ampliada, tema claro y oscuro, y versión para celular con barra inferior.

## 4. Cómo funciona por dentro

### 4.1 La idea general

```
            GitHub (repositorio público tfxcapitalmx-cmyk/tfxbasket)
                 │
   9 procesos automáticos (GitHub Actions) ── lanzados a la hora exacta por cron-job.org
                 │  descargan, calculan y validan
                 ▼
          data/*.json en la rama main  ◄── data/manual.json (captura manual)
                 │
   la página lee data/ directo del repositorio (sin volver a publicar el sitio)
                 ▲
   Cloudflare Pages publica index.html + assets/ cada vez que cambia el código en main
```

- **Sin servidor ni base de datos.** Es un sitio estático: HTML, CSS y JavaScript sin *framework*, con Chart.js para los gráficos. Todo el «backend» son los procesos de GitHub que escriben archivos JSON.
- **Los datos no esperan a una publicación.** La página descarga `data/` desde GitHub (raw.githubusercontent.com) cada vez que se abre, y cada 5 minutos revisa si hay datos nuevos para recargarse sola. La copia de `data/` que va con el sitio es solo respaldo.
- **Preferencias del usuario** (tema, nivel Simple/Pro, notas de TV, par elegido…) se guardan en el navegador de cada persona (`localStorage`, claves `tfx-mon-…`). No viajan entre computadoras ni las ve nadie más.
- **El historial de git es el archivo histórico**: cada commit de datos es el dato tal como se conocía ese día.

### 4.2 Carpetas del proyecto

```
index.html            marcado de la página y arranque (descarga data/ y luego carga app.js)
assets/app.js         toda la lógica y el dibujo de los 16 módulos
assets/app.css        estilos (marca TFX, temas claro/oscuro, celular, zoom al 85 %)
data/                 los datos que lee la página (casi todos automáticos)
  manual.json           captura manual: ISM, UMich, LEI/CEI, tasas recientes
  tv-config.json        lista fija de canales de TV (la edita el administrador)
scripts/<fuente>/     un proceso por fuente: core.mjs (cálculo puro) + update.mjs (descarga y escritura)
scripts/dev/serve.mjs servidor local para probar antes de publicar
scripts/dev/check-css.mjs  revisa que los estilos no tengan fragmentos sueltos
scripts/markets/yahoo.mjs, backfill.mjs  velas de Yahoo (fechas y cierres de FX corregidos) e historial de los 10 pares que no venían en el archivo original
.github/workflows/    los 9 procesos automáticos
reports/              biblioteca de reportes (entrada/, diarios/, semanales/, bancarios/)
docs/                 documentación (esta guía, arquitectura, decisiones, historial)
CLAUDE.md             instrucciones permanentes que Claude lee al abrir el proyecto
_headers, netlify.toml  configuración de hosting (Netlify queda congelado, no borrar)
```

### 4.3 Procesos automáticos

| Proceso (Actions) | Archivo | Qué actualiza | Cuándo |
|---|---|---|---|
| Puntaje macro | `macro.yml` | Puntaje, curva, tarjetas, ciclo, gráficos, DoR macro, agenda del Catalizador y nowcast (`macro.json`, `charts.json`, `dist.json`, `calendar.json`, `nowcast.json`) | Lun–vie tras los datos de 8:30 y 10:00 NY y al cierre; también al editar `manual.json` |
| Carry | `carry.yml` | Tasas de bancos centrales y swap por par (`carry.json`) | Lun–vie 11:00 NY |
| Índice del dólar | `fxindex.yml` | DXY oficial para Índices FX (`fxindex.json`) | Lun–vie tras el cierre de NY |
| Sectores | `sectors.yml` | Panel Sectores (`sectors.json`) | Cada 30 min en la sesión de NY |
| Mercados | `markets.yml` | Velas diarias de los 35 instrumentos, Volatilidad y Estacionalidad (`mkt-live.json`, `vol.json`, `seas.json`) | Lun–vie tras el cierre de NY |
| COT CFTC | `cot.yml` | Posicionamiento: 16 mercados del COT (`cot.json`) | Viernes 15:45 NY, con reintentos |
| Reportes | `reports.yml` | Clasifica lo que llega a `reports/entrada/` y arma `reports.json` | Al subir un reporte |
| TV en vivo | `tv.yml` | Qué video transmite cada canal (`tv.json`) | Cada 30 minutos |
| Vigilante | `watchdog.yml` | Revisa que nada se atrase; si algo se atrasa abre o actualiza el *issue* «Vigilante: datos atrasados en la terminal» | Diario |

Reglas comunes: si una fuente falla o un dato no pasa la validación, **no se escribe nada** y GitHub manda un correo; solo se hace commit cuando hay datos nuevos. Detalle por fuente en `docs/data-pipeline.md`.

**Horarios exactos.** Los horarios automáticos de GitHub se retrasan de 3 a 9 horas en cuentas gratuitas, así que un servicio externo (cron-job.org, cuenta del propietario) los lanza a la hora exacta con un token de GitHub que solo puede lanzar procesos de este repositorio. El token vence en la fecha que se eligió al crearlo (la configuración recomienda un año: hacia noviembre de 2027) y hay que renovarlo antes; GitHub avisa por correo. Configuración completa en `docs/disparador-externo.md`.

### 4.4 Fuentes de datos (internas, no se muestran en pantalla)

FRED (Reserva Federal de St. Louis) para casi todo lo macro, CFTC para el COT (informe de futuros financieros para divisas, índices y VIX; informe desagregado para oro, plata y petróleo), BIS para las tasas de bancos centrales, Yahoo Finance para las velas diarias (y, desde el 1-dic-2026, para el historial de 10 pares: USDJPY, USDCHF, USDCAD, NZDUSD y 6 cruces, contrastado con los cruces guardados), ForexFactory para el consenso de la agenda y YouTube para la TV. ISM, Universidad de Michigan y Conference Board se capturan a mano. Licencias y riesgos en `docs/data-sources.md`.

### 4.5 Publicación y cuentas

| Servicio | Para qué | De quién | Notas |
|---|---|---|---|
| GitHub | Código, datos, procesos, PR | Cuenta `tfxcapitalmx-cmyk` | Repositorio público. Secreto `FRED_API_KEY` guardado en GitHub (no está en el código) |
| Cloudflare Pages | Publica el sitio | Cuenta del propietario | Proyecto `tfxmacrointelligence`. Cada PR genera una vista previa. Los commits que solo tocan `data/` no publican |
| cron-job.org | Lanza los procesos a la hora exacta | Cuenta del propietario | Token de GitHub con permiso mínimo; renovarlo al vencer (≈ un año desde nov-2026) |
| Netlify | Hosting anterior | Cuenta del propietario | Congelado desde el 12-nov-2026 por `netlify.toml`. No borrar ese archivo mientras sus sitios sigan conectados |

## 5. Historia del proyecto

| Fecha | Qué pasó |
|---|---|
| mar-2026 | Nace el repositorio `tfxbasket` con otro proyecto (una página con funciones de Netlify, ya abandonada). Quedó guardado en la etiqueta `archivo-tfxbasket`. |
| hasta oct-2026 | La terminal era un único archivo HTML de 8 MB armado en conversaciones con Claude, con los datos pegados a mano desde el libro de Excel A.E. de TFX. |
| 24-oct-2026 | **Etapa 1.** La terminal se separa en página, estilos y datos dentro del repositorio. Se automatizan el COT, el puntaje macro desde FRED, el Carry, los Gráficos y el Ciclo. Se reconstruyen y verifican las reglas del puntaje. |
| 9-nov-2026 | Volatilidad, Estacionalidad y velas diarias automáticas; DoR macro reconstruido desde FRED con su historial completo. |
| 11-nov-2026 | [PR 1](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/1)–[PR 5](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/5): los datos salen de las publicaciones del sitio y la página se refresca sola; **Fase 1** (bonos y curva, tarjetas desde FRED, sello de antigüedad por dato, vigilante), **Fase 2** (agenda automática con consenso), **Fase 3** (nowcast reescrito en JavaScript). Se configura cron-job.org. Decisión: uso propio, no comercial. |
| 12-nov-2026 | [PR 6](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/6)–[PR 12](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/12): los 21 componentes del ISM; **mudanza de Netlify a Cloudflare Pages** (Netlify agotó sus créditos gratuitos); portada **Hoy**, menú por grupos y modo **Simple/Pro**; CPI general; Posicionamiento rediseñado para el trader que aprende; **rediseño completo con la marca TFX** (Syncopate, Montserrat, dorado y azul marino, animaciones, buscador Ctrl + K); sección **Reportes**; gráfico de **TradingView**; gráficos ampliables. |
| 13-nov-2026 | [PR 13](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/13)–[PR 14](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/14): **TV** con 12 canales fijos, notas y panel de contexto; proceso que encuentra el video en vivo de cada canal (YouTube bloquea a los servidores de GitHub y se resolvió leyendo la página bloqueada). |
| 14-nov-2026 | [PR 15](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/15): la interfaz deja de mostrar fuentes («Terminal conectada»); las explicaciones de Mercado pasan a botones «¿Cómo funciona?»; la interfaz se dibuja un 15 % más pequeña. |
| 15 al 29-nov-2026 | Operación automática diaria (los commits «datos: …» de los procesos). Se subió el primer reporte a la biblioteca. |
| 29-nov-2026 | [PR 16](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/16): esta guía, `CLAUDE.md` preparado para trabajar entre dos y el servidor local dentro del repositorio. |
| 1-dic-2026 | [PR 17](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/17): gráfico **Largo / corto** de Posicionamiento rediseñado (separación entre barras, degradado, promedio de 4 semanas, recuadro en la semana actual y animación). Se recuperan el verde y el rojo del **tema claro**, que faltaban desde el 13-nov por un fragmento suelto de CSS; `scripts/dev/check-css.mjs` lo detecta antes de publicar. |
| 1-dic-2026 | [PR 18](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/18): **oro y plata** (XAUUSD y XAGUSD) en Posicionamiento, con el COT del informe desagregado de la CFTC (categoría Managed Money) y el mismo historial que las divisas. |
| 1-dic-2026 | [PR 19](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/19): la escala del gráfico **Índice COT** deja margen arriba y abajo (el índice toca 0 y 100 muy seguido y la línea quedaba pegada al borde). |
| 1-dic-2026 | [PR 20](https://github.com/tfxcapitalmx-cmyk/tfxbasket/pull/20): **los 35 instrumentos en las cinco secciones de Mercado**, con las mismas categorías. 10 pares más con precio (USDJPY, USDCHF, USDCAD, NZDUSD y 6 cruces) con historial desde 2003; COT de petróleo, US30, NAS100, SPX500 y VIX; Carry marca «No aplica» donde no hay diferencial de tasas; panel nuevo de volatilidad por instrumento. Se corrigieron las fechas y los cierres de las velas vivas de divisas (quedaban un día corridas en el horario de verano de Londres). |

El detalle de cada cambio está en `docs/changelog.md` y el porqué de cada decisión en `docs/decisions.md`. En GitHub, la pestaña *Pull requests* (filtro *Closed*) muestra cada entrega con su descripción y sus pruebas.

## 6. Cómo trabajar entre los dos

### 6.1 Lo que necesita el socio

1. **Cuenta de GitHub.** El propietario lo invita como colaborador con permiso de escritura: repositorio → *Settings* → *Collaborators* → *Add people*. El socio acepta la invitación que le llega por correo. (También se lo puede pedir a Claude dándole el usuario de GitHub del socio.)
2. **Claude con acceso a Claude Code**, en su propia cuenta: la app de escritorio de Claude (pestaña *Code*) o la línea de comandos.
3. **Git** y **GitHub CLI** (`gh`), con `gh auth login` hecho una vez. Claude los usa para ramas y PR.
4. **Node.js 20 o más reciente** para probar en la computadora.
5. Opcional: acceso a Cloudflare (miembro de la cuenta) solo si quiere ver las publicaciones; no hace falta para cambiar la terminal.

No necesita la clave de FRED, cron-job.org ni Netlify: todo eso ya corre solo.

### 6.2 Primer arranque

1. Clonar el repositorio:
   `git clone https://github.com/tfxcapitalmx-cmyk/tfxbasket.git`
2. Abrir la carpeta `tfxbasket` en Claude Code. Claude lee `CLAUDE.md` automáticamente; conviene pedirle al inicio: «Lee docs/guia-socio.md y dime qué entendiste del proyecto».
3. Probar la terminal en la computadora: `node scripts/dev/serve.mjs` y abrir http://localhost:8765. En la app de escritorio basta con pedirle a Claude que abra la vista previa «terminal-local» (`.claude/launch.json`). En local la página lee los datos de la copia de la computadora, no de GitHub.

### 6.3 Flujo de un cambio

1. **Traer lo último**: `git checkout main` y `git pull`. Los procesos automáticos suben datos a `main` varias veces al día.
2. **Pedir el cambio a Claude** con claridad: qué módulo, qué se ve hoy, qué se quiere ver. Claude crea una rama, edita, prueba en local y revisa los 14 módulos (si toca estilos, también corre `node scripts/dev/check-css.mjs` y revisa el tema claro).
3. **Pull request.** Claude abre un PR en GitHub con la descripción y lo que probó. Cloudflare publica una **vista previa** del PR (el enlace aparece en el PR) para verla antes de que llegue a producción.
4. **Revisión y fusión.** Por regla del proyecto, a `main` solo se llega con aprobación. Se fusiona desde GitHub (botón *Merge pull request*) o pidiéndoselo a Claude. Producción se actualiza en uno o dos minutos.
5. **Registro.** Cada cambio relevante se anota en `docs/changelog.md` (Claude lo hace como parte del PR).

### 6.4 Para no pisarse

- No trabajar los dos sobre el mismo módulo al mismo tiempo, sobre todo en `assets/app.js` y `assets/app.css`, que concentran casi todo.
- Ramas cortas: un PR por cambio, fusionado pronto. Si dos PR chocan, se fusiona uno y se le pide a Claude que actualice el otro.
- No editar a mano los JSON automáticos de `data/`; solo `manual.json` y `tv-config.json`.
- Avisarse cuando uno cambie algo de la captura manual o de la configuración.

### 6.5 Acuerdos que conviene definir entre los dos

- Quién aprueba los PR: ¿el otro socio siempre, o cada quien los suyos en cambios menores?
- Quién mantiene la captura manual (ver 7.1) y quién atiende los correos de fallos de GitHub.
- Si el repositorio sigue **público**: hoy cualquiera con el enlace puede ver el código, los datos y **los reportes subidos**. Hacerlo privado obliga a cambiar cómo la página lee los datos y reduce los minutos gratis de GitHub Actions; proteger solo la página con Cloudflare Access (gratis hasta 50 usuarios) es otra opción.
- Si la terminal sigue siendo de uso propio o se piensa abrir a clientes (eso exige licencias de datos, usuarios y pagos: «Etapa 4» del *roadmap*).

## 7. Mantenimiento manual

### 7.1 Captura manual (`data/manual.json`)

Datos con licencia que no se pueden descargar solos:

| Dato | Campo | Cuándo sale |
|---|---|---|
| ISM manufactura y sus componentes | `pmi`, `ism_componentes.manufactura` | 1.er día hábil del mes, 10:00 NY |
| ISM servicios y sus componentes | `nmi`, `ism_componentes.servicios` | 3.er día hábil del mes, 10:00 NY |
| Universidad de Michigan: sentimiento y expectativa de inflación | `umcsi`, `mich` (marcar `"preliminar": true` en la lectura preliminar) | Preliminar a mitad de mes, final a fin de mes |
| Conference Board: LEI y CEI (variación 6 meses) | `lei_6m`, `cei_6m` | Hacia la tercera semana del mes |
| Tasas de bancos centrales recién movidas | `tasas` | Solo si el BIS aún no publica una decisión |

Cómo editarla: abrir `data/manual.json` en GitHub → lápiz → cambiar `periodo` (AAAA-MM) y `valor` → *Commit changes*. El proceso del puntaje se lanza solo y en uno o dos minutos la terminal recalcula; si el dato es inválido falla sin publicar y llega un correo. También se le puede dar el dato a Claude para que lo cargue.

### 7.2 Otras tareas

- **Canales de TV**: `data/tv-config.json` (instrucciones dentro del archivo). Antes de agregar un canal hay que comprobar que tenga directo activo y que permita incrustarse.
- **Reportes**: botón «Subir reporte» en la sección Reportes (abre GitHub en `reports/entrada/`). Se clasifican solos en diarios, semanales o bancarios. Recordar que el repositorio es público.
- **Agregar un instrumento a Mercado**: va en `YAHOO` (`scripts/markets/core.mjs`) con su historial en `data/markets.json`, su mercado COT en `MARKETS` (`scripts/cot/core.mjs`) y su categoría en `app.js` (`MKCOMMOD` / `MKINDEX`); las cinco secciones lo toman solas. Conviene pedírselo a Claude.
- **Fechas del FOMC**: `scripts/calendar/fomc.json` cubre hasta marzo de 2027; agregar las de 2027 cuando la Fed las publique (a mediados de año). El vigilante avisa cuando quedan menos de 60 días.
- **Token de cron-job.org**: renovarlo antes de que venza (≈ un año desde noviembre de 2026; `docs/disparador-externo.md`). Si vence, los procesos siguen corriendo con los horarios de GitHub, solo que con horas de retraso.
- **Issue del vigilante**: si está abierto, dice exactamente qué dato se atrasó y qué hacer.

## 8. Estado actual, riesgos y pendientes

**Funcionando solo:** los 14 módulos; los procesos corren a diario y la página se refresca sola.

**Pendiente de captura manual al 29-nov-2026:** LEI y CEI (el último cargado es agosto), la lectura final de noviembre de la Universidad de Michigan, y el ISM de noviembre (sale el 1 y el 3 de diciembre). El *issue* del vigilante está abierto por eso.

**Riesgos conocidos:**
- **TV:** YouTube bloquea a los servidores de GitHub; el proceso lee la versión bloqueada de la página. Si YouTube cambia ese formato, Yahoo Finance, Fox Business, Reuters, Schwab y Negocios TV mostrarán «video no disponible» al cambiar de programa. La salida estable sería la API oficial de YouTube con una clave gratuita guardada como secreto. Bloomberg usa un video fijo de YouTube (`QB5BNdBFujE`): si Bloomberg lo cambia, se actualiza en `tv-config.json`.
- **Fuentes no oficiales:** Yahoo Finance y ForexFactory pueden cambiar o bloquear sin aviso; si pasa, la terminal conserva el último dato y el vigilante avisa.
- **Velas de divisas de Yahoo:** su fecha y su «cierre» tienen dos particularidades que `scripts/markets/yahoo.mjs` corrige (la vela se fecha a medianoche de Londres y el cierre de divisas viene del día anterior). El historial de los 10 pares agregados sale de ahí y se contrasta con los cruces guardados; si Yahoo cambia ese comportamiento hay que revisar ese archivo.
- **Repositorio público:** datos, código y reportes visibles para quien tenga el enlace.
- **Zoom al 85 %:** la interfaz se reduce con CSS zoom y Chart.js tiene un ajuste para eso; código nuevo que use la posición del ratón debe tenerlo en cuenta (está anotado en `CLAUDE.md`).

**Siguientes pasos posibles** (`docs/roadmap.md`): llevar los colores ámbar/azul y el glosario a todos los módulos; formato estándar para cada dato (valor, previo, revisado, fecha de publicación); cargar las velas solo al abrir un módulo de precios; Etapa 3, motor de interpretación macro; Etapa 4, preparación comercial.

## 9. Mapa de la documentación

| Archivo | Contenido |
|---|---|
| `CLAUDE.md` | Reglas permanentes y estructura; Claude lo lee siempre |
| `docs/guia-socio.md` | Esta guía |
| `docs/architecture.md` | Arquitectura y configuración del hosting |
| `docs/data-pipeline.md` | Cada proceso automático: fuentes, cálculo, validación y cómo probarlo |
| `docs/data-sources.md` | Fuentes, licencias y riesgos |
| `docs/decisions.md` | Decisiones tomadas y por qué |
| `docs/disparador-externo.md` | Configuración de cron-job.org |
| `docs/roadmap.md` | Etapas del proyecto |
| `docs/changelog.md` | Historial detallado de cambios |
| `reports/README.md` | Reglas de la biblioteca de reportes |

## 10. Glosario

| Término | Significado |
|---|---|
| Puntaje o compuesto | Promedio ponderado de 19 indicadores, de −2 (enfriamiento fuerte) a +2 (calentamiento fuerte); define el Sesgo TFX Macro |
| Líderes / coincidentes / rezagados | Indicadores que se adelantan, acompañan o siguen al ciclo económico |
| Nowcast | Pronóstico propio del próximo dato antes de que se publique |
| COT | Informe semanal de la CFTC con las posiciones en futuros por tipo de participante |
| Índice COT | Dónde está el posicionamiento actual dentro de su rango (0 = lo más vendido, 100 = lo más comprado) |
| Managed Money / Leveraged Funds | Los fondos especulativos (hedge funds y CTA) dentro del COT: Managed Money en el informe de materias primas (oro, plata, petróleo) y Leveraged Funds en el de futuros financieros (divisas, índices y VIX) |
| DoR | Distribución de retorno: niveles de stop y objetivo según percentiles históricos |
| ATRP | Rango verdadero promedio como porcentaje del precio; mide cuánto se mueve un instrumento |
| Carry | Diferencia de tasas entre dos monedas; dice si mantener la posición paga o cuesta swap |
| Simple / Pro | Dos niveles de lectura: lenguaje claro o todo el detalle numérico |
| PR (*pull request*) | Propuesta de cambio en GitHub que se revisa antes de llegar a producción |
| Vista previa | Copia temporal del sitio con los cambios de un PR, antes de fusionarlo |
