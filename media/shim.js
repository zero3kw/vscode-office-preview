// SPDX-License-Identifier: AGPL-3.0-only
// Runs before ibisOffice's loader (main.js), which assumes it is served as editor/index.html.

// 1. The loader enters host mode only when the page URL has ?host=1. A webview's URL is set by VS Code, so add the flag.
//    VS Code's own `origin=<uuid>` would make the loader take the cross-origin (postMessage) form; drop it to embed directly.
const params = new URLSearchParams(location.search);
params.set('host', '1');
params.delete('origin');
history.replaceState(null, '', `${location.pathname}?${params}`);

// 2. The editor resolves some files (icons) against the page URL, which VS Code does not serve.
//    Send those requests to the editor folder instead.
const editor = document.currentScript.dataset.editor;
const pageBase = new URL('.', location.href).href;
const fetchOriginal = window.fetch;
window.fetch = (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  return url.startsWith(pageBase) ? fetchOriginal(`${editor}/${url.slice(pageBase.length)}`, init) : fetchOriginal(input, init);
};
