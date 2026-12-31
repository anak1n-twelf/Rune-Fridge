<div align="center">

# Rune Fridge

**The things you want to see at a glance, stuck on one door. Any chat puts them there.**

[![Release](https://img.shields.io/github/v/release/anak1n-twelf/Rune-Fridge?label=release)](https://github.com/anak1n-twelf/Rune-Fridge/releases/latest)
[![Tests](https://github.com/anak1n-twelf/Rune-Fridge/actions/workflows/test.yml/badge.svg)](https://github.com/anak1n-twelf/Rune-Fridge/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![OpenCode Desktop](https://img.shields.io/badge/OpenCode%20Desktop-contract%201.22%2B-6f42c1)](#install)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-2ea44f)](#install)

[Quickstart](#quickstart) · [Examples](#what-to-ask-for) · [Feature tour](#feature-tour) · [Install](#install) · [Docs](#project-docs) · [Español](fridge/README.es.md)

</div>

![A chat asked for this month's sales, and the board beside it with the figures, a chart, tasks and a launch board](fridge/docs/images/hero.png)

## Quickstart

```sh
opencode plugin add github:anak1n-twelf/Rune-Fridge#main
```

1. Open OpenCode Desktop and confirm **Fridge** when it asks for its capabilities.
2. In any chat, write *"put my open pull requests on my fridge"*.
3. Press **Fridge** in the sidebar. The card is there. Drag it where you want it.

Fridge is a plugin for OpenCode Desktop (formerly OpenCode Rune). It gives your chats two tools, one to read your boards and
one to write on them. You get a page of cards that is always one click away, instead of an answer you have to scroll back to.

## What to ask for

| You write | You get |
| --- | --- |
| *"Put this month's sales on my fridge, from orders.csv."* | Figures with their change, and a chart. The card remembers the file, so its update button works later. |
| *"Make a board called Web with visits, most read pages and what is down."* | A new board with a donut, a ranking and a status list. |
| *"Add 'send the invoice' to my tasks."* | One more line. What you already ticked stays ticked. |
| *"I want a focus timer up there."* | A small page the chat programs for you. |
| *"Keep the Bitcoin price current, every half hour."* | Code that you read and allow once, and that then runs without a model. |

## Feature tour

The screenshots are the real plugin with sample data.

### 22 kinds of card

![A board with a donut, a ranking, a calendar of activity and a list of services](fridge/docs/images/web.png)

Figures, charts, tables, rankings, funnels, activity maps, gauges, progress, status, timelines, calendars, countdowns, boards
with columns, tasks, lists, text, notices, links, buttons and pictures. With the
[BetterUI](https://github.com/anak1n-twelf/rune-betterui) plugin, its components too. The full list is in the
[manual](fridge/README.md#the-cards).

### Boards you arrange

<img align="right" width="300" src="fridge/docs/images/menu.png" alt="The Fridge row in the sidebar with three boards below, and its menu">

Drag cards, resize them, rename them and sort them into boards. The boards are listed under **Fridge** in the sidebar; the
arrow folds the list. The menu makes a board, brings every card up to date, opens the page full or hides the row.

A board can be for one project only, and then it shows just there.

**Notes.** Any card can take the look of a paper note, from its menu. With its pin in it stays put on the grid; take the pin out
and leave it anywhere on the page.

**What is yours is kept.** When a chat updates a card, what you ticked, moved or renamed stays. Earlier versions and removed
cards can be brought back.

<br clear="right">

### Cards that update themselves

<p align="center"><img width="560" src="fridge/docs/images/review.png" alt="The review of a card's code: the site it talks to, and the three lines it runs"></p>

The chat writes a few lines of code. You see what it asks for (sites, files, commands, keys) and the code itself, and nothing
runs until you press **Allow**. If the chat changes a letter, you are asked again. It runs on your computer without a model,
while OpenCode is open. It needs Node.js 25 or later.

### Any page you can describe

A free card is a small web page the chat writes: a timer, a calculator, a map. It runs shut in, without access to your files,
your accounts or the rest of the app, and without internet until you allow the sites it names.

### Better with bots

![The same page with the Bots plugin: Mine, All bots and one page for each bot](fridge/docs/images/bots.png)

With the [Bots](https://github.com/anak1n-twelf/rune-bots) plugin there is still one Fridge: **Mine** has your boards, and
each bot has its page beside them. It needs a version of Bots with Fridge in it; with an older one, the two simply do not join.

## Install

```sh
opencode plugin add github:anak1n-twelf/Rune-Fridge#main
```

| You need | For |
| --- | --- |
| Windows, Linux or macOS, and OpenCode Desktop with plugin contract 1.22 or later | Everything |
| The **Side tabs** layout (**Settings › Preferences › Interface layout**) | The Fridge row of the sidebar. Without it, open Fridge from the side panel's **+** |
| Node.js 25 or later on PATH | Only the cards that update themselves |

**Updates.** With `#main`, OpenCode checks at startup and every 24 hours, installs the new version and reloads it. Without
`#main`, run `opencode plugin update`. Your boards live outside the package, so updates keep them.

**From a zip.** Each [release](https://github.com/anak1n-twelf/Rune-Fridge/releases/latest) has `fridge-<version>.zip`. Put its
`fridge` folder in the plugins folder (Windows: `%APPDATA%\rune-opencode\plugins\`; Linux:
`~/.local/share/rune-opencode/plugins/`) and reload in **Settings › Extensions › Plugins**. Use the package or the zip, not
both: the folder would run instead of the package.

**Turn it off or remove it.** Use the switch in **Settings › Extensions › Plugins**, or run
`opencode plugin remove github:anak1n-twelf/Rune-Fridge#main`.

### Install with an agent

Paste this in OpenCode, or in any agent with a shell:

```text
Install the Fridge plugin for OpenCode Desktop from https://github.com/anak1n-twelf/Rune-Fridge

1. If a "fridge" folder exists in the rune-opencode plugins folder (Windows: %APPDATA%\rune-opencode\plugins\fridge;
   Linux: ~/.local/share/rune-opencode/plugins/fridge), stop and tell me. Do not delete it.
2. Run: opencode plugin add github:anak1n-twelf/Rune-Fridge#main
   If opencode is not on PATH, use the CLI shipped with OpenCode Desktop.
3. Do not edit other plugins or config entries, and do not restart the app.
4. Tell me the installed version, and remind me to confirm Fridge when the app asks for its capabilities.

If anything fails, stop and show me the error.
```

## Project docs

- [Manual](fridge/README.md) ([Español](fridge/README.es.md)): every card, boards, updates and living with Bots.
- [Privacy](fridge/PRIVACY.md): what is stored, and what reaches a model or a site.
- [Security](SECURITY.md): how code and pages are shut in, and how to report a vulnerability.
- [Changelog](fridge/CHANGELOG.md): what changed in each version.
- [Contributing](CONTRIBUTING.md) and [Code of conduct](CODE_OF_CONDUCT.md).

## Development

Plain JavaScript, no build step and nothing to install. The plugin is in `fridge/`:

| Path | What it is |
| --- | --- |
| `init.js` · `words.js` | Sidebar, settings and tools · what the tools say |
| `dashboard.js` · `dashboard-model.js` | The boards · what a card may hold, and how a change is merged |
| `dashboard-view.js` · `dashboard-cards.js` · `dashboard-charts.js` | The page · each kind of card · the charts |
| `dashboard-apps.js` · `dashboard-code.js` | Free cards · the code that updates a card |

```sh
node dev/verify.mjs                    # package, manifest, syntax, texts, icons and links
node --test "fridge/test/*.test.js"    # the tests, no app needed (Node 25 or later runs them all)
```

The `dashboard*.js` files are shared with Bots. See [Contributing](CONTRIBUTING.md) before you change one.

## License

MIT. See [`LICENSE`](LICENSE). Fridge is an independent plugin and is not affiliated with the OpenCode project.
