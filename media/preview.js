// SPDX-License-Identifier: AGPL-3.0-only
const vscode = acquireVsCodeApi();
const { mount } = await import(document.body.dataset.host);

const reportError = (message) => vscode.postMessage({ type: 'error', message });

const handle = await mount(document.body, {
  options: {
    locale: 'ja',
    ui: { toolBar: false, closeButton: false, downloadButton: false, startWindow: false, fontSetupPrompt: false },
    features: { localFiles: false, export: false, print: false },
  },
  onEvent(event) {
    if (event.type === 'openFailed') reportError(`${event.name}: ${event.error}`);
    if (event.type === 'error') reportError(event.message);
  },
});

window.addEventListener('message', async ({ data }) => {
  if (data.type !== 'load') return;
  try {
    await window.officePreviewFontsReady; // set by shim.js
    const response = await fetch(data.url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${data.name}: HTTP ${response.status}`);
    await handle.load({
      name: data.name,
      bytes: await response.arrayBuffer(),
      version: data.version,
      readOnly: true,
      readOnlyMessage: 'プレビュー（読み取り専用）。ファイルが更新されると自動で再読み込みします。',
    });
  } catch (e) {
    console.error('Office Preview', e);
    reportError(String(e?.message ?? e));
  }
});

vscode.postMessage({ type: 'ready' });
