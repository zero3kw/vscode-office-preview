// SPDX-License-Identifier: AGPL-3.0-only
const vscode = require('vscode');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');
const { promisify } = require('util');
const execFile = promisify(require('child_process').execFile);

// ibisOffice is not bundled: a preview uses the latest release on the npm registry, downloaded once per version.
const REGISTRY = 'https://registry.npmjs.org/@ibisjp/ibis-office';
const PREFIX = 'ibis-office-';

/** The latest release: its version, tarball URL and integrity (the registry's own). */
async function latestRelease() {
  const response = await fetch(`${REGISTRY}/latest`);
  if (!response.ok) throw new Error(`${REGISTRY}/latest: HTTP ${response.status}`);
  const { version, dist } = await response.json();
  // The version names a folder: accept only what a version can contain.
  if (!/^[0-9A-Za-z.+-]+$/.test(version)) throw new Error(`${REGISTRY}/latest: unexpected version ${version}`);
  return { version, url: dist.tarball, integrity: dist.integrity };
}

const editorOf = (storageDir, version) => path.join(storageDir, `${PREFIX}${version}`, 'package', 'editor');
const exists = (file) => fs.stat(file).then(() => true, () => false);

/** The installed versions (normally one). */
async function installedVersions(storageDir) {
  const entries = await fs.readdir(storageDir).catch(() => []);
  const versions = entries.filter((e) => e.startsWith(PREFIX) && !e.endsWith('.tmp')).map((e) => e.slice(PREFIX.length));
  const complete = await Promise.all(versions.map((v) => exists(editorOf(storageDir, v))));
  return versions.filter((_, i) => complete[i]);
}

/**
 * The editor folder of the latest ibisOffice, downloaded and unpacked into `storageDir` if it is not there yet.
 * When the registry cannot be reached, an installed version is used instead.
 */
