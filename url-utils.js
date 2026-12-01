export const ENVIRONMENTS = Object.freeze({
  author: "https://ubcms-author.buffalo.edu",
  qa: "https://ubcms-qa.buffalo.edu",
  qa2: "https://ubcms-qa2.buffalo.edu",
  dev: "https://ubcms-dev.acsu.buffalo.edu",
  localhost: "http://localhost:4502"
});

export const ADVANCED_TARGETS = Object.freeze([
  { id: "prod-author-direct", group: "Production", label: "Author (direct)", role: "author", origin: "https://cmsauth1.acsu.buffalo.edu:8443" },
  { id: "prod-publisher-1", group: "Production", label: "Publisher 1", role: "publisher", origin: "https://cmspub1.acsu.buffalo.edu:8443" },
  { id: "prod-publisher-2", group: "Production", label: "Publisher 2", role: "publisher", origin: "https://cmspub2.acsu.buffalo.edu:8443" },
  { id: "prod-publisher-3", group: "Production", label: "Publisher 3", role: "publisher", origin: "https://cmspub3.acsu.buffalo.edu:8443" },
  { id: "prod-publisher-balanced", group: "Production", label: "Publisher (load balanced)", role: "publisher", origin: "http://ubcms-pub.acsu.buffalo.edu:4503", balanced: true },
  { id: "prod-dispatcher-1", group: "Production", label: "Dispatcher 1", role: "dispatcher", origin: "http://cmsdisp1.acsu.buffalo.edu" },
  { id: "prod-dispatcher-2", group: "Production", label: "Dispatcher 2", role: "dispatcher", origin: "http://cmsdisp2.acsu.buffalo.edu" },
  { id: "prod-dispatcher-balanced", group: "Production", label: "Dispatcher (load balanced)", role: "dispatcher", origin: "http://ubcms-disp.acsu.buffalo.edu", balanced: true },
  { id: "qa-author-direct", group: "QA", label: "Author (direct)", role: "author", origin: "https://cmsauthqa1.acsu.buffalo.edu:8443" },
  { id: "qa-publisher", group: "QA", label: "Publisher", role: "publisher", origin: "https://cmspubqa1.acsu.buffalo.edu:8443" },
  { id: "qa-dispatcher-direct", group: "QA", label: "Dispatcher (direct)", role: "dispatcher", origin: "http://cmsdispqa1.acsu.buffalo.edu" },
  { id: "qa-dispatcher", group: "QA", label: "Dispatcher (Shibboleth testing)", role: "dispatcher", origin: "https://ubcms-disp-qa.acsu.buffalo.edu" },
  { id: "qa2-author-direct", group: "QA2", label: "Author (direct)", role: "author", origin: "https://cmsauthqa2.acsu.buffalo.edu:8443" },
  { id: "qa2-publisher", group: "QA2", label: "Publisher", role: "publisher", origin: "https://cmspubqa2.acsu.buffalo.edu:8443" },
  { id: "qa2-dispatcher-direct", group: "QA2", label: "Dispatcher (direct)", role: "dispatcher", origin: "http://cmsdispqa2.acsu.buffalo.edu" },
  { id: "qa2-dispatcher", group: "QA2", label: "Dispatcher", role: "dispatcher", origin: "https://ubcms-disp-qa2.acsu.buffalo.edu" },
  { id: "training-author", group: "Training", label: "Author", role: "author", origin: "https://ubcms-training.buffalo.edu" },
  { id: "training-author-direct", group: "Training", label: "Author (direct)", role: "author", origin: "https://cmsauth-trn.acsu.buffalo.edu:8443" },
  { id: "training-author-pub-alias", group: "Training", label: "Author (publisher hostname, author port)", role: "author", origin: "https://cmspub-trn.acsu.buffalo.edu:8443" },
  { id: "training-publisher", group: "Training", label: "Publisher", role: "publisher", origin: "https://cmspub-trn.acsu.buffalo.edu:9443" },
  { id: "training-dispatcher", group: "Training", label: "Dispatcher", role: "dispatcher", origin: "https://cmsdisp-trn.acsu.buffalo.edu" },
  { id: "dev-author-direct", group: "Dev", label: "Author (direct)", role: "author", origin: "https://cmsauth-dev.acsu.buffalo.edu:8443" },
  { id: "dev-publisher", group: "Dev", label: "Publisher", role: "publisher", origin: "https://cmspub-dev.acsu.buffalo.edu:9443" },
  { id: "dev-dispatcher", group: "Dev", label: "Dispatcher", role: "dispatcher", origin: "http://cmsdisp-dev.acsu.buffalo.edu" },
  { id: "syracuse-author", group: "Syracuse", label: "Author", role: "author", origin: "https://ubcms-emergency.buffalo.edu" },
  { id: "syracuse-author-direct", group: "Syracuse", label: "Author (direct)", role: "author", origin: "https://cmsauth-syr.acsu.buffalo.edu:8443" },
  { id: "syracuse-publisher", group: "Syracuse", label: "Publisher", role: "publisher", origin: "https://cmspub-syr.acsu.buffalo.edu:9443" },
  { id: "syracuse-dispatcher", group: "Syracuse", label: "Dispatcher", role: "dispatcher", origin: "https://cmsdisp-syr.acsu.buffalo.edu" },
  { id: "localhost-publisher", group: "Localhost", label: "Publisher", role: "publisher", origin: "http://localhost:4503" }
]);

