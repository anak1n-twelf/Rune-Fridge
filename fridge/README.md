# Fridge

[Español](README.es.md)

Boards of cards you see at a glance, inside [OpenCode Desktop](https://github.com/anomalyco/opencode). Tell any chat *"put
this month's sales on my fridge"* and the card is there. You move it, resize it and sort it into boards.

## What it does

- **Any chat fills it.** No bots and no setup: the model gets two tools, `fridge_read` and `fridge_write`. The full guide is
  read only when a board is being made, so chats that never use Fridge do not pay for it.
- **Several boards.** Make one with **+**, or let the chat make it by naming it. Rename them, move them, keep one only for
  the project you are in, or take it off the sidebar.
- **Notes:** any card can have the look of a paper note. With its pin in it stays put, like the rest; without it you leave it anywhere on the page.
- **22 kinds of card:** pictures, numbers, charts, tables, to-dos, calendars, boards with columns, timelines, gauges and more. With the
  BetterUI plugin, its components too. For anything else the chat programs a small page (`app`).
- **Cards that update themselves.** The chat writes the code, you read it and allow it once, and it runs without a model
  while OpenCode is open. Needs Node.js 25 or newer, only for these cards.
- **Yours stays yours.** What you tick, move or rename is kept when a chat updates the card. Earlier versions and removed
  cards can be brought back.

Open it from the sidebar, the side panel's **+**, or the **Open Fridge** command. In the sidebar, the arrow shows or folds the list
of your boards, and the dots make a board, bring every card up to date, open the page full or hide the row.

## The cards

You never have to name a type: say what you want to see and the chat picks one. These are the ones it has.

| Card | For |
| --- | --- |
| `number` | One figure that matters, with its change and trend |
| `stats` | Two to six figures that are read together |
| `chart` | Columns, line, bars, area or donut |
| `table` | Exact values with several fields each |
| `ranking` | The best or the most, in order |
| `funnel` | How many are left after each step |
| `heatmap` | Activity by day, or when in the week something happens |
| `gauge` | One level against its limits: disk, budget, quota |
| `progress` | How far several goals are |
| `status` | What works and what does not: services, builds, accounts |
| `timeline` | A plan, a roadmap or what happened, in order |
| `calendar` | Things with a date, over a month |
| `countdown` | Time left until one moment |
| `board` | Work by stage, in columns |
| `todo` | Things you tick off |
| `list` | Short points or news you only read |
| `text` | An explanation or a summary |
| `callout` | The one thing to know today: a warning, an insight, a quote |
| `image` | A picture or a screenshot. The card keeps a copy |
| `links` | Places you go to often |
| `buttons` | Requests you repeat to the chat |
| `app` | Anything else: the chat programs a small page |

## With the Bots plugin

[Bots](https://github.com/anak1n-twelf/rune-bots) has these same boards built in, one page for each bot, from the version after
0.22.0. You need only one of the two. With both there is still one Fridge, under your bots: **General** has your boards, and each bot has its own Fridge
beside it. Each plugin keeps its own cards, so nothing is lost when you remove either.

## Good to know

- A card remembers the chat that last wrote it. Its update button writes to that chat, or to the one on screen when that one
  is gone. That is a normal turn and uses your model.
- OpenCode only runs plugin tools in chats that have a tab.

## For developers

The boards are the `dashboard*.js` files of Bots, copied as they are. Do not edit them here: change them in Bots and run
`node tools/sync.mjs`. Their texts are Bots' too, with the ones in `tools/words/` over them.

| File | What it does |
| --- | --- |
| `init.js` | Sidebar, settings, the chat on screen, and lending the boards to Bots |
| `words.js` | What the tools are called and say |
| `dashboard*.js`, `fields.js`, `wallclock.js`, `locales/` | The boards, from Bots |
| `tools/sync.mjs` | Brings those files; `--check` says if they are out of date |

Tests: `node --test "test/*.test.js"`. The ones that run a card's code need Node.js 25 or later.

See [PRIVACY.md](PRIVACY.md) for what is stored and sent. MIT licence.
