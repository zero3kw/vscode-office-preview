# Office Preview

English | [日本語](README.ja.md)

Preview Word, Excel and PowerPoint files (`.docx`, `.xlsx`, `.pptx`) in Visual Studio Code. Rendering is powered by [ibisOffice](https://github.com/ibisjp/ibis-office).

## Features

- Opens `.docx`, `.xlsx` and `.pptx` files read-only in an editor tab.
- Reloads the preview when the file changes, for example after a Pandoc rebuild.
- Opens the file with the default application of the PC, such as Word.
- Renders documents inside the editor tab without uploading them.

## Usage

Open a `.docx`, `.xlsx` or `.pptx` file from the Explorer.

To open such a file with another editor, run **View: Reopen Editor With...** from the Command Palette (`Ctrl+Shift+P`, or `Cmd+Shift+P` on macOS).

To open the file with the default application of the PC, such as Word, right-click it in the Explorer and select **Open with Default App**, or use the button on the title bar of the preview.

In a Dev Container, the file must be in a folder of the PC that is mounted as the workspace, and the container needs the path of that folder. Set it in `devcontainer.json` and rebuild the container:

```json
"containerEnv": { "LOCAL_WORKSPACE_FOLDER": "${localWorkspaceFolder}" }
```

The command is not shown in other remote windows, such as GitHub Codespaces, where the file is not on the PC.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `officePreview.openBeside` | `false` | When a file opens in a group that already has other tabs, such as the document being edited, show the preview in the group to the right. |

## Limitations

- The preview is drawn by ibisOffice, not by Microsoft Office, so layout can differ from Word, Excel or PowerPoint.
- The latest ibisOffice release is always used. ibisOffice is before 1.0, and a new minor version can change its interface.
- ibisOffice is downloaded on the first preview and when a new version is released, so a network connection is needed.
- Unpacking ibisOffice needs the `tar` command (included in macOS, Linux and Windows 10 or later).
- Each preview tab loads its own copy of ibisOffice.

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
- Formulas are drawn with [STIX Two Math](https://github.com/stipub/stixfonts) (`media/STIXTwoMath-Regular.otf`), copyright The STIX Fonts Project Authors, licensed under the [SIL Open Font License 1.1](media/STIXTwoMath-OFL.txt).
- The icon uses the Material Symbols `description` and `visibility` ([Apache License 2.0](https://github.com/google/material-design-icons)).
