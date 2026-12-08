# ビルド手順 — 依存ライブラリ最新化

## 前提

- Node.js は 22.22.0 以上を使う。これは react-router 8 の要件で、vite 8 の要件(`^20.19.0 || >=22.12.0`)もこれで満たせる。
- npm は workspaces に対応した版(npm 7 以上)を使う。
- 環境変数、設定ファイル、ローカルのサービスは不要。

## 依存のインストール

ワークスペースのルートで、次のどちらかを実行する。

```bash
npm ci        # package-lock.json に従ってインストール(通常はこちら)
npm install   # lock を作り直す場合(依存更新のとき)
```

依存を更新するときは、これまでの手順に合わせて `node_modules`(ルートと `packages/*/`)と `package-lock.json` を削除してから `npm install` する(クリーンインストール)。

## ビルド

```bash
npm run build             # ライブラリ(packages/make-you-chic-ui)を dist/ にビルドする
npm run sample-app:build  # sample-app をビルドする
```

## ビルドの確認

- 両方のコマンドが終了コード 0 で終わる。
- `packages/make-you-chic-ui/dist/index.d.ts` が出力されている。
- 静的検査: `npm run lint`、`npm run lint:css`、`npm run format:check` がエラー 0 件で終わる。
- 依存の確認: `npm audit` が 0 件で、`npm outdated` の差分が typescript(据え置き)だけである。

## よくある問題

- **TypeScript 7 に上げると lint が失敗する**: @typescript-eslint/parser 8.75.0 は `typescript <6.1.0` にしか対応していない。parser が対応するまで、typescript は `^6.0.3` に据え置く。
- **lint や format:check が `.claude/`・`aidlc/`・`.obsolete/` を検査してしまう**: これらは除外設定(`.prettierignore`・`eslint.config.js`・`.oxlintrc.json`)に入っている。新しいツール用のディレクトリを追加したときは、除外設定も合わせて更新する。
- **`@napi-rs/canvas` がない旨の表示**: jsdom 31 の任意の peer。今のテストでは不要。
