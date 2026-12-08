## Developer Code Scan Results

対象: make-you-chic-ui(プロジェクトルートのリポジトリ、`./`)、コミット 496fccb26b6b9a3b3678ed92bae745f800de6623、2026-12-09。インテント docs-refresh(express、Minimal)のためのフルリスキャン。テスト・ビルド・lint は実行していない。

### Scan Coverage
- **Analyzed deeply**:
  - `packages/make-you-chic-ui/src/index.ts`(公開バレル。値・型エクスポートを 1 件ずつ確認)
  - `packages/make-you-chic-ui/src/theme/`(ThemeProvider.tsx・useTheme.ts・types.ts・validation.ts・storage.ts、CSS はカスタムプロパティ名の一覧)
  - `packages/make-you-chic-ui/src/components/`(20 コンポーネントの全 `*.tsx` と `index.ts`、`Icon/registry.ts`、`Table/tableLogic.ts`・`CellEditor.tsx`、`Modal/ModalStackContext.tsx`、`AppShell/{AppShellContext,Sidebar,Topbar}.tsx`、`FormField/useFieldProps.ts`。props・既定値・ラベル既定文言を確認)
  - `packages/make-you-chic-ui/src/utils/`(useControllableState・useFocusTrap・computeFloatingPosition)
  - `packages/make-you-chic-ui/{package.json,vite.config.ts,vitest.config.ts}`
  - `packages/sample-app/{package.json,vite.config.ts,vitest.config.ts}`、`packages/sample-app/src/{main.tsx,App.tsx,pages/CatalogPage.tsx}`
  - `docs/requirements.md`、`docs/integration-guide.md`、`docs/skills/layout-css/SKILL.md`、`README.md`
  - `html-demo/`(index と 9 ページの body・スクリプト、`assets/tokens.css`・`semantic.css` のカスタムプロパティ名)
  - ルートの `package.json`、`tsconfig.base.json`、`eslint.config.js`、`.oxlintrc.json`、`.stylelintrc.json`、`.prettierrc.json`、`.prettierignore`、`.stylelintignore`
- **Skimmed only**:
  - `packages/sample-app/src/pages/{LoginPage,ThemeSettingsPage,UserListPage,UserDetailPage}.tsx`、`packages/sample-app/src/screen-patterns/`(export・props・ライブラリ部品の使用箇所を抽出して確認)
  - `packages/*/src/**/*.test.ts(x)`(テスト呼び出し箇所の数のみ)
  - `packages/make-you-chic-ui/src/components/**/*.css`、`html-demo/**/*.html` の `<style>` ブロック(feedback-demo のみ通読)
  - `html-demo/assets/fonts/`(woff2・OFL・README。名前のみ)
  - `.idea/`、`.obsolete/`(中身は開かず、存在のみ)
  - 前回スキャン(コミット a4b6e3b)以降の差分: `git diff --stat a4b6e3b 496fccb` で、設定・依存・テストは未変更、変更はコメント・docs・html-demo の title のみであることを確認
- **Left out**:
  - `node_modules/`
  - `packages/*/dist/`
  - `coverage/`
  - `package-lock.json`(依存の解決版は前回の知識ベースから引き継ぎ。ロックファイルは 496fccb まで未変更)
  - AI-DLC 自身の `.claude/`・`aidlc/`(および `.gitignore` の AI-DLC ブロック)

### Packages Found
- make-you-chic-ui — npm workspace パッケージ(ライブラリ、private、Apache-2.0) — TypeScript / React / CSS — 配布対象のデザインシステム本体。`src/index.ts` の単一バレルから 28 個の値と 50 個の型を公開
- sample-app — npm workspace パッケージ(SPA、private) — TypeScript / React — ライブラリの動作確認。6 ルート(`/login` 以外は AppShell レイアウト)
- make-you-chic-ui-workspace — ルート(private) — 開発ツールの devDependencies と横断スクリプトのみ
- html-demo — ビルドなしの静的サイト — HTML / CSS / バニラ JS — Node.js 不要のデザイン確認用デモ(10 ページ)
- docs — Markdown — 要件・組み込みガイド・利用側向け Skill

