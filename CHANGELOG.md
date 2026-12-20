# Change Log

All notable changes to the "office-preview" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-12-21

### Added

- **Open with Default App** command, in the Explorer context menu and on the title bar of a preview: opens the file with the default application of the PC, such as Word. In a Dev Container it needs `LOCAL_WORKSPACE_FOLDER` in the container.

## [0.2.2] - 2026-12-20

### Fixed

- The italic letters of formulas were drawn as boxes. The preview now gives ibisOffice a maths font (STIX Two Math, included).

## [0.2.1] - 2026-12-20

### Fixed

- With `officePreview.openBeside` and `workbench.editor.revealIfOpen` both on, the preview could leave an empty group on the right instead of opening there.

## [0.2.0] - 2026-12-20

### Added

- `officePreview.openBeside` setting: when a file opens in a group that already has other tabs, the preview is shown in the group to the right.

## [0.1.2] - 2026-12-20

### Changed

- The download notification no longer shows a fixed size, since the size depends on the ibisOffice version.

## [0.1.1] - 2026-12-20

### Added

- An icon for the Extensions view and the Marketplace.

## [0.1.0] - 2026-12-20

### Added

- Opens `.docx`, `.xlsx` and `.pptx` files read-only in an editor tab rendered by ibisOffice.
- Uses the latest ibisOffice release on the npm registry: it is downloaded when a new version is found, checked against its integrity and kept until the next version. It is not bundled in the extension.
- Reloads the preview when the file changes on disk, such as after a Pandoc rebuild.
