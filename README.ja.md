# Office Preview

[English](README.md) | 日本語

Visual Studio Code で Word、Excel、PowerPoint のファイル（`.docx`、`.xlsx`、`.pptx`）をプレビューする拡張機能です。描画エンジンは [ibisOffice](https://github.com/ibisjp/ibis-office) です。

## 機能

- `.docx`、`.xlsx`、`.pptx` を読み取り専用でエディタータブに表示します。
- Pandoc などでファイルを再生成すると、プレビューを自動リロードします。
- PC の既定のアプリ（Word など）でファイルを開きます。
- 文書を外部に送信せず、エディタータブ内で描画します。

## 使い方

エクスプローラーで `.docx`、`.xlsx`、`.pptx` を選択します。

別のエディターで表示する場合は、コマンドパレット（`Ctrl+Shift+P`、macOS は `Cmd+Shift+P`）で **View: Reopen Editor With...** を実行します。

PC の既定のアプリ（Word など）で開く場合は、エクスプローラーでファイルを右クリックして **既定のアプリで開く** を選択するか、プレビューのタイトルバーのボタンを使用します。

Dev Container では、ファイルが、ワークスペースとしてマウントした PC のフォルダーにあることと、コンテナーにそのフォルダーのパスを渡すことが必要です。`devcontainer.json` に次の設定を追加し、コンテナーをリビルドします。

```json
"containerEnv": { "LOCAL_WORKSPACE_FOLDER": "${localWorkspaceFolder}" }
```

GitHub Codespaces など、ほかのリモートウィンドウでは、ファイルが PC にないため、このコマンドを表示しません。

## 設定

| 設定 | 既定値 | 説明 |
| --- | --- | --- |
| `officePreview.openBeside` | `false` | 編集中の文書など、ほかのタブがあるグループでファイルを開いたとき、右のグループにプレビューを表示します。 |

## 制限事項

- 描画エンジンが Microsoft Office と異なるため、レイアウトに差異が出る場合があります。
- 常に最新版の ibisOffice を使用します。ibisOffice は 1.0 未満で、minor バージョンの更新でインターフェースが変わることがあります。
- 初回プレビュー時と ibisOffice の新バージョン公開時に ibisOffice をダウンロードするため、ネットワーク接続が必要です。
- ibisOffice の展開に `tar` コマンド（macOS、Linux、Windows 10 以降に標準搭載）が必要です。
- プレビューのタブごとに ibisOffice を読み込みます。

## インストール

拡張機能ビュー（`Ctrl+Shift+X`）で **Office Preview** を検索してください。またはクイックオープン（`Ctrl+P`）で `ext install zero3.office-preview` を実行してください。

## 開発

パッケージのインストールは不要です。VS Code でこのフォルダーを開いて `F5` を押すと、Extension Development Host が隣接フォルダー `paper-template` を開いた状態で起動します（`.vscode/launch.json` を参照）。

VSIX の作成は `npx @vscode/vsce package` です。同梱ファイルは `package.json` の `files` で指定します。

### リリース

1. `package.json` のバージョンを更新し、`CHANGELOG.md` に同バージョンの節を追加します。
2. コミット後、同じバージョンのタグを push します：`git tag v0.2.0 && git push origin v0.2.0`

`Release` ワークフローが、Marketplace への公開と、VSIX を添付した GitHub Release の作成を実行します。Marketplace への公開は Trusted Publishing（OIDC）のため、トークンは不要です。publisher `zero3` の管理画面に、このリポジトリの `release.yml` を許可するポリシーを登録済みです。

## ライセンス

[AGPL-3.0-only](LICENSE)

- ibisOffice の著作権は ibis inc. にあります。ライセンスは AGPL-3.0-only（または商用ライセンス）です。実行時にダウンロードし、このリポジトリと VSIX には同梱していません。ibisOffice の名称とロゴは ibis inc. の商標です（[TRADEMARK.md](https://github.com/ibisjp/ibis-office/blob/main/docs/TRADEMARK.md)）。
- 数式は [STIX Two Math](https://github.com/stipub/stixfonts)（`media/STIXTwoMath-Regular.otf`）で描画します。著作権は The STIX Fonts Project Authors にあり、ライセンスは [SIL Open Font License 1.1](media/STIXTwoMath-OFL.txt) です。
- アイコンは Material Symbols の `description` と `visibility` を使用しています（[Apache License 2.0](https://github.com/google/material-design-icons)）。