export const LIVE_SITES_URL = "https://www.buffalo.edu/etc/all-sites.html";
const LIVE_WWW = "www.buffalo.edu";

// Live host <-> content root, from ubcms-dispatcher vhost.d rewrites and Sling /etc/map.publish.
// Content-to-live uses the first non-alias match, so nested roots precede /content/www.
export const LIVE_HOSTS = Object.freeze([
  { host: "emergency.buffalo.edu", root: "/content/www/emergency" },
  { host: "mobile.buffalo.edu", root: "/content/www/mobile" },
  { host: "ubcms.buffalo.edu", root: "/content/www/cmshelp" },
  { host: LIVE_WWW, root: "/content/grad", prefix: "/grad" },
  { host: LIVE_WWW, root: "/content/www", home: "/content/www/home" },
  { host: "archplan.buffalo.edu", root: "/content/ap" },
  { host: "ap.buffalo.edu", root: "/content/ap", alias: true },
  { host: "arts-sciences.buffalo.edu", root: "/content/arts-sciences" },
  { host: "dental.buffalo.edu", root: "/content/dental" },
  { host: "ed.buffalo.edu", root: "/content/ed" },
  { host: "engineering.buffalo.edu", root: "/content/engineering", home: "/content/engineering/home" },
  { host: "library.buffalo.edu", root: "/content/library" },
  { host: "cms.lib.buffalo.edu", root: "/content/library", alias: true },
  { host: "m.buffalo.edu", root: "/content/mobile/ubmobile" },
  { host: "management.buffalo.edu", root: "/content/mgt" },
  { host: "mgt.buffalo.edu", root: "/content/mgt", alias: true },
  { host: "medicine.buffalo.edu", root: "/content/medicine" },
  { host: "nursing.buffalo.edu", root: "/content/nursing" },
  { host: "pharmacy.buffalo.edu", root: "/content/pharmacy" },
  { host: "publichealth.buffalo.edu", root: "/content/sphhp", home: "/content/sphhp/home" },
  {
    host: "socialwork.buffalo.edu", root: "/content/socialwork", home: "/content/socialwork/home",
    sections: ["about", "admissions", "alumni", "current-students", "education", "faculty-research",
      "field-educators-liaisons", "information-faculty-staff", "news-events", "resources"]
  },
  { host: "undergrad.buffalo.edu", root: "/content/undergrad" },
  { host: "www.law.buffalo.edu", root: "/content/law" },
  { host: "www.ubcfa.org", root: "/content/ubcfa" }
]);

