// SPDX-License-Identifier: AGPL-3.0-only
// Runs before ibisOffice's loader (main.js), which assumes it is served as editor/index.html.

// 1. The loader enters host mode only when the page URL has ?host=1. A webview's URL is set by VS Code, so add the flag.
//    VS Code's own `origin=<uuid>` would make the loader take the cross-origin (postMessage) form; drop it to embed directly.
const params = new URLSearchParams(location.search);
params.set('host', '1');
params.delete('origin');
history.replaceState(null, '', `${location.pathname}?${params}`);

// 2. ibisOffice draws with the fonts built into it, and lets the browser draw only some of what they lack (Japanese, Latin, emoji).
//    The italic letters of formulas (U+1D434...) are neither, so they come out as boxes. Hand it a maths font (STIX Two Math,
//    beside this file) the way it reads the fonts its setup downloaded: the three functions its loader defines.
const mathFontUrl = new URL('STIXTwoMath-Regular.otf', document.currentScript.src).href;
const mathFontFile = 'office-preview/STIXTwoMath-Regular.otf';
let mathFont;
const loadMathFont = () => (mathFont ??= fetch(mathFontUrl).then((response) => response.arrayBuffer()).then((buffer) => new Uint8Array(buffer)));
const withMathFont = {
  ibisOfficeFontsInstalled: (original) => async () => [...(await original().catch(() => [])), { file: mathFontFile, size: (await loadMathFont()).length }],
  ibisOfficeFontLoadOne: (original) => (file) => (file === mathFontFile ? loadMathFont().finally(mathFontTaken) : original(file)),
  ibisOfficeFontsLoad: (original) => async () => [...(await original().catch(() => [])), await loadMathFont().finally(mathFontTaken)],
};
// A formula laid out before the font arrives keeps the boxes' widths, so preview.js opens the document after ibisOffice took
// the font (a moment after: it registers the bytes once the promise settles), or after 5 seconds if it never asks.
let mathFontTaken;
window.officePreviewFontsReady = new Promise((resolve) => {
  mathFontTaken = () => setTimeout(resolve, 100);
  setTimeout(resolve, 5000);
});
for (const [name, wrap] of Object.entries(withMathFont)) {
  let wrapped;
  Object.defineProperty(window, name, { get: () => wrapped, set: (original) => (wrapped = wrap(original)) });
}

// 3. The editor resolves some files (icons) against the page URL, which VS Code does not serve.
//    Send those requests to the editor folder instead.
const editor = document.currentScript.dataset.editor;
const pageBase = new URL('.', location.href).href;
const fetchOriginal = window.fetch;
window.fetch = (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  return url.startsWith(pageBase) ? fetchOriginal(`${editor}/${url.slice(pageBase.length)}`, init) : fetchOriginal(input, init);
};
