import assert from "node:assert/strict";
import test from "node:test";
import { initializePopup, loadLiveSites } from "./popup.js";

function fixture() {
  const elements = Object.fromEntries(
    ["source", "environment", "environment-live", "advanced", "advanced-target", "target-hint", "view", "preview", "new-tab", "open", "copy", "error", "status"].map((id) => [
      id,
      {
        value: "", textContent: "", checked: false, open: false, disabled: ["open", "copy"].includes(id),
        style: {},
        scrollHeight: 33,
        children: [],
        listeners: {},
        append(child) { this.children.push(child); },
        addEventListener(event, callback) { this.listeners[event] = callback; },
        async emit(event) { await this.listeners[event](); }
      }
    ])
  );
  elements.environment.value = "qa";
  elements.view.value = "editor";
  const calls = [];
  const tabs = {
    async query() {
      return [{ id: 42, url: "https://ubcms-qa.buffalo.edu/editor.html/content/demo-next-gen.html" }];
    },
    async create(options) { calls.push(["create", options]); },
    async update(id, options) { calls.push(["update", id, options]); }
  };
  const clipboard = { async writeText(text) { calls.push(["copy", text]); } };
  const document = {
    getElementById: (id) => elements[id],
    createElement: () => ({ children: [], append(child) { this.children.push(child); } })
  };
  const loadLive = async () => ["/content/www/home", "/content/www/asiainstitute", "/content/demo"];
  return { elements, document, tabs, clipboard, calls, loadLive };
}

test("previews current tab, switches to QA2, and updates the original tab by default", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.environment.value = "qa2";
  await f.elements.environment.emit("change");
  const expected = "https://ubcms-qa2.buffalo.edu/editor.html/content/demo-next-gen.html";
  assert.equal(f.elements.preview.value, expected);
  assert.equal(f.elements.open.disabled, false);
  await f.elements.open.emit("click");
  assert.deepEqual(f.calls, [["update", 42, { url: expected }]]);
  assert.equal(f.elements.status.textContent, "Current tab updated.");
});

test("Open in a new tab opts into tab creation and copy matches the preview", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements["new-tab"].checked = true;
  await f.elements.copy.emit("click");
  await f.elements.open.emit("click");
  const url = f.elements.preview.value;
  assert.deepEqual(f.calls, [["copy", url], ["create", { url }]]);
  assert.equal(f.elements.status.textContent, "Opened in a new tab.");
});

test("pasting a live URL translates it and Assets selection opens the www DAM root", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.source.value = "https://www.buffalo.edu/asiainstitute/news-events/latest_news.html";
  await f.elements.source.emit("input");
  assert.equal(
    f.elements.preview.value,
    "https://ubcms-qa.buffalo.edu/editor.html/content/www/asiainstitute/news-events/latest_news.html"
  );
  f.elements.view.value = "assets";
  await f.elements.view.emit("change");
  assert.equal(f.elements.preview.value, "https://ubcms-qa.buffalo.edu/assets.html/content/dam/www");
});

test("Assets selection and environment switch preview and open the site's DAM root", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.source.value = "/content/demo/news/story.html";
  await f.elements.source.emit("input");
  f.elements.view.value = "assets";
  await f.elements.view.emit("change");
  f.elements.environment.value = "qa2";
  await f.elements.environment.emit("change");
  const expected = "https://ubcms-qa2.buffalo.edu/assets.html/content/dam/demo";
  assert.equal(f.elements.preview.value, expected);
  await f.elements.copy.emit("click");
  await f.elements.open.emit("click");
  assert.deepEqual(f.calls, [["copy", expected], ["update", 42, { url: expected }]]);
});

