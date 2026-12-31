// Fridge: boards of cards any chat can fill and the user arranges. The boards are the `dashboard*.js` files, which are
// those of the Bots plugin (tools/sync.mjs); this file gives them what they need without bots, lists the boards in the
// sidebar, and lends them to Bots when that is on, so the user has one Fridge with their boards and each bot's.
const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");
const createDashboard = require("./dashboard");
const M = require("./dashboard-model");
const Side = require("./dashboard-side");
const WORDS = require("./words");

const SIDEBAR = ["boards", "row", "off"];

module.exports = plugin.defineWindow((ctx) => {
  const i18n = ctx.GetService("I18n");
  const server = ctx.GetService("Server");
  const sessions = ctx.GetService("Sessions");
  const layout = ctx.GetService("Layout");
  const toast = ctx.GetService("Toast");
  const store = ctx.GetService("Store");
  const t = (key, args) => i18n.T(key, args);
  const log = (message) => console.warn("fridge: " + message);
  const prefs = store.Value("prefs", {});
  const never = ctx.CreateSignal(); // there are no bots here to change
  let disposed = false;
  ctx.Disposing.Connect(() => {
    disposed = true;
  });

  const fail = (error) => toast.Show({ title: t("fridge.failed"), description: String(error), variant: "error" });
  const sidebarMode = () => (SIDEBAR.includes(prefs.Get()?.sidebar) ? prefs.Get().sidebar : "boards");
  const setPref = (key, value) => prefs.Set({ ...prefs.Get(), [key]: value });

  // ---------------------------------------------------------------- the chat on screen

  const routed = () => sessions.Routed();
  const here = () => {
    const session = routed();
    return session == null ? null : { session: session.id, name: session.title || "OpenCode" };
  };
  /** A board lives beside a chat: without one on screen, the last one used comes back. Its id, or null. */
  async function anyChat() {
    const top = (list) => list.filter((session) => session.parentId == null).sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0))[0];
    const session = top(sessions.Open()) ?? top(sessions.List());
    if (session === undefined) {
      toast.Show({ title: t("fridge.noChat"), variant: "default" });
      return null;
    }
    ctx.GetService("Tabs").Open({ sessionId: session.id, focus: true });
    return session.id;
  }
  async function send(session, text) {
    const response = await server.RequestAsync("POST", "/api/session/" + server.EncodeUri(session) + "/prompt", { text });
    return response.ok ? null : String(response.error || String(response.status) + " " + String(response.text ?? "").slice(0, 200));
  }
  const busy = (session) => session != null && (session.busy === true || ["busy", "waiting-permission", "waiting-question"].includes(session.status));

  /** The Bots plugin while it shows these boards in its own page, or null. */
  let live = null;
  function bots() {
    try {
      const value = live !== null && live.State() === "active" ? live.Get() : null;
      return value?.version === 2 && value.on === true ? value : null;
    } catch {
      return null;
    }
  }

  const board = createDashboard({
    ctx, t, i18n, toast, sessions, layout, fail, here, anyChat, send, busy,
    deps: { server, log },
    words: WORDS, icon: "fridge", anyone: true, sidebar: true,
    getBots: () => ({}), isMain: () => false, botsChanged: never, openChat: async () => {},
    mode: () => "on", modeChanged: never,
    routedSession: () => routed()?.id ?? null,
    project: () => M.projectOf(routed()),
    disposed: () => disposed,
    guest: () => bots() !== null,
    showGuest: (tab) => bots()?.open(tab),
    elsewhere: (me) => (bots()?.isBot(me.session, sessions.Get(me.session)?.agent) === true ? "This chat is a bot's, and each bot has its own page in the user's Fridge: use bots_dashboard_write instead." : null),
  });
  const { changed } = board;
  prefs.Changed.Connect(() => changed.Fire());
  // Boards of one project come and go with the chat on screen.
  let project = M.projectOf(routed())?.id;
  sessions.RoutedChanged.Connect(() => {
    const now = M.projectOf(routed())?.id;
    if (now !== project) {
      project = now;
      changed.Fire();
    }
  });

  // ---------------------------------------------------------------- the Bots plugin

  // With Bots on there is one Fridge: its page shows these boards beside each bot's. They are lent, not given: they stay in
  // this plugin's store, and it goes on running and allowing them, so either plugin can go without taking anything away.
  try {
    const contracts = ctx.GetService("Contracts");
    const lent = (name) => {
      if (!Object.keys(board.kept).includes(name)) {
        throw new Error("no such value: " + String(name));
      }
      return board.kept[name];
    };
    // Any plugin may take the contract, so what comes through it never brings the user's yes to a card's code: only what
    // was allowed here, in this plugin's own window, stays allowed.
    const yes = new Set();
    const mark = (card) => card.id + "\n" + M.signature(card.update);
    const learn = () => board.cards().filter((card) => card.update !== undefined).forEach((card) => (card.approved === true ? yes.add(mark(card)) : yes.delete(mark(card))));
    const checked = (card) => (card?.approved === undefined || (M.plain(card.update) && yes.has(mark(card))) ? card : { ...card, approved: undefined });
    const write = (name, text) => {
      const value = lent(name);
      learn();
      if (name === "dashboard") {
        const doc = JSON.parse(text);
        value.Set(JSON.stringify({ ...doc, cards: doc.cards.map(checked) }));
      } else if (name === "dashboardPast") {
        value.Set(JSON.stringify(JSON.parse(text).map((item) => ({ ...item, card: checked(item.card) }))));
      } else {
        value.Set(String(text));
      }
    };
    const states = () => Object.fromEntries(board.cards().filter((card) => card.update !== undefined).map((card) => {
      const error = board.code.error(card.id);
      return [card.id, { busy: board.code.running(card.id), error: error?.text, node: error?.node }];
    }));
    // A signal of this plugin does not reach the other: the contract is given again when there is something new to read.
    let given = null;
    let said;
    let waiting = false;
    const tell = () => {
      waiting = false;
      const now = JSON.stringify([board.pictures.lent(), Object.values(board.kept).map((value) => value.Version()), states(), i18n.Locale()?.id]);
      if (now === said || disposed) {
        return;
      }
      said = now;
      given?.Withdraw();
      given = contracts.Provide("fridge", {
        version: 2, states, t,
        read: (name) => lent(name).Get(),
        write,
        run: (id) => { task.spawn(() => board.code.run(id)); },
        review: (id) => { board.review(id); },
        picture: (name) => (M.PICTURE.test(String(name)) ? board.pictures.lend(name) : "failed"),
        addPicture: (how, tab) => { task.spawn(() => board.addPicture(how === "file" ? "file" : "paste", String(tab ?? ""))); },
      });
    };
    const soon = () => {
      if (!waiting) {
        waiting = true;
        task.delay(0.02, tell);
      }
    };
    changed.Connect(soon);
    Object.values(board.kept).forEach((value) => value.Changed.Connect(soon));
    tell();
    live = contracts.Use("bots.dashboard");
    live.Changed.Connect(() => changed.Fire());
  } catch (error) {
    log("contracts: " + String(error));
  }

  // ---------------------------------------------------------------- the sidebar

  function hide() {
    const mode = sidebarMode();
    setPref("sidebar", "off");
    toast.Show({ title: t("dashboard.hidden"), description: t("dashboard.hidden.where"), variant: "default", actions: [{ label: t("dashboard.undo"), run: () => setPref("sidebar", mode) }] });
  }

  function sidebar() {
    const mode = sidebarMode();
    if (mode === "off" || bots() !== null) {
      return undefined; // Bots has it under the bots
    }
    return Side.draw({
      t, count: board.count(), menuKey: "fridge-menu", open: mode === "boards",
      items: board.boards().map((item) => ({ ...item, press: () => board.open(undefined, item.id) })),
      press: () => board.open(), fold: (open) => setPref("sidebar", open ? "boards" : "row"),
      service: () => ctx.GetService("Menu"), waiting: board.waiting, update: () => board.update(), addTitle: t("dashboard.newTab"), hide,
      add: async () => {
        await board.open();
        await task.wait(0.4); // the panel has to be there to take the name
        board.add();
      },
      full: () => board.full(),
    });
  }

  // ---------------------------------------------------------------- what the app is given

  board.TOOLS.forEach((spec) => ctx.AddMcpTool(spec));
  ctx.AddPanel(board.panel);
  board.dialogs.forEach((spec) => ctx.AddDialog(spec));
  try {
    ctx.AddSlot({ id: "stage", at: "composer.before", order: 12, render: () => board.stage() });
  } catch {
    // Without this slot a free card is only tried out while its board is open.
  }
  // An empty section still takes room in the sidebar: while there is nothing to show there is none.
  let section = null;
  const place = () => {
    const wanted = !disposed && sidebarMode() !== "off" && bots() === null;
    if (wanted && section === null) {
      section = ctx.AddSlot({ id: "sidebar", at: "sidebar.section", order: 11, render: (view) => view.Memo("fridge", [board.version(), prefs.Version(), i18n.Locale()?.id ?? ""].join("|"), sidebar) });
    } else if (!wanted && section !== null) {
      section.Withdraw();
      section = null;
    }
  };
  changed.Connect(place);
  place();
  ctx.AddCommand({
    id: "open", title: t("dashboard.command"), description: t("dashboard.description"),
    keywords: "fridge boards cards dashboard nevera tableros tarjetas panel", hidden: () => bots() !== null, run: () => board.open(),
  });
  ctx.AddSettingsPage({
    id: "fridge", title: t("dashboard.title"), description: t("dashboard.description"), icon: "fridge",
    entries: [
      { id: "sidebar", title: t("fridge.sidebar"), keywords: "hide boards ocultar tableros barra lateral" },
    ],
    render: () => {
      changed.Version();
      const mode = sidebarMode();
      if (bots() !== null) {
        return ui.settingsList({}, [ui.settingsRow({ id: "sidebar", title: t("fridge.sidebar"), description: t("fridge.sidebar.bots") })]);
      }
      return ui.settingsList({}, [
        ui.settingsRow({ id: "sidebar", title: t("fridge.sidebar"), description: t("fridge.sidebar.about") }, ui.select({
          key: "sidebar", value: mode, options: SIDEBAR.map((id) => ({ value: id, label: t("fridge.sidebar." + id) })), onChange: (event) => setPref("sidebar", event.value ?? "boards"),
        })),
      ]);
    },
  });
});