export function getTarget(id) {
  if (id === "live") {
    return { origin: `https://${LIVE_WWW}`, role: "live" };
  }
  if (Object.hasOwn(ENVIRONMENTS, id)) {
    return { origin: ENVIRONMENTS[id], role: "author" };
  }
  const target = ADVANCED_TARGETS.find((entry) => entry.id === id);
  if (!target) {
    throw new Error("Choose a supported environment or advanced target.");
  }
  return target;
}

const VIEWS = new Set(["page", "editor", "sites", "assets", "crxde"]);
const CRXDE_PATHS = new Set(["/crx/de", "/crx/de/", "/crx/de/index.jsp"]);
const JCR_CONTENT = /\/jcr(?::|%3A)content(?:\/.*)?$/i;
const PREFIXES = [
  ["/editor.html", "editor"],
  ["/sites.html", "sites"],
  ["/assets.html", "assets"]
];

function isWithin(path, root) {
  return path === root || path.startsWith(`${root}/`);
}

function liveToContent(url) {
  const sites = LIVE_HOSTS.filter((site) => site.host === url.hostname);
  if (!sites.length) return null;
  const path = url.pathname;
  if (path === "/") {
    const site = sites.at(-1);
    return `${site.home ?? site.root}.html`;
  }
  // The dispatcher passes /content/... through unchanged (e.g. /content/demo on www).
  if (isWithin(path, "/content")) return path;
  for (const site of sites) {
    if (site.prefix && (path === `${site.prefix}.html` || path.startsWith(`${site.prefix}/`))) {
      return `${site.root}${path.slice(site.prefix.length)}`;
    }
  }
  const site = sites.find((entry) => !entry.prefix);
  const section = path.slice(1).split(/[/.]/)[0];
  return site.sections?.includes(section) ? `${site.home}${path}` : `${site.root}${path}`;
}

export function contentToLive(contentPath) {
  const path = contentPath.replace(/\/+$/, "").replace(/\.html$/, "");
  if (isWithin(path, "/content/dam")) return `https://${LIVE_WWW}${contentPath}`;
  const site = LIVE_HOSTS.find((entry) => !entry.alias && isWithin(path, entry.root));
  if (!site) return `https://${LIVE_WWW}${path}.html`;
  if (!site.prefix && (path === site.root || path === site.home)) return `https://${site.host}/`;
  let rest = path.slice(site.root.length);
  if (site.sections && isWithin(path, site.home)) {
    const section = path.slice(site.home.length + 1).split("/")[0];
    if (site.sections.includes(section)) rest = path.slice(site.home.length);
  }
  return `https://${site.host}${site.prefix ?? ""}${rest}.html`;
}

// Converts all-sites.html links into the content roots of published sites.
export function parseLiveSites(html) {
  const roots = new Set();
  for (const [, href] of html.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    try {
      const contentPath = liveToContent(new URL(href));
      if (contentPath) roots.add(contentPath.replace(/\.html$/, "").replace(/\/+$/, ""));
    } catch {
      // Ignore malformed links; the remaining sites stay usable.
    }
  }
  return [...roots];
}

export function isLiveSite(contentPath, liveSites) {
  const path = contentPath.replace(/\/+$/, "").replace(/\.html$/, "");
  return liveSites.some((root) => isWithin(path, root));
}

