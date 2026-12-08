## Developer Code Scan Results

対象: make-you-chic-ui(未登録のプロジェクトルートリポジトリ)。スキャン幅: フルリスキャン(`./`)。深さ: Minimal。基準コミット: a4b6e3bc6232cfd2225cfa26fec94fc288afbcd8(2026-12-09)。依存ライブラリ最新化(インテント deps-update)の完了後に、古くなったコード知識ベースを作り直すための調査。テスト・ビルド・lint は実行していない(結果は `construction/build-and-test/test-results.md` の記録を引用)。

### Scan Coverage
- **Analyzed deeply**:
  - `package.json`、`package-lock.json`(直接依存の解決版・peer・engines を読み取り)、`tsconfig.base.json`
  - `eslint.config.js`、`.oxlintrc.json`、`.prettierrc.json`、`.prettierignore`、`.stylelintrc.json`、`.stylelintignore`、`.gitignore`(AI-DLC の印付き区画を除く)
  - `README.md`、`docs/integration-guide.md`、`LICENSE`
  - `packages/make-you-chic-ui/`(package.json、vite / vitest / tsconfig 設定、`src/index.ts`、`src/theme/`、`src/utils/`、`src/components/` 20 ディレクトリ、`src/types/`)
  - `packages/sample-app/`(package.json、vite / vitest / tsconfig 設定、`index.html`、`src/main.tsx`、`src/App.tsx`、`src/pages/`、`src/screen-patterns/`)
- **Skimmed only**:
  - `html-demo/`(ファイル一覧と構成のみ)
  - `.idea/`(コミット済み IDE 設定。ファイル一覧のみ)
  - `.obsolete/`(旧ワークフローの文書。コードではない。一覧のみ)
- **Left out**:
  - `node_modules/`(依存)
  - `packages/*/dist/`(ビルド出力)
  - `coverage/`(テスト出力)
  - `reference/`(`.gitignore` 対象)
  - `.claude/`、`aidlc/`(AI-DLC 自身のインストールとワークスペース)

### Packages Found
- make-you-chic-ui-workspace(ルート)— npm workspaces ルート(private)— JSON — 開発ツールの共有とスクリプト集約
- make-you-chic-ui — ライブラリ(private、Apache-2.0)— TypeScript / TSX / CSS — デザインシステム本体。Vite library mode で ESM・CJS・CSS・型定義を出力
- sample-app — SPA(private、Apache-2.0)— TypeScript / TSX / CSS — ライブラリの動作確認アプリ(react-router、6 ルート)
- html-demo(パッケージではない)— 静的 HTML / CSS — Node.js 不要のデザイン確認用デモ

### Build System
- **Type**: npm workspaces(`packages/*`)、lockfileVersion 3。ビルドは `tsc -b && vite build`
- **Config Files**: `package.json` ×3、`package-lock.json`、`tsconfig.base.json`、`packages/*/tsconfig.json`、`packages/*/vite.config.ts`、`packages/*/vitest.config.ts`、`packages/*/vitest.setup.ts`
- **Build Dependencies**: sample-app → make-you-chic-ui(`dependencies: "*"` で宣言。実際は Vite・Vitest・tsconfig `paths` の alias で `../make-you-chic-ui/src/index.ts` を直接参照し、`dist/` を必要としない)。両パッケージ → ルートの開発ツール(hoist)

### APIs Discovered
- ネットワーク API — なし(HTTP / GraphQL / gRPC なし)
- npm パッケージエクスポート — `packages/make-you-chic-ui/src/index.ts` — 値 28 個(コンポーネント・フック・関数)+ 型。`exports` は `.` と `./style.css`
- CSS API — `src/theme/tokens.css`・`semantic.css` — `<html>` の `data-theme` / `data-brand` / `data-font-family` / `data-font-size` とセマンティックトークン
- localStorage キー — `design-system-theme` / `-brand` / `-font-family` / `-font-size`、`design-system-appshell-collapsed`
- sample-app ルート — `packages/sample-app/src/App.tsx` — `/login`、`/`(→`/catalog`)、`/catalog`、`/users`、`/users/:id`、`/theme`

