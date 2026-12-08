# コード品質評価 — make-you-chic-ui

本スキャンではテスト・ビルド・lint を実行していない。実行結果は、依存ライブラリ最新化の Build and Test の記録(`aidlc/spaces/default/intents/261208-deps-update/construction/build-and-test/test-results.md`、2026-12-09、コミット 06cda86 時点)を引用する。それ以外の数値はソースから数えた。

## テスト

| 項目 | 状況 |
|---|---|
| フレームワーク | Vitest 5 + jsdom 31 + Testing Library + vitest-axe + fast-check(`technology-stack.md`) |
| 配置 | 実装ファイルに隣接(`*.test.ts(x)`)。ライブラリ 26 ファイル: 全 20 コンポーネント + theme 4(ThemeProvider / contrast / storage / validation)+ utils(computeFloatingPosition)+ tableLogic。sample-app 4 ファイル: screen-patterns |
| 件数 | 308 件すべて成功(make-you-chic-ui 291 件、sample-app 17 件、失敗・skip 0)。ソース上の `it(` / `test(` の呼び出しは 266 箇所。これとは別に `it.each` / `test.each` が 10 箇所あり、その展開で実行件数のほうが多くなる |
| アクセシビリティ | 各コンポーネントのテストで `axe()` による検査(ライブラリのみ。sample-app の setup は vitest-axe を読み込まない) |
| カバレッジ | 計測設定・閾値なし(`@vitest/coverage-*` 未導入) |
| 実行方法 | `npm test`(各ワークスペースの `vitest run`、`NODE_OPTIONS=--no-experimental-webstorage`) |

## Lint・フォーマット

| ツール | 設定 | 現在の結果 | 評価 |
|---|---|---|---|
| oxlint | `.oxlintrc.json`: correctness カテゴリ = error、jsx-a11y / react / typescript ルールを個別に error 指定。`jsx_a11y/prefer-tag-over-role` は理由付きで off | `npm run lint` エラー 0 件 | good |
| ESLint | `eslint.config.js`: react-hooks recommended のみ(oxlint 未実装の 14 ルールを担保) | 同上 | good |
| stylelint | standard + NFR2(コンポーネント CSS での色プリミティブトークンの直接参照を禁止) | `npm run lint:css` 0 件(stylelint 18 / config-standard 41 の新ルールでも違反なし) | good |
| Prettier | `.prettierrc.json`、`format:check` スクリプトあり | `npm run format:check` 差分 0 件 | good |
| 抑制コメント | eslint-disable 3(`react-hooks/refs` ×2、`exhaustive-deps` ×1)、oxlint-disable 3(`no-autofocus` ×2、型拡張ファイル 1)、`@ts-expect-error` 1(テスト)。いずれも理由コメント付き | — | good |
| TODO / FIXME / HACK | 0 件 | — | good |

**対象範囲**: lint・format の ignore はそろっている。`.prettierignore` は `.claude/`・`aidlc/`・`.obsolete/`・`dist/`・`node_modules/`・`coverage/`、ESLint の `ignores` と oxlint の `ignorePatterns` は `dist`・`node_modules`・`html-demo`・`.claude`・`aidlc`・`.obsolete` を除外する。stylelint は `lint:css` スクリプトで対象パスを明示する。

## CI/CD

なし(パイプライン定義ファイルなし)。docs/integration-guide.md で「npm 発行や CI/CD パイプラインはスコープ外」と明記している。検証はローカルでの手動実行に依存し、結果はコミットメッセージやワークフロー記録に残している。

## ドキュメント

- README.md(日本語、構成・コマンド・使い方)と docs/integration-guide.md(組み込み手順・Provider・フォント・テーマ・制約)が充実している。ただし古いリンクがある(技術的負債 5)。
- ソースの JSDoc が設計判断(Functional Design の質問番号、NFR 番号)を参照しており、意図を追いやすい。
- ソース・設定ファイルに Apache-2.0 ライセンスヘッダ。

## 品質クイック評価

| 観点 | 評価 | 根拠 |
|---|---|---|
| 命名の明確さ | good | 動詞+名詞の関数名、`is*` / `has*` の真偽値、`mycui-` 接頭辞 |
| 関数サイズ | fair | 大半は小さいが、`Table.tsx`(485 行)、`Sidebar.tsx`(282 行)、`Dropdown.tsx`(257 行)は大きめ |
| エラーハンドリング | good | localStorage アクセスは try/catch で安全化、Provider 不在は fail-soft、`main.tsx` は `#root` 不在で明示的に throw |
| テストの存在 | good | 全コンポーネントにテストあり |
| 重複 | fair | html-demo の CSS がライブラリ版の手動コピー(内容は乖離)。sample-app の alias 設定が 3 箇所に重複(コメントで明示) |
| デッドコード | good | 目立った未使用コードなし(`@` エイリアスは設定のみで未使用) |

## 技術的負債

依存関係に関するもの:

1. **TypeScript 6.0 据え置き**: `@typescript-eslint/parser` の peer 上限 `<6.1.0`(`dependencies.md` §2)。parser が TS 7 に対応したら更新できる。
2. **`engines` 未宣言**: 開発ツールは Node 22.22.2 以上(または 24.15 以上、26 以上)を要求するが、ルートに `engines` がない(`dependencies.md` §2)。古い Node では `npm install` やテストが失敗しうる。
3. **vitest-axe 0.1.0**: 0.x のまま更新が止まっているパッケージ。Vitest のメジャー更新ごとに互換リスクがある。

その他:

4. **forwardRef の多用**(10 ファイル): React 19 では ref を通常 prop として受け取れる。将来の React で非推奨化された場合に一括改修が必要。
5. **古い参照**: README.md(5・37 行目)と docs/integration-guide.md(5 行目)が `.obsolete/` へ移動済みの `aidlc-docs/` を参照。`Table.tsx`(94 行目)と `ThemeProvider.tsx`(90 行目)の JSDoc も `aidlc-docs/construction/...` を参照。docs/integration-guide.md(361 行目)が存在しない `.claude/skills/layout-css/SKILL.md` を参照。`src/index.ts`(105〜108 行目)のコメントが @fontsource を「this package's dependencies」と記載(実際は利用側の依存)。
6. **Tooltip の cloneElement**: 子要素の `onMouseEnter` / `onFocus` 等を上書きする(子側の同名ハンドラが失われる。`Tooltip.tsx` 84〜96 行目)。
7. **カバレッジ計測なし**、**CI なし**。

deps-update で解消したもの(以前の知識ベースにあった項目): minimatch の override(削除済み)、lint・format の ignore 設定の不足(`.claude/`・`aidlc/`・`.obsolete/` を追加済み)、format:check に残っていた 12 ファイルの差分(整形済み)、`npm audit` の指摘 2 件(0 件に解消)。
