# ビルド手順 — ドキュメント最新化

## 前提

- Node.js 22.22.2 以上。開発ツール(jsdom 31・stylelint 18)が要求する版で、`README.md` と組み込みガイドにも書いてある。
- 環境変数、設定ファイル、ローカルのサービスは不要。

## インストールとビルド

```bash
npm ci
npm run build             # ライブラリ(dist/ に ESM・CJS・CSS・型定義を出力)
npm run sample-app:build  # sample-app
```

## ビルドの確認

- 両方のコマンドが終了コード 0 で終わり、`packages/make-you-chic-ui/dist/index.d.ts` が出力される。
- 静的検査として、`npm run format:check`・`npm run lint`・`npm run lint:css` がエラー 0 件で終わる。

## HTML 版デモの確認

- `html-demo/` にビルドはない。ブラウザで直接開いて確認する。
- ブラウザの拡張機能などでファイルを直接開けない場合は、ローカルのサーバーで配信して開く。
  - 例: `python3 -m http.server 8765 --bind 127.0.0.1 --directory html-demo` を実行し、`http://127.0.0.1:8765/index.html` を開く。

## よくある問題

- **古い Node でインストールやテストが失敗する**: Node 22.22.2 以上に上げる。
- **html-demo のコントラストが React 版と違う**: `html-demo/assets/semantic.css` のトークンが、`packages/make-you-chic-ui/src/theme/semantic.css` と揃っているかを確かめる(トークン名の差は 0 件であること)。
