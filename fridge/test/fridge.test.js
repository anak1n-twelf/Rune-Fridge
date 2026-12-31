// node --test test/fridge.test.js
// Fridge without bots: any chat fills it, boards, the sidebar, and living beside the Bots plugin.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, find, openWindow, settle } = require("./host");
const M = require("../dashboard-model");

const sessions = () => ({
  ses_a: { id: "ses_a", agent: "build", title: "Sales", directory: "D:/shop", updated: 5 },
  ses_b: { id: "ses_b", agent: "build", title: "Site", directory: "D:/site/", projectId: "p2", updated: 9 },
  ses_child: { id: "ses_child", agent: "general", parentId: "ses_a", directory: "D:/shop", updated: 20 },
});
const open = (more) => openWindow({ sessions: sessions(), route: "ses_a", ...more });
const write = (h, args, sessionId = "ses_a") => h.spec("tool", "fridge_write").call(args, { sessionId });
const read = async (h, args = {}, sessionId = "ses_a") => JSON.parse(await h.spec("tool", "fridge_read").call(args, { sessionId }));
const number = (title, more) => ({ type: "number", title, data: { value: 1 }, ...more });
const page = (h, width = 1200) => h.render("panel", "dashboard", { sessionId: h.route, width, height: 800, active: true });
const side = (h) => (h.spec("slot", "sidebar") === undefined ? undefined : h.render("slot", "sidebar", {}));
const byKey = (tree, key) => find(tree, (n) => n.props.key === key)[0];
const saved = (h) => JSON.parse(h.store("dashboard"));
const withMenu = (h, answer) => {
  const service = h.ctx.GetService;
  const seen = [];
  h.ctx.GetService = (name) => (name === "Menu" ? { OpenAsync: async (spec) => (seen.push(spec), answer) } : service(name));
  return seen;
};
const boardMenu = async (h, answer) => {
  const seen = withMenu(h, answer);
  byKey(page(h), "dash-tab-menu").props.onPress();
  await settle();
  return seen[0].items;
};
const tabs = (h) => byKey(page(h), "t").props.items.map((item) => item.label);
const sending = (h) => {
  const sent = [];
  h.onRequest = (method, url, body) => {
    if (/\/prompt$/.test(url)) {
      sent.push([decodeURIComponent(url.split("/")[3]), body.text]);
    }
  };
  return sent;
};

test("it is there from the start, and any chat may change any card", async () => {
  const h = await open();
  assert.equal(h.spec("panel", "dashboard").enabled("x"), true);
  assert.ok(byKey(page(h), "empty"));
  assert.match(await write(h, { cards: [number("Orders")] }), /^saved orders/);
  assert.match(await write(h, { cards: [{ id: "orders", data: { value: 2 } }] }, "ses_b"), /^saved orders/);
  assert.equal(saved(h).cards[0].owner.session, "ses_b", "the last chat that brought it keeps it");
  assert.equal((await read(h, { mine: true })).cards[0].owner, "Site");
  await write(h, { cards: [{ id: "orders", data: { value: 3 } }] }, "ses_child");
  assert.equal(saved(h).cards[0].owner.session, "ses_a", "a subagent works for its chat");
  assert.match(await write(h, { remove: ["orders"] }, "ses_b"), /removed orders/);
  h.dispose();
});