### Build System
- **Type**: npm workspaces + Vite 8(library mode、ES + CJS)+ `tsc -b`(型検査)+ vite-plugin-dts(型定義)
- **Config Files**: `package.json`(ルート・2 パッケージ)、`tsconfig.base.json`、`packages/*/tsconfig.json`、`packages/*/vite.config.ts`、`packages/*/vitest.config.ts`、`packages/*/vitest.setup.ts`
- **Build Dependencies**: sample-app → make-you-chic-ui(`dependencies: "*"`、実際は Vite・Vitest・tsconfig `paths` の alias で `../make-you-chic-ui/src/index.ts` を直接参照)。ルートの devDependencies は両パッケージへ hoist

### APIs Discovered
- npm パッケージ JS/TS API — `packages/make-you-chic-ui/src/index.ts` — 値 28(コンポーネント 24(Provider 3 つを含む)・フック 3・関数 1)、型 50
- CSS API — `make-you-chic-ui/style.css`(= `dist/index.css`)— `<html>` の `data-theme` / `data-brand` / `data-font-family` / `data-font-size`、プリミティブ・セマンティックの CSS カスタムプロパティ、`mycui-` 接頭辞のクラス
- localStorage キー — `design-system-theme` / `-brand` / `-font-family` / `-font-size`、`design-system-appshell-collapsed`
- HTTP 等のネットワーク API — なし

### Frameworks & Libraries
- react / react-dom — peer `^19.0.0`、dev `^19.3.1` — UI ランタイム
- react-router — `^8.5.3`(sample-app のみ) — SPA ルーティング
- @fontsource/noto-sans-jp・noto-serif-jp — `^5.3.2`(sample-app のみ) — Web フォント
- vite — `^8.4.2`、@vitejs/plugin-react `^6.3.1`、vite-plugin-dts `^5.1.2` — ビルド
- typescript — `^6.0.3` — 型検査(@typescript-eslint/parser の上限で 6.0 系に据え置き)
- vitest `^5.1.2`、jsdom `^31.0.1`、@testing-library/react `^16.3.3`・user-event `^14.6.14`・jest-dom `^8.0.0`、vitest-axe `^0.1.0`、fast-check `^4.11.0` — テスト
- oxlint `^1.97.0`、eslint `^10.16.0` + eslint-plugin-react-hooks `^7.1.1`、stylelint `^18.2.0` + config-standard `^41.1.0`、prettier `^3.10.2` — 品質

### Test Coverage
- **Test Directories**: 実装ファイルに隣接(`packages/make-you-chic-ui/src/**/*.test.ts(x)` 26 ファイル、`packages/sample-app/src/screen-patterns/**/*.test.tsx` 4 ファイル)
- **Test Frameworks**: Vitest(jsdom、globals、`css: false`)、Testing Library、vitest-axe(ライブラリのみ)、fast-check
- **Coverage Config**: absent(`@vitest/coverage-*` 未導入、閾値なし)

### Code Quality Indicators
- **Linting**: oxlint(`.oxlintrc.json`)+ ESLint(`eslint.config.js`、react-hooks recommended のみ)、stylelint(`.stylelintrc.json`、コンポーネント CSS で色プリミティブの直接参照を禁止)、Prettier(`.prettierrc.json`)
- **CI/CD**: なし(パイプライン定義ファイルなし)
- **Documentation**: README.md・docs/requirements.md・docs/integration-guide.md・docs/skills/layout-css/SKILL.md(すべて日本語)。ソースの JSDoc は充実し、要件 ID(FR*/NFR*)を `docs/requirements.md` へ向けて参照している