test("unsupported current tabs show an error but pasted paths remain usable", async () => {
  const f = fixture();
  f.tabs.query = async () => [{ id: 42, url: "chrome://extensions/" }];
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  assert.match(f.elements.error.textContent, /HTTP and HTTPS/);
  assert.equal(f.elements.open.disabled, true);
  f.elements.source.value = "/content/demo.html";
  await f.elements.source.emit("input");
  assert.equal(f.elements.error.textContent, "");
  assert.equal(f.elements.open.disabled, false);
});

test("missing original tab blocks replacement, not new-tab navigation", async () => {
  const f = fixture();
  f.tabs.query = async () => [];
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  assert.match(f.elements.error.textContent, /Current tab URL unavailable/);
  f.elements.source.value = "/content/demo.html";
  await f.elements.source.emit("input");
  await f.elements.open.emit("click");
  assert.match(f.elements.error.textContent, /Original tab unavailable\. Select Open in a new tab/);
  assert.deepEqual(f.calls, []);
  f.elements["new-tab"].checked = true;
  await f.elements.open.emit("click");
  assert.equal(f.calls[0][0], "create");
});

test("navigation and clipboard failures are visible and never report success", async () => {
  const f = fixture();
  f.tabs.update = async () => { throw new Error("Tab update denied"); };
  f.clipboard.writeText = async () => { throw new Error("Clipboard denied"); };
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  await f.elements.open.emit("click");
  assert.match(f.elements.error.textContent, /Tab update denied/);
  assert.equal(f.elements.status.textContent, "");
  await f.elements.copy.emit("click");
  assert.match(f.elements.error.textContent, /Clipboard denied/);
  assert.equal(f.elements.status.textContent, "");
});

test("invalid edited input clears a stale destination and disables both actions", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.source.value = "https://example.com/";
  await f.elements.source.emit("input");
  assert.equal(f.elements.preview.value, "");
  assert.equal(f.elements.open.disabled, true);
  assert.equal(f.elements.copy.disabled, true);
  assert.match(f.elements.error.textContent, /Unsupported host/);
});

test("delayed tab lookup never overwrites user-pasted input", async () => {
  const f = fixture();
  let resolveQuery;
  f.tabs.query = () => new Promise((resolve) => { resolveQuery = resolve; });
  const ready = initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.source.value = "/content/my-page.html";
  await f.elements.source.emit("input");
  resolveQuery([{ id: 42, url: "https://ubcms-author.buffalo.edu/content/other.html" }]);
  await ready;
  assert.equal(f.elements.source.value, "/content/my-page.html");
  assert.equal(f.elements.preview.value, "https://ubcms-qa.buffalo.edu/editor.html/content/my-page.html");
});

test("Advanced stays collapsed by default and publishers force rendered Page for open and copy", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  assert.equal(f.elements.advanced.open, false);
  f.elements.advanced.open = true;
  await f.elements.advanced.emit("toggle");
  f.elements["advanced-target"].value = "qa2-publisher";
  await f.elements["advanced-target"].emit("change");
  const url = "https://cmspubqa2.acsu.buffalo.edu:8443/content/demo-next-gen.html";
  assert.equal(f.elements.preview.value, url);
  assert.equal(f.elements.environment.disabled, true);
  assert.equal(f.elements.view.value, "page");
  assert.equal(f.elements.view.disabled, true);
  assert.match(f.elements["target-hint"].textContent, /no author consoles/);
  await f.elements.copy.emit("click");
  await f.elements.open.emit("click");
  assert.deepEqual(f.calls, [["copy", url], ["update", 42, { url }]]);
});