### Frameworks & Libraries
(宣言範囲 → `package-lock.json` の解決版)
- react / react-dom — peer `^19.0.0`、dev・dep `^19.3.1` → 19.3.1 — UI ランタイム
- react-router — `^8.5.3` → 8.5.3 — sample-app のルーティング
- @fontsource/noto-sans-jp・noto-serif-jp — `^5.3.2` → 5.3.2 — sample-app の Web フォント
- typescript — `^6.0.3` → 6.0.3 — 型検査(6.0 系に据え置き)
- vite — `^8.4.2` → 8.4.2、@vitejs/plugin-react `^6.3.1` → 6.3.1、vite-plugin-dts `^5.1.2` → 5.1.2 — ビルド
- vitest — `^5.1.2` → 5.1.2、jsdom `^31.0.1` → 31.0.1、@testing-library/react `^16.3.3` → 16.3.3、@testing-library/user-event `^14.6.14` → 14.6.14、@testing-library/jest-dom `^8.0.0` → 8.0.0、vitest-axe `^0.1.0` → 0.1.0、fast-check `^4.11.0` → 4.11.0 — テスト
- oxlint `^1.97.0` → 1.97.0、eslint `^10.16.0` → 10.16.0、@typescript-eslint/parser `^8.75.0` → 8.75.0、eslint-plugin-react-hooks `^7.1.1` → 7.1.1、stylelint `^18.2.0` → 18.2.0、stylelint-config-standard `^41.1.0` → 41.1.0、prettier `^3.10.2` → 3.10.2 — 品質ツール
- @types/node `^26.6.11` → 26.6.11、@types/react `^19.3.3` → 19.3.3、@types/react-dom `^19.3.0` → 19.3.0 — 型定義

### Test Coverage
- **Test Directories**: 実装に隣接(`*.test.ts(x)`)。ライブラリ 26 ファイル(コンポーネント 20、theme 4、tableLogic、computeFloatingPosition)、sample-app 4 ファイル(screen-patterns)
- **Test Frameworks**: Vitest 5(jsdom、globals、`css: false`)、Testing Library、vitest-axe(ライブラリのみ)、fast-check
- **Coverage Config**: absent(`@vitest/coverage-*` 未導入、閾値なし)
- **最新の実行記録**: 308 件(291 + 17)すべて成功(`construction/build-and-test/test-results.md`、2026-12-09)

### Code Quality Indicators
- **Linting**: oxlint(`.oxlintrc.json`)+ ESLint(`eslint.config.js`、react-hooks のみ)+ stylelint(`.stylelintrc.json`)+ Prettier(`.prettierrc.json`)。ignore 設定は `.claude` / `aidlc` / `.obsolete` を除外済み。記録上 lint・lint:css・format:check はすべて 0 件
- **CI/CD**: なし(パイプラインファイルなし。docs でスコープ外と明記)
- **Documentation**: README.md と docs/integration-guide.md(日本語)あり。全ソースに Apache-2.0 ヘッダ。JSDoc が設計判断を参照

### Technical Debt Signals
- TypeScript 6.0 据え置き: `@typescript-eslint/parser@8.75.0` の peer `typescript >=4.8.4 <6.1.0`(package-lock.json)
- `engines` 未宣言: jsdom 31・stylelint 18・stylelint-config-standard 41 が Node `^22.22.2 || ^24.15.0 || >=26.0.0`、vitest 5 が `^22.12.0 || ^24.0.0 || >=26.0.0` を要求(package-lock.json)
- vitest-axe 0.1.0(0.x のまま)
- 古い参照: README.md 5・37 行目と docs/integration-guide.md 5 行目が `aidlc-docs/` を参照(実体は `.obsolete/aidlc-docs/`)。`Table.tsx` 94 行目・`ThemeProvider.tsx` 90 行目の JSDoc も同様。docs/integration-guide.md 361 行目が存在しない `.claude/skills/layout-css/SKILL.md` を参照。`src/index.ts` 105〜108 行目が @fontsource を「this package's dependencies」と記載(実際は利用側)
- `forwardRef` 使用 10 ファイル(React 19 では ref を通常 prop で受けられる)
- Tooltip の `cloneElement` が子の `onMouseEnter` / `onFocus` 等を上書き(`Tooltip.tsx` 84〜96 行目)
- 大きめのファイル: `Table.tsx` 485 行、`Sidebar.tsx` 282 行、`Dropdown.tsx` 257 行
- 抑制コメント 7 件(eslint-disable 3、oxlint-disable 3、`@ts-expect-error` 1)。いずれも理由付き。TODO / FIXME / HACK 0 件
- カバレッジ計測なし、CI なし

## Handoff Summary
- **Intent-relevant finding**: 3 つの `package.json` の宣言範囲は更新済みで、`package-lock.json` の解決版はすべて宣言の下限と一致する(例: jest-dom 8.0.0、jsdom 31.0.1、stylelint 18.2.0、stylelint-config-standard 41.1.0)。ルート `package.json` に `overrides` はなく(1〜38 行目)、minimatch は上流経由で 11.0.11、cross-spawn は 7.1.2 に単一解決されている。lint 系の ignore は `.prettierignore` 4〜6 行目、`eslint.config.js` 29 行目、`.oxlintrc.json` 7 行目で AI-DLC と `.obsolete/` を除外している。
- **Risks / follow-up**: TypeScript の上限(parser の peer `<6.1.0`)は残る。jsdom 31 と stylelint 18 によって開発時の Node の下限が 22.22.2 に上がったが、`engines` は未宣言。docs と README の古いリンク(`aidlc-docs/`、`.claude/skills/layout-css/`)は未修正。