### Technical Debt Signals
- ドキュメントと現行 API の乖離(インテントの主題): integration-guide は 20 コンポーネント中 Button / FormField / TextInput / Table / AppShell / Dropdown / Modal / useTheme の例しかなく、Table の `labels`・`renderDetail`・`onCellEdit`・選択、Modal の `role`・`closeOnBackdropClick`・`closeLabel`、Alert・Tooltip・Tabs・Avatar・Badge・Toast の使い方、Icon 名の一覧がない(`docs/integration-guide.md` 127〜320 行目)
- integration-guide 353 行目「全コンポーネントは`className`/`style`propsを受け付けます」は不正確: Modal・Tooltip・Tabs・Table・AppShell・ToastProvider は `className` を受け付けず、Dropdown は `menuClassName` / `menuStyle` のみ
- docs/requirements.md の FR1 に、後から追加された機能(Table の行詳細展開・`labels`、Modal の `role="alertdialog"`・`finalFocusRef`、Dropdown の `disabled`・`description`・`menuClassName`、AppShell の `navSections`(N 階層)・`logo`・`navLabels`・`topbarLabels`、RadioGroup の `legend`・`lang`、Icon 24 種)が記載されていない。FR9 は「3 画面」だが sample-app には `/login` と `/users/:id` もある
- html-demo は React 版より大きく遅れている(Icon 24 種中 6 種、Button は primary/secondary のみ、Alert はバリアントなし、AppShell は平らな 2 項目で絵文字アイコン、Table に行選択・列幅調整・行詳細なし 等。詳細は component-inventory.md)。`html-demo/assets/semantic.css` には `--color-primary-text`・`--color-success-text`・`--color-danger-text`・`--color-sidebar-active-border` など 10 個のセマンティックトークンがない
- `packages/make-you-chic-ui/src/index.ts` 103〜107 行目のコメントが @fontsource を「(this package's dependencies)」と記載(実際は利用側の依存で、FR8 と矛盾)
- `useTheme.ts` 40 行目の JSDoc が旧設計書の「NFR Requirements: fail-soft」を参照(`docs/requirements.md` に該当項目なし)
- `AppShellContextValue` 型が未 export(`useAppShell()` の戻り値型を利用側が名前で参照できない)。`ToastItem` は export されているが、公開 API のどこからも返されない
- `Table/index.ts` は tableLogic の 4 関数を export するが、ルートバレルからは再 export されない(非公開扱いで一貫しているが、内部 index と公開面がずれている)
- Tooltip / Dropdown の `cloneElement` が子要素の `onMouseEnter` / `onFocus` / `onClick` 等を上書きする
- `forwardRef` の使用 10 ファイル(React 19 では ref を通常 prop として受け取れる)
- TODO / FIXME / HACK: 0 件

## Handoff Summary
- **Intent-relevant finding**: 公開 API(`packages/make-you-chic-ui/src/index.ts` 19〜101 行目)は 28 値・50 型で、ラベル差し替え prop は `TableProps.labels`(7 項目)・`AppShellProps.navLabels`(4 項目)・`AppShellProps.topbarLabels`(3 項目)・`ModalProps.closeLabel`・`AlertProps.dismissLabel` の 5 系統ある。docs/integration-guide.md はこのうち `navLabels` と `topbarLabels` しか説明しておらず(222・234 行目)、Table の `labels`(`Table.tsx` 34〜52 行目)・`closeLabel`(`Modal.tsx` 40 行目)・`dismissLabel`(`Alert.tsx` 42 行目)は記載がない。html-demo は 10 ページあるが、どれも後から追加された見た目の機能(Alert のバリアント・Sidebar の N 階層と現在地表示・Table の行選択・列幅調整・行詳細、Button の danger/ghost・サイズ・loading 等)を反映していない
- **Risks / follow-up**: (1) html-demo はコンポーネントの CSS を各ページの `<style>` に手書きで持ち(ライブラリの CSS を読み込まない)、`assets/semantic.css` もライブラリ版から 10 トークン欠けている。見た目の移植ではトークンの追加が先に必要。(2) html-demo の primary ボタンは `color: #fff` を直書きしており、green/orange ブランドで濃色文字に切り替えるライブラリの挙動(`--color-primary-text`)と一致しない。(3) docs の記述は「`<パッケージ名>`」の表記と実名 `make-you-chic-ui` が混在している。(4) 公開 API 自体は今回のインテントで変えない前提(docs と html-demo の更新のみ)
