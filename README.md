# Office Preview

English | [日本語](README.ja.md)

Preview Word, Excel and PowerPoint files (`.docx`, `.xlsx`, `.pptx`) in Visual Studio Code. Rendering is powered by [ibisOffice](https://github.com/ibisjp/ibis-office).

## Features

- Opens `.docx`, `.xlsx` and `.pptx` files read-only in an editor tab.
- Reloads the preview when the file changes on disk, so a document rebuilt by a tool such as Pandoc is shown as soon as it is written.
- Documents are rendered inside the editor tab. The extension does not upload them.

## Usage

1. Open a `.docx`, `.xlsx` or `.pptx` file from the Explorer. It opens in Office Preview.
2. Rebuild or save the file with another tool. The preview reloads by itself.

To open such a file with another editor, run **View: Reopen Editor With...** from the Command Palette (`Ctrl+Shift+P`, or `Cmd+Shift+P` on macOS).

## How it works

ibisOffice is not bundled with the extension. The first preview after VS Code starts looks up the latest `@ibisjp/ibis-office` release on the npm registry. If that version is not installed yet, the extension downloads its tarball (about 44 MB), checks it against the sha512 integrity that the registry publishes, and unpacks it into the extension's global storage (about 140 MB). Older versions are then removed. When the registry cannot be reached, the installed version is used.

## Limitations

- The preview is drawn by ibisOffice, not by Microsoft Office, so layout can differ from Word, Excel or PowerPoint. Check the final layout in Office.
- ibisOffice is before 1.0, and a new minor version can change the interface the extension relies on. A new release can therefore stop the preview from working until the extension is updated.
- The first preview needs a network connection to the npm registry.
- Unpacking uses the `tar` command, which ships with macOS, Linux and Windows 10 or later.
- Each preview tab runs its own copy of ibisOffice, so many open previews use a lot of memory.

## Installation

Search for **Office Preview** in the Extensions view (`Ctrl+Shift+X`), or open Quick Open (`Ctrl+P`) and run `ext install zero3.office-preview`.

## Development

No packages need to be installed. Open this folder in VS Code and press `F5` to launch an Extension Development Host; it opens a sibling folder named `paper-template` (see `.vscode/launch.json`).

To build a VSIX, run `npx @vscode/vsce package`. The files it includes are listed under `files` in `package.json`.

### Releasing

1. Set the new version in `package.json` and add a section for it to `CHANGELOG.md`.
2. Commit, then push a tag with the same version: `git tag v0.2.0 && git push origin v0.2.0`.

The `Release` workflow publishes the version to the Marketplace and creates a GitHub Release with the VSIX attached. It publishes with Trusted Publishing (OIDC), so no token is stored: the `zero3` publisher has a policy on the Marketplace that trusts this repository's `release.yml`.

## License

[AGPL-3.0-only](LICENSE)

- ibisOffice is copyright ibis inc. and licensed under AGPL-3.0-only (or a commercial license). It is downloaded at run time and not included in this repository or the VSIX. The ibisOffice name and logo are trademarks of ibis inc.; see its [TRADEMARK.md](https://github.com/ibisjp/ibis-office/blob/main/docs/TRADEMARK.md).
- The icon uses the Material Symbols `description` and `visibility` ([Apache License 2.0](https://github.com/google/material-design-icons)).
