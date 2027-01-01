# Fridge

[English](README.md)

Tableros de tarjetas para ver todo de un vistazo, dentro de [OpenCode Desktop](https://github.com/anomalyco/opencode). Dile a
cualquier chat *«pon las ventas de este mes en mi fridge»* y ahí está la tarjeta. Tú la mueves, cambias su tamaño y la
ordenas en tableros.

## Qué hace

- **Lo llena cualquier chat.** Sin bots y sin preparar nada: el modelo recibe dos herramientas, `fridge_read` y
  `fridge_write`. La guía completa solo se lee al hacer un tablero, así que los chats que no usan Fridge no la pagan.
- **Varios tableros.** Crea uno con **+**, o deja que el chat lo cree al nombrarlo. Cámbiales el nombre, muévelos, deja uno
  solo para el proyecto en el que estás o quítalo de la barra lateral.
- **Notas:** cualquier tarjeta puede verse como una nota de papel. Con el pin puesto se queda fija, como las demás; sin él la dejas en cualquier sitio de la página.
- **22 tipos de tarjeta:** imágenes, cifras, gráficos, tablas, tareas, calendarios, tableros con columnas, cronologías, medidores y
  más. Con el plugin BetterUI, también sus componentes. Para lo demás, el chat programa una página pequeña (`app`).
- **Tarjetas que se actualizan solas.** El chat escribe el código, tú lo lees y lo permites una vez, y se ejecuta sin modelo
  mientras OpenCode está abierto. Necesita Node.js 25 o más nuevo, solo para estas tarjetas.
- **Lo tuyo se respeta.** Lo que marcas, mueves o renombras se mantiene cuando un chat actualiza la tarjeta. Puedes recuperar
  versiones anteriores y tarjetas quitadas.

Ábrelo desde la barra lateral, el **+** del panel o el comando **Abrir Fridge**. En la barra, la flecha muestra o recoge la lista
de tus tableros, y los puntos crean un tablero, actualizan todas las tarjetas, abren la página completa u ocultan la fila.

## Las tarjetas

No hace falta que nombres ningún tipo: di qué quieres ver y el chat elige. Estos son los que tiene.

| Tarjeta | Para |
| --- | --- |
| `number` | Una cifra que importa, con su cambio y su tendencia |
| `stats` | De dos a seis cifras que se leen juntas |
| `chart` | Columnas, línea, barras, área o anillo |
| `table` | Valores exactos con varios campos |
| `ranking` | Lo mejor o lo más, en orden |
| `funnel` | Cuántos quedan tras cada paso |
| `heatmap` | Actividad por día, o en qué momento de la semana pasa algo |
| `gauge` | Un nivel frente a su límite: disco, presupuesto, cuota |
| `progress` | Cuánto llevan varios objetivos |
| `status` | Qué funciona y qué no: servicios, compilaciones, cuentas |
| `timeline` | Un plan o lo que pasó, en orden |
| `calendar` | Cosas con fecha, en un mes |
| `countdown` | El tiempo que falta para un momento |
| `board` | Trabajo por fases, en columnas |
| `todo` | Cosas que tú marcas |
| `list` | Puntos cortos o noticias que solo lees |
| `text` | Una explicación o un resumen |
| `callout` | Lo único que hay que saber hoy |
| `image` | Una foto o una captura. La tarjeta guarda una copia |
| `links` | Sitios a los que vas a menudo |
| `buttons` | Peticiones que repites al chat |
| `app` | Cualquier otra cosa: el chat programa una página pequeña |

## Con el plugin Bots

[Bots](https://github.com/anak1n-twelf/rune-bots) trae estos mismos tableros, con una página para cada bot, desde la versión
siguiente a la 0.22.0. Solo necesitas uno de los dos. Con ambos sigue habiendo un solo Fridge, debajo de tus bots: en **General** están tus tableros, y al lado
la Fridge de cada bot. Cada plugin guarda sus propias tarjetas, así que no se pierde nada al quitar cualquiera.

## Conviene saber

- Una tarjeta recuerda el último chat que la escribió. Su botón de actualizar escribe a ese chat, o al que tengas en pantalla
  si aquel ya no está. Es un turno normal y usa tu modelo.
- OpenCode solo ejecuta herramientas de plugins en chats que tienen una pestaña.

## Para desarrollar

Los tableros son los archivos `dashboard*.js` de Bots, copiados tal cual. No los cambies aquí: hazlo en Bots y ejecuta
`node tools/sync.mjs`. Sus textos también son los de Bots, con los de `tools/words/` por encima.

| Archivo | Qué hace |
| --- | --- |
| `init.js` | Barra lateral, ajustes, el chat en pantalla y prestar los tableros a Bots |
| `words.js` | Cómo se llaman las herramientas y qué dicen |
| `dashboard*.js`, `fields.js`, `wallclock.js`, `locales/` | Los tableros, de Bots |
| `tools/sync.mjs` | Trae esos archivos; con `--check` dice si están atrasados |

Pruebas: `node --test "test/*.test.js"`. Las que ejecutan el código de una tarjeta necesitan Node.js 25 o más nuevo.

En [PRIVACY.md](PRIVACY.md) está lo que se guarda y se envía (en inglés). Licencia MIT.
