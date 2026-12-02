import {
  ADVANCED_TARGETS, buildUrl, ENVIRONMENTS, getTarget, isLiveSite, LIVE_SITES_URL, parseLiveSites, parseSource
} from "./url-utils.js";

const LIVE_CACHE_KEY = "liveSites";
const LIVE_CACHE_MS = 24 * 60 * 60 * 1000;

// Returns cached site roots when fresh; otherwise refetches, falling back to stale cache, then null.
export async function loadLiveSites(fetch = globalThis.fetch, storage = globalThis.localStorage, now = Date.now()) {
  let cached = null;
  try {
    cached = JSON.parse(storage?.getItem(LIVE_CACHE_KEY) ?? "null");
  } catch {
    cached = null;
  }
  if (Array.isArray(cached?.sites) && now - cached.fetchedAt < LIVE_CACHE_MS) return cached.sites;
  try {
    const response = await fetch(LIVE_SITES_URL, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const sites = parseLiveSites(await response.text());
    if (!sites.length) throw new Error("No sites found.");
    try {
      storage?.setItem(LIVE_CACHE_KEY, JSON.stringify({ fetchedAt: now, sites }));
    } catch {
      // Caching is optional.
    }
    return sites;
  } catch {
    return Array.isArray(cached?.sites) ? cached.sites : null;
  }
}

export async function initializePopup(
  document,
  tabs = (globalThis.browser ?? globalThis.chrome)?.tabs,
  clipboard = globalThis.navigator?.clipboard,
  liveSitesLoader = loadLiveSites
) {
  const source = document.getElementById("source");
  const environment = document.getElementById("environment");
  const advanced = document.getElementById("advanced");
  const advancedTarget = document.getElementById("advanced-target");
  const targetHint = document.getElementById("target-hint");
  const view = document.getElementById("view");
  const preview = document.getElementById("preview");
  const newTab = document.getElementById("new-tab");
  const openButton = document.getElementById("open");
  const copyButton = document.getElementById("copy");
  const error = document.getElementById("error");
  const status = document.getElementById("status");
  const liveOption = document.getElementById("environment-live");
  let originalTabId;
  let liveSites = null;
  let liveSitesLoaded = false;
  let initNotice = false;
  let authorView = view.value;

  function resizeFields() {
    if (document.defaultView?.CSS.supports("field-sizing", "content")) return;
    for (const field of [source, preview]) {
      field.style.height = "auto";
      field.style.height = `${Math.min(60, Math.max(35, field.scrollHeight + 2))}px`;
    }
  }

  const groups = new Map();
  for (const target of ADVANCED_TARGETS) {
    if (!groups.has(target.group)) {
      const group = document.createElement("optgroup");
      group.label = target.group;
      groups.set(target.group, group);
      advancedTarget.append(group);
    }
    const option = document.createElement("option");
    option.value = target.id;
    option.textContent = `${target.label} - ${new URL(target.origin).host}`;
    groups.get(target.group).append(option);
  }

  function updatePreview() {
    status.textContent = "";
    error.textContent = "";
    try {
      const useAdvanced = advanced.open && advancedTarget.value !== "";
      const targetId = useAdvanced ? advancedTarget.value : environment.value;
      const target = getTarget(targetId);
      environment.disabled = useAdvanced;
      if (target.role !== "author") {
        if (!view.disabled) authorView = view.value;
        view.value = "page";
        view.disabled = true;
      } else {
        if (view.disabled) view.value = authorView;
        view.disabled = false;
      }
      if (liveOption) {
        let liveSource = true;
        try {
          const parsed = parseSource(source.value);
          liveSource = !liveSites || parsed.dam || isLiveSite(parsed.contentPath, liveSites);
        } catch {
          // Source errors are reported for the selected target below.
        }
        liveOption.disabled = !liveSource && environment.value !== "live";
      }
      const hints = [useAdvanced ? target.origin : "Using the basic environment above."];
      if (target.role !== "author") hints.push("Page only; no author consoles.");
      const loopback = new URL(target.origin).hostname === "localhost";
      if (target.origin.startsWith("http:") && !loopback) hints.push("HTTP is unencrypted.");
      if (target.balanced) hints.push("Load balanced; server may vary.");
      targetHint.textContent = hints.join(" ");
      const url = buildUrl(source.value, targetId, view.value, liveSites);
      preview.value = url;
      if (target.role === "live" && !liveSites) {
        status.textContent = liveSitesLoaded
          ? "UB site list unavailable; live destination not verified."
          : "Loading UB site list...";
      }
      openButton.disabled = false;
      copyButton.disabled = false;
      return url;
    } catch (failure) {
      preview.value = "";
      openButton.disabled = true;
      copyButton.disabled = true;
      error.textContent = failure.message;
      return null;
    } finally {
      resizeFields();
    }
  }

  function detectSource() {
    try {
      const parsed = parseSource(source.value);
      if (Object.hasOwn(ENVIRONMENTS, parsed.environment)) {
        environment.value = parsed.environment;
      } else {
        advancedTarget.value = parsed.environment;
      }
      if (view.disabled) authorView = parsed.view;
      else view.value = parsed.view;
    } catch (failure) {
      // updatePreview renders the parse error while keeping the input editable.
    }
    updatePreview();
  }

  source.addEventListener("input", detectSource);
  environment.addEventListener("change", updatePreview);
  view.addEventListener("change", updatePreview);
  advanced.addEventListener("toggle", updatePreview);
  advancedTarget.addEventListener("change", updatePreview);

  const liveSitesReady = Promise.resolve()
    .then(() => liveSitesLoader())
    .catch(() => null)
    .then((sites) => {
      liveSites = sites;
      liveSitesLoaded = true;
      if (source.value.trim() && !initNotice) updatePreview();
    });

  openButton.addEventListener("click", async () => {
    const url = updatePreview();
    if (!url) return;
    try {
      if (!tabs) {
        throw new Error("Tab access unavailable. Install this extension in Chrome or Firefox.");
      }
      if (!newTab.checked) {
        if (!Number.isInteger(originalTabId)) {
          throw new Error("Original tab unavailable. Select Open in a new tab to continue.");
        }
        await tabs.update(originalTabId, { url });
      } else {
        await tabs.create({ url });
      }
      status.textContent = newTab.checked ? "Opened in a new tab." : "Current tab updated.";
    } catch (failure) {
      error.textContent = `Could not open URL: ${failure.message}`;
    }
  });

  copyButton.addEventListener("click", async () => {
    const url = updatePreview();
    if (!url) return;
    try {
      if (!clipboard?.writeText) {
        throw new Error("Clipboard unavailable. Select and copy the destination manually.");
      }
      await clipboard.writeText(url);
      status.textContent = "URL copied.";
    } catch (failure) {
      error.textContent = `Could not copy URL: ${failure.message}`;
    }
  });

  try {
    if (!tabs) {
      throw new Error("Tab access unavailable. Install this extension in Chrome or Firefox.");
    }
    const [tab] = await tabs.query({ active: true, currentWindow: true });
    originalTabId = tab?.id;
    if (source.value.trim()) return;
    if (!tab?.url) {
      throw new Error("Current tab URL unavailable. Paste a supported URL or /content/ path.");
    }
    source.value = tab.url;
    detectSource();
  } catch (failure) {
    if (source.value.trim()) {
      updatePreview();
      status.textContent = failure.message;
    } else {
      status.textContent = "";
      error.textContent = failure.message;
    }
    initNotice = true;
  } finally {
    await liveSitesReady;
  }
}

if (typeof document !== "undefined") {
  void initializePopup(document);
}