export function parseSource(input) {
  const text = input.trim();
  if (!text) {
    throw new Error("Enter a UBCMS URL, live www.buffalo.edu URL, or /content/ path.");
  }
  const pathOnly = text.startsWith("/") && !text.startsWith("//");
  let url;
  try {
    url = pathOnly ? new URL(text, ENVIRONMENTS.qa) : new URL(text);
  } catch {
    throw new Error("Enter a valid full URL or a path starting with /.");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }
  if (url.username || url.password) {
    throw new Error("URLs with credentials are not supported.");
  }
  const environment = Object.keys(ENVIRONMENTS).find((key) => {
    const known = new URL(ENVIRONMENTS[key]);
    return url.origin === known.origin || (!url.port && !known.port && known.hostname === url.hostname);
  }) ?? ADVANCED_TARGETS.find((target) => target.origin === url.origin)?.id;
  const live = !pathOnly && !url.port && LIVE_HOSTS.some((site) => site.host === url.hostname);
  if (!environment && !live) {
    throw new Error("Unsupported host, scheme or port. Use a configured target or a live UB site.");
  }

  let contentPath = url.pathname;
  let view = "page";
  let nodePath;
  let { search, hash } = url;
  if (!live && CRXDE_PATHS.has(contentPath)) {
    // CRXDE Lite keeps the repository node path in the fragment.
    nodePath = url.hash.slice(1).replace(/\/+$/, "");
    contentPath = nodePath.replace(JCR_CONTENT, "");
    view = "crxde";
    search = "";
    hash = "";
    if (!isWithin(contentPath, "/content")) {
      throw new Error("Unsupported CRX/DE path. Select a node under /content.");
    }
  } else if (live) {
    contentPath = liveToContent(url);
  } else {
    for (const [prefix, mode] of PREFIXES) {
      if (contentPath === prefix || contentPath.startsWith(`${prefix}/`)) {
        contentPath = contentPath.slice(prefix.length);
        view = mode;
        break;
      }
    }
    if (!isWithin(contentPath, "/content")) {
      throw new Error("Unsupported path. Use /content/ or an Editor, Sites, or Assets content URL.");
    }
  }

  const dam = isWithin(contentPath, "/content/dam");
  if (view === "assets" && !dam) {
    throw new Error("Assets URLs must point to /content/dam.");
  }
  if (view === "editor" && dam) {
    throw new Error("Page Editor does not support DAM paths. Use Assets.");
  }
  if (dam && view === "page") {
    view = "assets";
  }

  return {
    environment: pathOnly || live ? "qa" : environment,
    view: (pathOnly || live) && !dam ? "editor" : view,
    contentPath,
    dam,
    ...(nodePath && { nodePath }),
    search,
    hash
  };
}

export function buildUrl(input, environment, view, liveSites = null) {
  const target = getTarget(environment);
  if (!VIEWS.has(view)) {
    throw new Error("Choose a supported view.");
  }
  if (target.role !== "author" && view !== "page") {
    if (target.role === "live") throw new Error("Live sites support rendered Page view only.");
    throw new Error("Publishers and dispatchers support rendered Page view only.");
  }
  const source = parseSource(input);
  let path = source.contentPath;
  if (target.role === "live") {
    if (!source.dam && liveSites && !isLiveSite(source.contentPath, liveSites)) {
      throw new Error(`Not a live site: ${source.contentPath.replace(/\.html$/, "")} is not in the UB site list.`);
    }
    return `${contentToLive(source.contentPath)}${source.search}${source.hash}`;
  }
  if (view === "crxde") {
    path = source.nodePath ?? path.replace(/\/+$/, "");
    if (!source.nodePath && !source.dam) path = path.replace(/\.html$/, "");
    return `${target.origin}/crx/de/index.jsp#${path}`;
  }
  if (source.dam && target.role !== "author") {
    // Published assets use their original resource path, not an author console.
    path = source.contentPath;
  } else if (view === "assets") {
    if (!source.dam) {
      const siteRoot = path.slice("/content/".length).split("/")[0].replace(/\.html$/, "");
      path = `/content/dam${siteRoot ? `/${siteRoot}` : ""}`;
    }
    path = `/assets.html${path}`;
  } else {
    if (source.dam && view !== "sites") {
      throw new Error("A DAM location cannot be mapped to a page. Use Assets or enter a page path.");
    }
    path = path.replace(/\/+$/, "").replace(/\.html$/, "");
    if (view === "sites") {
      path = `/sites.html${path}`;
    } else {
      path = `${view === "editor" ? "/editor.html" : ""}${path}.html`;
    }
  }
  return `${target.origin}${path}${source.search}${source.hash}`;
}