test("collapsing Advanced restores the basic environment and previous author view without hidden targets", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.environment.value = "qa2";
  await f.elements.environment.emit("change");
  f.elements.advanced.open = true;
  f.elements["advanced-target"].value = "prod-dispatcher-balanced";
  await f.elements["advanced-target"].emit("change");
  assert.equal(f.elements.preview.value, "http://ubcms-disp.acsu.buffalo.edu/content/demo-next-gen.html");
  assert.match(f.elements["target-hint"].textContent, /HTTP is unencrypted/);
  assert.match(f.elements["target-hint"].textContent, /Load balanced/);
  f.elements.advanced.open = false;
  // Open must use the visible basic controls even before the asynchronous toggle event.
  await f.elements.open.emit("click");
  assert.equal(f.elements.environment.disabled, false);
  assert.equal(f.elements.view.disabled, false);
  assert.equal(f.elements.view.value, "editor");
  assert.deepEqual(f.calls, [["update", 42, { url: "https://ubcms-qa2.buffalo.edu/editor.html/content/demo-next-gen.html" }]]);
});

test("Training and Syracuse authors keep all author modes when switching from a publisher", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.advanced.open = true;
  f.elements["advanced-target"].value = "training-publisher";
  await f.elements["advanced-target"].emit("change");
  f.elements["advanced-target"].value = "training-author";
  await f.elements["advanced-target"].emit("change");
  assert.equal(f.elements.view.disabled, false);
  assert.equal(f.elements.view.value, "editor");
  assert.equal(f.elements.preview.value, "https://ubcms-training.buffalo.edu/editor.html/content/demo-next-gen.html");
  f.elements["advanced-target"].value = "syracuse-author-direct";
  f.elements.view.value = "sites";
  await f.elements.view.emit("change");
  assert.equal(f.elements.preview.value, "https://cmsauth-syr.acsu.buffalo.edu:8443/sites.html/content/demo-next-gen");
});

test("an advanced source preselects its server without activating a hidden advanced target", async () => {
  const f = fixture();
  f.tabs.query = async () => [{ id: 42, url: "https://cmspub-trn.acsu.buffalo.edu:9443/content/demo.html" }];
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  assert.equal(f.elements.advanced.open, false);
  assert.equal(f.elements["advanced-target"].value, "training-publisher");
  assert.equal(f.elements.preview.value, "https://ubcms-qa.buffalo.edu/content/demo.html");
  f.elements.advanced.open = true;
  await f.elements.advanced.emit("toggle");
  assert.equal(f.elements.preview.value, "https://cmspub-trn.acsu.buffalo.edu:9443/content/demo.html");
});

test("pasting a new author page keeps an explicitly selected publisher and rendered view", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  f.elements.advanced.open = true;
  f.elements["advanced-target"].value = "qa-publisher";
  await f.elements["advanced-target"].emit("change");
  f.elements.source.value = "https://ubcms-author.buffalo.edu/editor.html/content/www/demo/news.html?x=1#section";
  await f.elements.source.emit("input");
  assert.equal(
    f.elements.preview.value,
    "https://cmspubqa1.acsu.buffalo.edu:8443/content/www/demo/news.html?x=1#section"
  );
  assert.equal(f.elements.view.value, "page");
  assert.equal(f.elements.view.disabled, true);
});

test("prefers Firefox browser tabs over chrome and supports default navigation", async () => {
  const f = fixture();
  const browser = globalThis.browser;
  const chrome = globalThis.chrome;
  try {
    globalThis.browser = { tabs: f.tabs };
    globalThis.chrome = { tabs: { query() { throw new Error("Wrong browser API"); } } };
    await initializePopup(f.document, undefined, undefined, f.loadLive);
    await f.elements.open.emit("click");
    assert.deepEqual(f.calls, [["update", 42, { url: f.elements.preview.value }]]);
  } finally {
    if (browser === undefined) delete globalThis.browser;
    else globalThis.browser = browser;
    if (chrome === undefined) delete globalThis.chrome;
    else globalThis.chrome = chrome;
  }
});