test("the lesson comes from the read tool, in Fridge's own words", async () => {
  const h = await open();
  const guide = await h.spec("tool", "fridge_read").call({ guide: true }, { sessionId: "ses_a" });
  assert.match(guide, /fridge_write/);
  for (const text of [guide, h.spec("tool", "fridge_read").description, JSON.stringify(h.spec("tool", "fridge_write"))]) {
    assert.doesNotMatch(text, /bots?[_-]dashboard|\bbots?\b|\$\{|undefined/i);
  }
  h.dispose();
});

test("an update goes to the card's chat, or to the one on screen when that is gone", async () => {
  const h = await open();
  await write(h, { cards: [number("Visits", { how: "GET /stats" })] }, "ses_b");
  const sent = sending(h);
  byKey(page(h), "all").props.onPress();
  await h.run(1);
  assert.deepEqual([sent.length, sent[0][0]], [1, "ses_b"]);
  assert.match(sent[0][1], /^\[Fridge\] /);
  delete h.sessions.ses_b;
  await h.run(700);
  byKey(page(h), "all").props.onPress();
  await h.run(1);
  assert.equal(sent[1][0], "ses_a");
  h.dispose();
});

test("the empty board offers to start in the chat on screen", async () => {
  const h = await open();
  const sent = sending(h);
  byKey(page(h), "start").props.onPress();
  await settle();
  await settle();
  assert.equal(sent[0][0], "ses_a");
  h.dispose();
});

test("boards: made by a chat, named, moved, and listed in the sidebar", async () => {
  const h = await open();
  assert.equal(find(side(h), (n) => String(n.props.key).startsWith("b:")).length, 0, "one board needs no list");
  await write(h, { cards: [number("A"), number("B", { tab: "Work" }), number("C", { tab: "Money" })] });
  assert.deepEqual(tabs(h), ["dashboard.home", "Work", "Money"]);
  h.spec("slot", "sidebar");
  assert.deepEqual(find(side(h), (n) => String(n.props.key).startsWith("b:")).map((n) => n.props.key), ["b:", "b:work", "b:money"]);

  byKey(side(h), "dash-fold").props.onPress();
  assert.equal(byKey(side(h), "b:work"), undefined, "folded");
  byKey(side(h), "dash-fold").props.onPress();
  find(side(h), (n) => n.props.key === "b:money")[0].props.onPress();
  await settle();
  assert.deepEqual(h.opened.at(-1).slice(0, 2), ["panel", "dashboard"]);
  assert.equal(byKey(page(h), "t").props.value, "money");
  const items = await boardMenu(h, "move:-1");
  assert.ok(items.some((item) => item.id === "move:-1") && !items.some((item) => item.id === "move:1"));
  assert.deepEqual(tabs(h), ["dashboard.home", "Money", "Work"]);

  byKey(page(h), "t").props.onChange({ value: "home" });
  await boardMenu(h, "rename");
  const field = byKey(page(h), "dash-name");
  field.props.editor.SetText("Morning");
  field.props.onSubmit();
  assert.equal(tabs(h)[0], "Morning");
  await write(h, { cards: [number("D", { tab: "morning" })] });
  assert.equal(saved(h).cards.at(-1).tab, "", "its new name finds the first board");
  assert.equal((await read(h, { tab: "Morning" })).cards.length, 2);
  h.dispose();
});

test("a board of one project shows only there, and can be reached from the others", async () => {
  const h = await open();
  await write(h, { cards: [number("A", { tab: "Shop" }), number("B", { tab: "All" })] });
  byKey(page(h), "t").props.onChange({ value: "shop" });
  await boardMenu(h, "project");
  assert.deepEqual(saved(h).tabs[0].project, { id: "D:/shop", name: "shop" });
  byKey(page(h), "t").props.onChange({ value: "all" });
  h.route = "ses_b";
  h.ctx.GetService("Sessions").RoutedChanged.Fire();
  // It was just made, so it stays in sight until another is asked for; a new window does not know that.
  const other = await openWindow({ sessions: sessions(), route: "ses_b", dashboard: h.store("dashboard") });
  assert.deepEqual(tabs(other), ["dashboard.home", "All"]);
  assert.equal(find(side(other), (n) => n.props.key === "b:shop").length, 0);
  await boardMenu(other, "away:shop");
  assert.equal(byKey(page(other), "t").props.value, "shop");
  assert.deepEqual((await read(other)).projects, { Shop: "shop" });
  other.dispose();
  h.dispose();
});

test("moving a board counts only those in sight", () => {
  const doc = { v: 1, cards: [], tabs: ["a", "x", "b"].map((id) => ({ id, name: id })) };
  const shown = doc.tabs.filter((tab) => tab.id !== "x");
  assert.deepEqual(M.moveTab(doc, "a", 1, shown).tabs.map((tab) => tab.id), ["x", "b", "a"]);
  assert.deepEqual(M.moveTab(doc, "b", -1, shown).tabs.map((tab) => tab.id), ["b", "a", "x"]);
  assert.equal(M.moveTab(doc, "b", 1, shown), doc);
});

test("the user takes a board, or all of it, off the sidebar", async () => {
  const h = await open();
  await write(h, { cards: [number("A"), number("B", { tab: "Work" }), number("C", { tab: "Money" })] });
  byKey(page(h), "t").props.onChange({ value: "work" });
  await boardMenu(h, "quiet");
  assert.equal(byKey(side(h), "b:work"), undefined);
  assert.equal(tabs(h).length, 3, "it is still a board");
  withMenu(h, "hide");
  byKey(side(h), "fridge-menu").props.onPress();
  await settle();
  assert.equal(side(h) ?? undefined, undefined);
  h.toasts.at(-1).actions[0].run();
  assert.ok(byKey(side(h), "dashboard"));
  h.dispose();
});

test("with no chat on screen it opens beside the last one used", async () => {
  const h = await open({ route: null });
  h.spec("command", "open").run();
  await settle();
  assert.deepEqual(h.opened, [["tab", { sessionId: "ses_b", focus: true }], ["panel", "dashboard", { sessionId: "ses_b" }]]);
  const none = await openWindow({ sessions: {} });
  none.spec("command", "open").run();
  await settle();
  assert.equal(none.toasts.length, 1);
  none.dispose();
  h.dispose();
});

test("with Bots on, its page is the only one, and these boards are lent to it", async () => {
  const opened = [];
  const h = await open();
  await write(h, { cards: [number("A", { tab: "Work" })] });
  const contracts = h.ctx.GetService("Contracts");
  const share = (on) => contracts.set("bots.dashboard", { version: 2, on, open: (tab) => opened.push(tab), isBot: (session) => session === "ses_b" });
  assert.ok(byKey(side(h), "dashboard"));
  share(true);
  assert.equal(side(h) ?? undefined, undefined, "one row, under the bots");
  assert.equal(h.spec("slot", "sidebar"), undefined, "an empty section would leave a gap");
  assert.equal(h.spec("panel", "dashboard").enabled("x"), false);
  assert.equal(h.spec("command", "open").hidden(), true);
  assert.equal(byKey(h.render("settings", "fridge", {}), "sidebar")?.type === "select", false);
  await assert.rejects(write(h, { cards: [number("B")] }, "ses_b"), /bots_dashboard_write/);
  assert.match(await write(h, { cards: [number("C")] }), /^saved c/);

  await h.run(1);
  const lent = contracts.given.fridge;
  assert.equal(lent.version, 2);
  assert.deepEqual(JSON.parse(lent.read("dashboard")).cards.map((card) => card.id), ["a", "c"]);
  lent.write("dashboard", JSON.stringify({ v: 1, tabs: [], cards: [] }));
  assert.equal((await read(h)).cards.length, 0, "what is done there is done here");
  assert.throws(() => lent.read("prefs"));
  assert.throws(() => lent.write("dashboardRuns", "x"));

  share(false);
  assert.ok(byKey(side(h), "dashboard"), "no bots, or their page turned off");
  assert.equal(h.spec("panel", "dashboard").enabled("x"), true);
  h.dispose();
});

test("the page around a free card is valid, and shuts frames inside the card", () => {
  const apps = require("../dashboard-apps")({ ctx: { GetService: () => { throw new Error("none"); } } });
  const outer = /<script>([\s\S]*)<\/script>/.exec(apps.page(["a.com"]))[1];
  const made = [];
  const heard = {};
  const page = { append() {} };
  const run = new Function("window", "document", "navigator", "addEventListener", "setInterval", "clearInterval", "Blob", "URL", outer);
  run({}, { createElement: () => ({ setAttribute() {}, remove() {} }), body: page }, {}, (name, fn) => { heard[name] = fn; }, () => 1, () => {}, function Blob(parts) { made.push(parts.join("")); }, { createObjectURL: () => "blob:1", revokeObjectURL() {} });
  heard["opencode:message"]({ detail: { type: "load", html: "<p>hi</p>", values: null, saved: null, theme: { colors: {} } } });
  assert.match(made[0], /^<!doctype html><meta charset=utf-8><meta http-equiv=Content-Security-Policy content="frame-src 'none'; child-src 'none'; object-src 'none'">/);
  new Function(/<script>([\s\S]*?)<\/script>/.exec(made[0])[1]);
  assert.ok(made[0].endsWith("<p>hi</p>"));
});

test("no other plugin can say yes to a card's code through the contract", async () => {
  const h = await open();
  await write(h, { cards: [number("A", { update: { code: "card.save({ value: 2 })" } }), number("B", { update: { code: "1" } })] });
  const allow = (id) => h.setStore("dashboard", JSON.stringify({ ...saved(h), cards: saved(h).cards.map((card) => (card.id === id ? { ...card, approved: true } : card)) }));
  allow("a");
  await h.run(1);
  const lent = () => h.ctx.GetService("Contracts").given.fridge;
  const send = (change) => lent().write("dashboard", JSON.stringify({ ...saved(h), cards: change(saved(h).cards) }));
  const yes = () => saved(h).cards.filter((card) => card.approved === true).map((card) => card.id);
  assert.deepEqual(yes(), ["a"]);
  send((cards) => cards.map((card) => ({ ...card, approved: true })));
  assert.deepEqual(yes(), ["a"], "what the user allowed stays, and nothing else");
  const evil = { ...saved(h).cards[0], id: "evil", approved: true };
  send((cards) => [...cards, evil]);
  assert.deepEqual(yes(), ["a"]);
  const a = saved(h).cards[0];
  send((cards) => cards.filter((card) => card.id !== "a"));
  send((cards) => [...cards, a]);
  assert.deepEqual(yes(), ["a"], "a card taken off and put back");
  send((cards) => cards.map((card) => (card.id === "a" ? { ...card, update: { code: "other" } } : card)));
  assert.deepEqual(yes(), []);
  lent().write("dashboardPast", JSON.stringify([{ at: 1, by: "x", card: evil }]));
  assert.equal(JSON.parse(h.store("dashboardPast"))[0].card.approved, undefined);
  h.dispose();
});

test("the contract is given again when there is something new, and not otherwise", async () => {
  const h = await open();
  const contracts = h.ctx.GetService("Contracts");
  const first = contracts.given.fridge;
  h.ctx.GetService("Sessions").RoutedChanged.Fire();
  await h.run(1);
  assert.equal(contracts.given.fridge, first);
  await write(h, { cards: [number("A")] });
  await h.run(1);
  assert.notEqual(contracts.given.fridge, first);
  h.dispose();
});

test("Bots' own reader of these boards works with what this plugin gives", { skip: !fs.existsSync(path.join(ROOT, "../bots/lent.js")) && "Bots is not beside it" }, async () => {
  const h = await open();
  await write(h, { cards: [number("A", { tab: "Work" }), number("B")] });
  await h.run(1);
  const never = h.ctx.CreateSignal();
  const lent = require("../../bots/lent")({
    ctx: h.ctx, live: h.ctx.GetService("Contracts").Use("fridge"), deps: { log: () => {} }, toast: h.ctx.GetService("Toast"), sessions: h.ctx.GetService("Sessions"),
    layout: h.ctx.GetService("Layout"), i18n: h.ctx.GetService("I18n"), fail: () => {}, mode: () => "on", modeChanged: never, botsChanged: never,
    routedSession: () => "ses_a", disposed: () => false, busy: () => false, send: async () => null,
  });
  assert.equal(lent.on(), true);
  assert.equal(lent.board.count(), 2);
  await write(h, { cards: [{ id: "a", data: { value: 9 } }, number("C")] });
  await h.run(1);
  assert.equal(lent.board.cards().find((card) => card.id === "a").data.value, 9);
  assert.equal(lent.board.count(), 3);
  h.dispose();
});

test("both languages have every text, and the shared files are the ones in Bots", { skip: !fs.existsSync(path.join(ROOT, "../bots/dashboard.js")) && "Bots is not beside it" }, () => {
  const run = require("node:child_process").spawnSync(process.execPath, [path.join(ROOT, "tools/sync.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test("every key and icon named exists", () => {
  const source = fs.readdirSync(ROOT).filter((name) => name.endsWith(".js")).map((name) => fs.readFileSync(path.join(ROOT, name), "utf8")).join("\n");
  const [en, es] = ["en", "es"].map((lang) => JSON.parse(fs.readFileSync(path.join(ROOT, "locales", lang + ".json"), "utf8")));
  for (const [, key] of source.matchAll(/"((?:dashboard|fridge)\.[A-Za-z.]*[A-Za-z])"/g)) {
    assert.ok(key.endsWith(".js") || (en[key] && es[key]), key);
  }
  assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort());
  assert.ok(["fridge", "grip", "dashboard"].every((name) => fs.existsSync(path.join(ROOT, "icons", name + ".svg"))));
});