async function installEditor(storageDir) {
  let release;
  try {
    release = await latestRelease();
  } catch (error) {
    const [installed] = await installedVersions(storageDir);
    if (installed) return editorOf(storageDir, installed);
    throw error;
  }
  const root = path.join(storageDir, `${PREFIX}${release.version}`);
  const editor = editorOf(storageDir, release.version);
  if (await exists(editor)) return editor;

  const title = `Office Preview: ibisOffice ${release.version} をダウンロードしています`;
  await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title }, async () => {
    const response = await fetch(release.url);
    if (!response.ok) throw new Error(`${release.url}: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const integrity = `sha512-${crypto.createHash('sha512').update(bytes).digest('base64')}`;
    if (integrity !== release.integrity) throw new Error(`${release.url}: integrity mismatch`);

    // Unpack beside the target and rename, so an interrupted install never looks complete.
    // `tar` ships with macOS, Linux and Windows 10+.
    const tmp = `${root}.tmp`;
    await fs.rm(tmp, { recursive: true, force: true });
    await fs.mkdir(tmp, { recursive: true });
    const tgz = path.join(tmp, 'ibis-office.tgz');
    await fs.writeFile(tgz, bytes);
    await execFile('tar', ['-xzf', tgz, '-C', tmp, 'package/editor']);
    await fs.rm(tgz);
    await fs.rename(tmp, root);
  });

  // Remove the editors of other versions.
  for (const entry of await fs.readdir(storageDir)) {
    if (entry.startsWith(PREFIX) && path.join(storageDir, entry) !== root) {
      await fs.rm(path.join(storageDir, entry), { recursive: true, force: true });
    }
  }
  return editor;
}

/**
 * With `officePreview.openBeside`, a preview opened among other tabs (such as the source being edited) is closed
 * and opened again in the group to the right. Returns true when it did so. (Moving the panel with reveal() leaves
 * an empty tab behind.)
 */
async function reopenBesideIfShared(uri, panel) {
  if (!vscode.workspace.getConfiguration('officePreview').get('openBeside')) return false;
  const group = vscode.window.tabGroups.all.find((g) => g.viewColumn === panel.viewColumn);
  if (!group || group.tabs.length < 2) return false;
  const tab = group.tabs.find(
    (t) => t.input instanceof vscode.TabInputCustom && t.input.viewType === 'officePreview.preview' && t.input.uri.toString() === uri.toString(),
  );
  if (!tab) return false;
  // Wait until the tab is gone: with workbench.editor.revealIfOpen, opening while it still exists reveals it instead.
  await vscode.window.tabGroups.close(tab);
  await vscode.commands.executeCommand('vscode.openWith', uri, 'officePreview.preview', vscode.ViewColumn.Beside);
  return true;
}

/**
 * Opens the file with the default application of the PC (Word for a .docx). In a Dev Container the file is opened
 * by its path on the PC: LOCAL_WORKSPACE_FOLDER, set to ${localWorkspaceFolder} in devcontainer.json, is the
 * workspace folder there. Without an argument (Command Palette) it opens the file of the active preview.
 */
async function openExternal(uri = vscode.window.tabGroups.activeTabGroup.activeTab?.input?.uri) {
  let target = uri;
  if (vscode.env.remoteName) {
    const local = process.env.LOCAL_WORKSPACE_FOLDER;
    const folder = vscode.workspace.getWorkspaceFolder(uri);
    if (!local || !folder) {
      vscode.window.showErrorMessage(
        'Office Preview: PC 上のパスが分かりません。devcontainer.json の containerEnv に "LOCAL_WORKSPACE_FOLDER": "${localWorkspaceFolder}" を設定し、コンテナーをリビルドしてください。',
      );
      return;
    }
    // Uri.file keeps the backslashes of a Windows path when it runs on the container's Linux.
    // The vscode-local scheme names a file of the PC: VS Code reads a file: URI from the container as a file in the container.
    target = vscode.Uri.joinPath(vscode.Uri.file(local.replace(/\\/g, '/')), path.relative(folder.uri.fsPath, uri.fsPath)).with({ scheme: 'vscode-local' });
  }
  if (!(await vscode.env.openExternal(target))) {
    vscode.window.showErrorMessage(`Office Preview: ${target.fsPath} を開けませんでした。`);
  }
}

class OfficePreviewProvider {
  constructor(context) {
    this.storageDir = context.globalStorageUri.fsPath;
    this.mediaDir = vscode.Uri.joinPath(context.extensionUri, 'media');
    this.editorDir = null;
  }

  /** The editor folder, checked against the registry once per session for all panels (a failure is retried on the next open). */
  editor() {
    this.editorDir ??= installEditor(this.storageDir).then(
      (dir) => vscode.Uri.file(dir),
      (error) => {
        this.editorDir = null;
        throw error;
      },
    );
    return this.editorDir;
  }

  openCustomDocument(uri) {
    return { uri, dispose() {} };
  }

  async resolveCustomEditor(document, panel) {
    if (await reopenBesideIfShared(document.uri, panel)) return;
    const { webview } = panel;
    let editorDir;
    try {
      editorDir = await this.editor();
    } catch (error) {
      webview.html = `<p>ibisOffice を準備できませんでした: ${error.message}</p>`;
      vscode.window.showErrorMessage(`Office Preview: ${error.message}`);
      return;
    }
    const uri = document.uri;
    const docDir = vscode.Uri.file(path.dirname(uri.fsPath));
    const name = path.basename(uri.fsPath);
    webview.options = { enableScripts: true, localResourceRoots: [editorDir, this.mediaDir, docDir] };
    webview.html = this.html(webview, editorDir);

    // The webview fetches the file itself: a fetch always yields an ArrayBuffer, which ibisOffice wants.
    const send = () => {
      const version = String(Date.now());
      const url = `${webview.asWebviewUri(uri)}?v=${version}`;
      webview.postMessage({ type: 'load', name, url, version });
    };

    // Rebuilds rewrite the file; wait until the writes settle before reloading.
    let timer;
    const reload = () => {
      clearTimeout(timer);
      timer = setTimeout(send, 500);
    };
    const watcher = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(docDir, name));
    watcher.onDidChange(reload);
    watcher.onDidCreate(reload);

    webview.onDidReceiveMessage((msg) => {
      if (msg.type === 'ready') send();
      if (msg.type === 'error') vscode.window.showErrorMessage(`Office Preview: ${msg.message}`);
    });
    panel.onDidDispose(() => {
      clearTimeout(timer);
      watcher.dispose();
    });
  }

  html(webview, editorDir) {
    const editor = webview.asWebviewUri(editorDir);
    const media = webview.asWebviewUri(this.mediaDir);
    const src = webview.cspSource;
    return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${src} 'wasm-unsafe-eval'; style-src ${src} 'unsafe-inline'; img-src ${src} data: blob:; font-src ${src} data: blob:; media-src ${src} blob:; connect-src ${src} https:; worker-src ${src} blob:;">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 100vw; height: 100vh; overflow: hidden; background: #fff; }
  body > canvas { position: fixed; inset: 0; display: block; width: 100%; height: 100%; }
  #status { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; font: 14px system-ui, sans-serif; color: #555; pointer-events: none; }
  #progress { display: none; width: min(320px, 70vw); height: 4px; border-radius: 2px; background: #e3e7ee; overflow: hidden; }
  #progress > div { width: 0; height: 100%; background: #1a5fd6; }
</style>
</head>
<body data-host="${editor}/ibisoffice-host.js">
<div id="status"><span id="status-text">ibisOffice を読み込んでいます…</span><div id="progress"><div></div></div></div>
<script src="${media}/shim.js" data-editor="${editor}"></script>
<script type="module" src="${editor}/main.js"></script>
<script type="module" src="${media}/preview.js"></script>
</body>
</html>`;
  }
}

function activate(context) {
  context.subscriptions.push(
    vscode.window.registerCustomEditorProvider('officePreview.preview', new OfficePreviewProvider(context), {
      // Keep the editor (a large wasm) alive while the tab is hidden.
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand('officePreview.openExternal', openExternal),
  );
}

module.exports = { activate };