test("falls back to Chrome tabs when Firefox browser namespace is absent", async () => {
  const f = fixture();
  const browser = globalThis.browser;
  const chrome = globalThis.chrome;
  try {
    delete globalThis.browser;
    globalThis.chrome = { tabs: f.tabs };
    await initializePopup(f.document, undefined, undefined, f.loadLive);
    f.elements["new-tab"].checked = true;
    await f.elements.open.emit("click");
    assert.deepEqual(f.calls, [["create", { url: f.elements.preview.value }]]);
  } finally {
    if (browser === undefined) delete globalThis.browser;
    else globalThis.browser = browser;
    if (chrome === undefined) delete globalThis.chrome;
    else globalThis.chrome = chrome;
  }
});

test("resizes fields without CSS field-sizing support and keeps long URLs scrollable", async () => {
  const f = fixture();
  f.document.defaultView = { CSS: { supports: () => false } };
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  assert.equal(f.elements.source.style.height, "35px");
  f.elements.source.scrollHeight = 48;
  f.elements.preview.scrollHeight = 200;
  await f.elements.source.emit("input");
  assert.equal(f.elements.source.style.height, "50px");
  assert.equal(f.elements.preview.style.height, "60px");
  f.elements.source.scrollHeight = 33;
  await f.elements.source.emit("input");
  assert.equal(f.elements.source.style.height, "35px");
});

test("CRX/DE tab preselects CRX/DE and switches to localhost", async () => {
  const f = fixture();
  f.tabs.query = async () => [{ id: 42, url: "https://ubcms-qa2.buffalo.edu/crx/de/index.jsp#/content/demo" }];
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  assert.equal(f.elements.environment.value, "qa2");
  assert.equal(f.elements.view.value, "crxde");
  f.elements.environment.value = "localhost";
  await f.elements.environment.emit("change");
  assert.equal(f.elements.preview.value, "http://localhost:4502/crx/de/index.jsp#/content/demo");
  assert.doesNotMatch(f.elements["target-hint"].textContent, /HTTP is unencrypted/);
});

test("previews the live URL and disables Live for paths missing from the site list", async () => {
  const f = fixture();
  await initializePopup(f.document, f.tabs, f.clipboard, f.loadLive);
  assert.equal(f.elements["environment-live"].disabled, true);
  f.elements.source.value = "/content/demo/news.html";
  await f.elements.source.emit("input");
  assert.equal(f.elements["environment-live"].disabled, false);
  f.elements.environment.value = "live";
  await f.elements.environment.emit("change");
  assert.equal(f.elements.preview.value, "https://www.buffalo.edu/content/demo/news.html");
  f.elements.source.value = "/content/www/demo.html";
  await f.elements.source.emit("input");
  f.elements.environment.value = "live";
  await f.elements.environment.emit("change");
  assert.match(f.elements.error.textContent, /Not a live site/);
  assert.equal(f.elements.open.disabled, true);
});

test("warns when the site list is unavailable but still previews Live", async () => {
  const f = fixture();
  f.elements.source.value = "/content/www/demo.html";
  f.elements.environment.value = "live";
  await initializePopup(f.document, f.tabs, f.clipboard, async () => null);
  assert.equal(f.elements.preview.value, "https://www.buffalo.edu/demo.html");
  assert.match(f.elements.status.textContent, /not verified/);
});

test("loadLiveSites caches the list and falls back to stale cache on failure", async () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  let fetches = 0;
  const ok = async () => {
    fetches++;
    return { ok: true, text: async () => '<a href="https://www.buffalo.edu/content/demo.html">D</a>' };
  };
  const fail = async () => { fetches++; throw new Error("offline"); };
  assert.deepEqual(await loadLiveSites(ok, storage, 0), ["/content/demo"]);
  assert.deepEqual(await loadLiveSites(fail, storage, 1000), ["/content/demo"]);
  assert.equal(fetches, 1);
  assert.deepEqual(await loadLiveSites(fail, storage, 2 * 24 * 60 * 60 * 1000), ["/content/demo"]);
  assert.equal(fetches, 2);
  assert.equal(await loadLiveSites(fail, { getItem: () => null, setItem() {} }, 0), null);
});
