# Office Preview

VS Code内でWord、Excel、PowerPointのファイル（`.docx`、`.xlsx`、`.pptx`）をプレビューする拡張。描画は [ibisOffice](https://github.com/ibisjp/ibis-office)（Powered by ibisOffice）。

- `.docx`、`.xlsx`、`.pptx` を開くと読み取り専用で表示
- ファイルが更新されると自動で再読み込み（Pandocの再ビルド向け）
- 文書はWebview内で処理し、外部に送信しない

## 初回のダウンロード

ibisOfficeは拡張に同梱しない。VS Code起動後の最初のプレビュー時に npm レジストリで `@ibisjp/ibis-office` の最新版を確認し、手元にない版ならtarball（約44MB）をダウンロードして、レジストリが示すハッシュ（sha512）で検証してから、VS Codeの拡張用ストレージに展開する（約140MB）。古い版は削除する。レジストリに接続できないときは手元の版を使う。展開には `tar` コマンドを使う（macOS、Linux、Windows 10以降に標準搭載）。

ibisOfficeは1.0.0より前のため、minorの版が上がると埋め込みAPIが変わり、プレビューが動かなくなることがある。

## 開発

VS Codeでこのフォルダを開き、コマンドパレットの「Debug: Start Debugging」（F5）を実行すると、`../paper-template` を開いた拡張開発ホストが起動する。依存パッケージのインストールは不要。

## パッケージ

```bash
npx @vscode/vsce package   # office-preview-<version>.vsix を生成（同梱物は package.json の files）
code --install-extension office-preview-0.1.0.vsix
```

## リリース

`package.json` の `version` と CHANGELOG.md を更新してコミットし、同じ番号のタグ（例 `v0.1.0`）をpushする。GitHub Actions がMarketplaceへ公開し、`.vsix` を添付したGitHub Releaseを作る。Marketplaceへの公開は Trusted Publishing（OIDC）で行うため、トークンは不要。publisher `zero3` の管理画面に、このリポジトリの `release.yml` を信頼するポリシーを登録しておく。

## ライセンス

AGPL-3.0-only。ibisOffice（Copyright (c) ibis inc.、AGPL-3.0-only）は同梱せず、実行時にダウンロードする。ibisOfficeの名称とロゴは ibis inc. の商標であり、[TRADEMARK.md](https://github.com/ibisjp/ibis-office/blob/main/docs/TRADEMARK.md) に従う。
