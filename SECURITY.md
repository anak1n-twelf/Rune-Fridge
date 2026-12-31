# Security

Fridge runs inside OpenCode Desktop, on your computer, with your user's privileges. What a model writes on a board is treated as
untrusted. Two kinds of card can hold something that runs, and each has its own fence.

## Free cards (`app`)

A web page written by a chat. It runs in a sandboxed frame without an origin, inside a page of Fridge whose content policy
blocks every connection until you press **Allow** for the sites the card names. It cannot reach the app, your files or your
accounts. It can write to a chat or open a link only right after you press something in it.

## Code that updates a card (`update`)

JavaScript written by a chat, run by Node.js on your computer.

- Nothing runs before you press **Allow** in a window that shows the whole code and everything it asks for. The approval is
  for that exact text and those exact permissions: any change needs a new one.
- Node starts with its permission system on. The code reads only the files and folders you allowed. It cannot write, start
  programs, open connections or see your environment variables. Modules that system does not cover, such as `node:sqlite`, are
  blocked too.
- It asks Fridge for web requests, only over https and to the sites on its list, and for commands, only the ones on its list,
  whole. An allowed command runs with your own permissions.
- Keys are kept in your system's keyring. The code writes `{{NAME}}`, and Fridge puts the key in only for its site.

The limits you should know:

- Node's documentation says its permission system is not a guarantee against hostile code. Read the code before you allow it.
- If an allowed site redirects a request, the app follows it.
- A site you allow receives whatever the code or the page sends it.
- Fridge lends its boards to Bots through a contract of the app, and any other plugin you turn on can take it: it can read and
  change your cards, or run again code you already allowed. It cannot allow code: that yes is only given in Fridge's own window.

## Reporting a vulnerability

Report it in private with a [GitHub Security Advisory](https://github.com/anak1n-twelf/Rune-Fridge/security/advisories/new).
Please do not open a public issue for a problem that is not fixed. We will answer within 7 days.

Include the plugin version, the OpenCode version and a small way to reproduce it. Do not include real cards, transcripts or
credentials.
