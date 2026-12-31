/* Staging only. The page address is built from DIRECTORY_HOST.
   A null host writes no og:url and no address. */
function resolveOgUrl(directoryHost, path) {
  if (typeof directoryHost !== "string") return null;
  var host = directoryHost.trim().toLowerCase();
  if (!host) return null;
  if (host.indexOf(":") !== -1 || host.indexOf("/") !== -1 || host.indexOf("@") !== -1) return null;
  if (host.indexOf("_") !== -1) return null;
  if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(host)) return null;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return null;
  if (typeof path !== "string" || path.charAt(0) !== "/" || path.indexOf("//") !== -1) return null;
  if (path.indexOf(" ") !== -1 || path.indexOf("\\") !== -1) return null;
  return "https://" + host + path;
}

function isAbsoluteAddress(value) {
  if (typeof value !== "string") return false;
  var text = value.trim().toLowerCase();
  return text.indexOf("http:") === 0 || text.indexOf("https:") === 0 || text.indexOf("//") === 0;
}

function matchingNodes(doc, selector) {
  if (!doc) return [];
  if (typeof doc.querySelectorAll === "function") {
    return Array.prototype.slice.call(doc.querySelectorAll(selector));
  }
  if (typeof doc.querySelector === "function") {
    var one = doc.querySelector(selector);
    return one ? [one] : [];
  }
  return [];
}

/* A null host removes page-address tags. It never reads the browser address. */
function applyDirectoryHostGuard(doc, directoryHost, path) {
  var url = resolveOgUrl(directoryHost, path);
  var existing = matchingNodes(doc, 'meta[property="og:url"]');
  if (url === null) {
    existing.forEach(function (node) {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
    matchingNodes(doc, 'link[rel="canonical"]').forEach(function (node) {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
    matchingNodes(doc, 'meta[property="og:image"]').forEach(function (node) {
      var content = node.getAttribute ? node.getAttribute("content") : node.content;
      if (isAbsoluteAddress(content) && node.parentNode) node.parentNode.removeChild(node);
    });
    return null;
  }
  var kept = existing[0] || null;
  if (!kept && typeof doc.createElement === "function") {
    kept = doc.createElement("meta");
    kept.setAttribute("property", "og:url");
    kept.setAttribute("content", url);
    var image = matchingNodes(doc, 'meta[property="og:image"]')[0];
    if (image && image.parentNode) image.parentNode.insertBefore(kept, image.nextSibling);
    else if (doc.head) doc.head.appendChild(kept);
  } else if (kept) {
    kept.setAttribute("content", url);
  }
  return url;
}

if (typeof document !== "undefined") {
  var nostlinkOgScript = document.currentScript;
  var nostlinkOgPath = nostlinkOgScript && nostlinkOgScript.getAttribute("data-path");
  var nostlinkOgHost = typeof DIRECTORY_HOST === "undefined" ? null : DIRECTORY_HOST;
  applyDirectoryHostGuard(document, nostlinkOgHost, nostlinkOgPath);
}
