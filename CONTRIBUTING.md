# Contributing

Fridge is licensed under the MIT License in `LICENSE`. By submitting a contribution you agree that it may be distributed under
that license, and that you have the rights needed to submit it.

## Changes

- Keep the diff small.
- Run both checks from the root of the repository before you open a pull request. CI runs them on Windows, Linux and macOS:

  ```sh
  node dev/verify.mjs
  node --test "fridge/test/*.test.js"
  ```

- Load the plugin and look at the app after any visual change. The side panel is often narrow: try it at about 400 points.
- Every text goes in English and Spanish.
- Do not commit session ids, real cards, credentials or personal paths.

## The files shared with Bots

`dashboard*.js`, `fields.js`, `wallclock.js`, `locales/` and `test/dashboard-model.test.js` come from
[rune-bots](https://github.com/anak1n-twelf/rune-bots), where the same boards live. A change made here would be lost at the next
sync, so make it there and bring it:

```sh
node fridge/tools/sync.mjs path/to/rune-bots/bots
```

`--check` says if something is out of date without writing. The texts that differ are in `fridge/tools/words/`; `init.js`,
`words.js` and the other tests belong to Fridge. If you only have this repository, open the pull request here and say so: a
maintainer will carry it over.

## Reports

Use the issue templates for bugs and ideas. Report vulnerabilities as described in `SECURITY.md`.
