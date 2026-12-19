# Office Preview

[English](README.md) | 日本語

Visual Studio Code で Word、Excel、PowerPoint のファイル（`.docx`、`.xlsx`、`.pptx`）をプレビューする拡張機能です。描画には [ibisOffice](https://github.com/ibisjp/ibis-office) を使います。

## 機能

- `.docx`、`.xlsx`、`.pptx` を読み取り専用でエディターのタブに表示します。
- ファイルが更新されると、プレビューを自動で再読み込みします。Pandoc などで再生成した文書は、書き込みが終わった時点で表示に反映されます。
- 文書はエディターのタブ内で描画します。拡張機能が文書を外部に送信することはありません。

## 使い方

1. エクスプローラーで `.docx`、`.xlsx`、`.pptx` のファイルを開きます。Office Preview で表示されます。
2. 別のツールでファイルを再生成、または保存します。プレビューは自動で更新されます。

別のエディターで開くには、コマンドパレット（`Ctrl+Shift+P`、macOS では `Cmd+Shift+P`）から **View: Reopen Editor With...** を実行します。

## 動作の仕組み

ibisOffice は拡張機能に同梱していません。VS Code 起動後の最初のプレビュー時に、npm レジストリで `@ibisjp/ibis-office` の最新版を確認します。その版が未導入であれば、tarball（約 44 MB）をダウンロードし、レジストリが公開する sha512 の integrity で検証してから、拡張機能のグローバルストレージに展開します（約 140 MB）。古い版はその後に削除します。レジストリに接続できない場合は、導入済みの版を使います。

## 制限事項

- 描画は Microsoft Office ではなく ibisOffice によるため、レイアウトが Word、Excel、PowerPoint と異なる場合があります。最終的なレイアウトは Office で確認してください。
- ibisOffice は 1.0 より前の版で、minor バージョンの更新で拡張機能が使うインターフェースが変わる場合があります。その場合、拡張機能を更新するまでプレビューが動作しなくなります。
- 最初のプレビューには npm レジストリへのネットワーク接続が必要です。
- 展開には `tar` コマンドを使います。macOS、Linux、Windows 10 以降に標準で入っています。
- プレビューのタブごとに ibisOffice を読み込むため、多数のプレビューを開くとメモリを多く使います。

## インストール

拡張機能ビュー（`Ctrl+Shift+X`）で **Office Preview** を検索するか、クイックオープン（`Ctrl+P`）で `ext install zero3.office-preview` を実行してください。

## 開発

パッケージのインストールは不要です。VS Code でこのフォルダーを開いて `F5` を押すと、Extension Development Host が起動し、隣の `paper-template` フォルダーを開きます（`.vscode/launch.json` を参照）。

VSIX を作るには `npx @vscode/vsce package` を実行します。含めるファイルは `package.json` の `files` に列挙しています。

### リリース

1. `package.json` のバージョンを上げ、`CHANGELOG.md` にその版の節を追加します。
2. コミットしてから、同じバージョンのタグを push します：`git tag v0.2.0 && git push origin v0.2.0`

`Release` ワークフローが Marketplace に公開し、VSIX を添付した GitHub Release を作成します。Marketplace への公開は Trusted Publishing（OIDC）で行うため、トークンは不要です。publisher `zero3` の管理画面に、このリポジトリの `release.yml` を信頼するポリシーを登録しておきます。

## ライセンス

[AGPL-3.0-only](LICENSE)

- ibisOffice の著作権は ibis inc. にあり、AGPL-3.0-only（または商用ライセンス）で提供されています。実行時にダウンロードするもので、このリポジトリと VSIX には含みません。ibisOffice の名称とロゴは ibis inc. の商標です。[TRADEMARK.md](https://github.com/ibisjp/ibis-office/blob/main/docs/TRADEMARK.md) を参照してください。
- アイコンには Material Symbols の `description` と `visibility` を使っています（[Apache License 2.0](https://github.com/google/material-design-icons)）。
