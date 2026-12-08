# テスト手順 — ドキュメント最新化

## テストの基盤

- この作業でコードの動作は変えないので、新しいテストファイルは作らない。
- 回帰の確認には、既存のテスト(Vitest・jsdom、308 件)と両パッケージのビルドを使う。
- 要件ごとの確認は、下の表のコマンドで行う。

## 実行コマンド

どのコマンドも、ワークスペースのルートからそのまま実行する。

### 回帰の確認(NFR2、FR5)

```bash
npm run test -w make-you-chic-ui
npm run test -w sample-app
npm run build
npm run sample-app:build
```

合否: テストは 291 件と 17 件がすべて成功し、両方のビルドが成功する。

### 要件ごとの確認

| 要件 | コマンド・方法 | 合否 |
|---|---|---|
| NFR3 | `npm run format:check`、`npm run lint`、`npm run lint:css` | すべてエラー 0 件 |
| NFR2・FR5 | `git diff --stat <作業開始時のコミット> -- packages` | 変更は `src/index.ts` と `src/theme/useTheme.ts` だけで、どちらもコメント行だけ |
| NFR4 | `grep -rn "obsolete" README.md docs html-demo` | 該当なし |
| NFR4 | `grep -rnoE "\]\([^)#]+\)" README.md docs` で拾った相対リンクを、1 つずつファイルの存在で確かめる | すべて実在する |
| FR2.1 | `src/index.ts` の export を数え、ガイドに各値の記載があることを確かめる | 記載のない値が 0 件 |
| FR2・NFR1 | ガイドに出てくる props 名(バッククォートで囲んだ識別子)を、`packages/make-you-chic-ui/src` の型定義から検索する | ソースにない props 名が 0 件 |
| FR1.4 | `grep -oE "\*\*(FR\|NFR)[0-9]+" docs/requirements.md` を、変更の前後で比べる | ID の一覧が同じ |
| FR4.1 | `html-demo/assets/semantic.css` と `packages/make-you-chic-ui/src/theme/semantic.css` のトークン名を比べる | React 版にあって html-demo にないトークンが 0 件 |
| FR4.2 | アイコン一覧ページの SVG の数と名前を、`src/components/Icon/registry.ts` と比べる | 24 種がすべて揃っている |
| FR4.9 | `grep -rn "Web UI デザインシステム" html-demo docs README.md` | 該当なし |
| FR4 共通 | 各 html-demo ページをブラウザで開き、対象の部品が表示されること、コンソールにエラーがないことを目で確かめる | 表示が崩れず、エラーなし |

## カバレッジの目標

- カバレッジの閾値は設けない(express スコープで、テストの方針は Minimal)。

## モックとテストデータ

- 使わない。

## 新しいテストファイルを作らない理由

- 変更の中心はドキュメントと静的な HTML で、ライブラリの動作は変えない。
- 正しさは、ソースとの突き合わせ、静的検査、ブラウザでの表示の確認で検証する。
