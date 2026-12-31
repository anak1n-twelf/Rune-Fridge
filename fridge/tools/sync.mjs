// node tools/sync.mjs [../bots]   (--check: changes nothing, fails when something is out of date)
// Brings the boards from the Bots plugin: the files as they are, and their texts with the ones in tools/words over them.
// Never edit the copies here: change them in Bots and run this again.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const bots = path.resolve(root, process.argv.slice(2).find((arg) => !arg.startsWith("--")) ?? "../bots");
const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const old = [];

function put(name, text) {
  const file = path.join(root, name);
  let now = null;
  try {
    now = read(file);
  } catch {
    // New.
  }
  if (now !== text) {
    old.push(name);
    if (!check) {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
  }
}

export const FILES = [...readdirSync(bots).filter((name) => /^dashboard(-\w+)?\.js$/.test(name)), "fields.js", "wallclock.js", "icons/grip.svg", "icons/dashboard.svg", "icons/fridge.svg", "icons/pin.svg", "icons/pin-filled.svg", "test/dashboard-model.test.js"];
FILES.forEach((name) => put(name, read(path.join(bots, name))));
for (const lang of ["en", "es"]) {
  const own = JSON.parse(read(path.join(root, "tools/words", lang + ".json")));
  const theirs = Object.entries(JSON.parse(read(path.join(bots, "locales", lang + ".json")))).filter(([key]) => key.startsWith("dashboard."));
  put("locales/" + lang + ".json", JSON.stringify({ ...Object.fromEntries(theirs), ...own }, null, 2) + "\n");
}
console.log(old.length === 0 ? "up to date" : (check ? "out of date: " : "written: ") + old.join(", "));
process.exitCode = check && old.length > 0 ? 1 : 0;
