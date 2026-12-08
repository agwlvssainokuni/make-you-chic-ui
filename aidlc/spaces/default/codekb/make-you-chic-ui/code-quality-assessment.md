# コード品質評価 — make-you-chic-ui

本スキャンではテスト・ビルド・lint を実行していない。数値はソースとコミット記録に基づく。

## テスト

| 項目 | 状況 |
|---|---|
| フレームワーク | Vitest 5(jsdom、globals)+ Testing Library + vitest-axe + fast-check(`technology-stack.md`) |
| 配置 | 実装ファイルに隣接(`*.test.ts(x)`)。ライブラリ: 全 20 コンポーネント + theme(ThemeProvider / contrast / storage / validation)+ utils(computeFloatingPosition)+ tableLogic。sample-app: screen-patterns 4 種 |
| 件数 | `it(` / `test(` の呼び出しは約 266 箇所。直近の更新コミット(4c63d11)の記録ではテスト 298 件が成功 |
| アクセシビリティ | 各コンポーネントのテストで `axe()` による検査(ライブラリのみ。sample-app の setup は vitest-axe を読み込まない) |
| カバレッジ | 計測設定・閾値なし(`@vitest/coverage-*` 未導入) |
| 実行方法 | `npm test`(各ワークスペースの `vitest run`、`NODE_OPTIONS=--no-experimental-webstorage`) |

## Lint・フォーマット

| ツール | 設定 | 評価 |
|---|---|---|
| oxlint | `.oxlintrc.json`: correctness カテゴリ = error、jsx-a11y / react / typescript ルールを個別に error 指定。`jsx_a11y/prefer-tag-over-role` は理由付きで off | good |
| ESLint | `eslint.config.js`: react-hooks recommended のみ(oxlint 未実装の 14 ルールを担保) | good |
| stylelint | standard + NFR2(コンポーネント CSS でのプリミティブ色トークン直接参照を禁止) | good |
| Prettier | `.prettierrc.json`、`format:check` スクリプトあり | good |
| 抑制コメント | eslint-disable 3(`react-hooks/refs` ×2、`exhaustive-deps` ×1)、oxlint-disable 3(`no-autofocus` ×2、型拡張ファイル 1)、`@ts-expect-error` 1(テスト)。いずれも理由コメント付き | good |
| TODO / FIXME / HACK | 0 件 | good |

## CI/CD

なし(`.github/workflows` 等なし)。docs/integration-guide.md で「npm 発行や CI/CD パイプラインはスコープ外」と明記。検証はローカルでの手動実行(コミットメッセージに結果を記録)に依存している。

## ドキュメント

- README.md(日本語、構成・コマンド・使い方)と docs/integration-guide.md(組み込み手順・Provider・フォント・テーマ・制約)が充実。
- ソースの JSDoc が設計判断(Functional Design の質問番号、NFR 番号)を参照しており、意図が追跡しやすい。
- 全ファイルに Apache-2.0 ライセンスヘッダ。

## 品質クイック評価

| 観点 | 評価 | 根拠 |
|---|---|---|
| 命名の明確さ | good | 動詞+名詞の関数名、`is*` / `has*` の真偽値、`mycui-` 接頭辞 |
| 関数サイズ | fair | 大半は小さいが `Table.tsx`(485 行)、`Sidebar.tsx`(282 行)、`Dropdown.tsx`(252 行)は大きめ |
| エラーハンドリング | good | localStorage アクセスは try/catch で安全化、Provider 不在は fail-soft、`main.tsx` は `#root` 不在で明示的に throw |
| テストの存在 | good | 全コンポーネントにテストあり |
| 重複 | fair | html-demo の CSS がライブラリ版の手動コピー(内容は乖離)。sample-app の alias 設定が 3 箇所に重複(コメントで明示) |
| デッドコード | good | 目立った未使用コードなし(`@` エイリアスは設定のみで未使用) |

## 技術的負債

依存更新(本インテント)に関係するもの:

1. **TypeScript 6.0 据え置き**: `@typescript-eslint/parser` の peer 上限 `<6.1.0`(`dependencies.md` §2)。
2. **minimatch override**: 一時的な脆弱性回避策。上流追従後に削除を検討。
3. **vitest-axe 0.1.0**: 0.x のまま更新が止まっているパッケージ。Vitest のメジャー更新ごとに互換リスク。
4. **lint / format の対象範囲**: `.prettierignore` は旧パス(`CLAUDE.md`、`.aidlc-rule-details/`)を指したまま。AI-DLC 移行(83f7a56)で追加された `.claude/`(`.claude/tools/*.ts` を含む)、`aidlc/`、`.obsolete/` は Prettier・oxlint・ESLint の ignore に含まれていない。`npm run lint` / `npm run format:check` の結果が移行前と変わっている可能性がある(未検証)。依存更新の前後比較の前に、変更前ベースラインを取ること。

その他:

5. **forwardRef の多用**: React 19 では ref を通常 prop として受け取れる。将来の React で非推奨化された場合に一括改修が必要。
6. **古い参照**: README が `.obsolete/` へ移動済みの `aidlc-docs/` を、ThemeProvider の JSDoc が `aidlc-docs/construction/...` を参照。`src/index.ts` のコメントが @fontsource を「this package's dependencies」と記載(実際は sample-app 側)。
7. **Tooltip の cloneElement**: 子要素の `onMouseEnter` / `onFocus` 等を上書きする(子側の同名ハンドラが失われる)。
8. **`engines` 未宣言**: 依存側は Node 22.12 以上(react-router は 22.22 以上)を要求するが、ルートに `engines` がない。
9. **カバレッジ計測なし**、**CI なし**。
