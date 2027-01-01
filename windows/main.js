// The Windows app: the game's page in a window of its own, kept up to date from the "windows" release on GitHub.
import { app, BrowserWindow, dialog, Menu, protocol, shell } from "electron";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import updater from "electron-updater";

const HOME = "app://game/", HOUR = 3600_000;
// The save belongs to this address and this folder, so neither may ever change, even if the app's name does.
app.setPath("userData", join(app.getPath("appData"), "duel-campaign"));
protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

let win;
function open() {
  win = new BrowserWindow({ title: app.name, width: 1280, height: 800, minWidth: 360, minHeight: 500, show: false, backgroundColor: "#2a2e34", autoHideMenuBar: true, webPreferences: { spellcheck: false } });
  win.setMenuBarVisibility(false);
  win.maximize(); // also shows it
  win.on("page-title-updated", (e) => e.preventDefault()); // the page is called Last Draw; the window keeps the app's name
  const page = win.webContents;
  // Links open in the player's own browser, and nothing else ever loads in this window.
  const outside = (url) => { if (/^https:/.test(url)) shell.openExternal(url); };
  page.setWindowOpenHandler(({ url }) => { outside(url); return { action: "deny" }; });
  page.on("will-navigate", (e) => { if (!e.url.startsWith(HOME)) { e.preventDefault(); outside(e.url); } });
  // The page objects to being left during a duel. Without this the window would just not close.
  page.on("will-prevent-unload", (e) => {
    const leave = dialog.showMessageBoxSync(win, { type: "question", title: app.name, message: "Leave this duel?", detail: "The duel in progress will be lost.", buttons: ["Leave", "Keep playing"], defaultId: 1, cancelId: 1, noLink: true }) === 0;
    if (leave) e.preventDefault(); // overrules the page
  });
  // Where text is typed the page leaves the right click alone, for pasting.
  page.on("context-menu", (_, { isEditable }) => { if (isEditable) Menu.buildFromTemplate([{ role: "cut" }, { role: "copy" }, { role: "paste" }]).popup({ window: win }); });
  win.loadURL(HOME);
}

// Downloads a new version while the game is played. It is installed when the game is closed, so a duel is never interrupted.
function update() {
  updater.autoUpdater.checkForUpdatesAndNotify({ title: "A new version of YGO Classic is ready", body: "It will be installed when you close the game." })
    .catch(() => {}); // offline, or a version is just being published: the next check will do
}

if (!app.requestSingleInstanceLock()) app.quit(); // two windows would overwrite each other's save
else {
  app.on("second-instance", () => { if (win.isMinimized()) win.restore(); win.focus(); });
  app.on("window-all-closed", () => app.quit());
  app.setAppUserModelId("io.github.c-crescent.duel-campaign"); // notifications need it; the same as appId in electron-builder.yml
  // Never seen; it is what makes these keys work.
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: "View", submenu: [{ role: "togglefullscreen", accelerator: "F11" }, { role: "zoomIn" }, { role: "zoomOut" }, { role: "resetZoom" }] }]));
  app.whenReady().then(start); // Electron isn't ready until this file has run, so it can't be awaited here
}

async function start() {
  const game = await readFile(join(import.meta.dirname, "game/index.html"));
  protocol.handle("app", ({ url }) => (url === HOME ? new Response(game, { headers: { "content-type": "text/html; charset=utf-8" } }) : new Response(null, { status: 404 })));
  open();
  if (app.isPackaged) { update(); setInterval(update, HOUR); }
}
