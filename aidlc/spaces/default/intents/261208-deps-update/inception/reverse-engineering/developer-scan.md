# Developer Code Scan — make-you-chic-ui

## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `./package.json`(ルートワークスペース。workspaces / overrides / scripts / devDependencies)
  - `packages/make-you-chic-ui/package.json`、`packages/sample-app/package.json`
  - `package-lock.json`(直接依存の解決バージョン、`minimatch` の override 結果、`@typescript-eslint/parser` の peer 範囲、`vite` / `react-router` の engines のみ参照。全体は展開していない)
  - `tsconfig.base.json`、`packages/*/tsconfig.json`
  - `packages/*/vite.config.ts`、`packages/*/vitest.config.ts`、`packages/*/vitest.setup.ts`
  - `eslint.config.js`、`.oxlintrc.json`、`.prettierrc.json`、`.prettierignore`、`.stylelintrc.json`、`.stylelintignore`、`.gitignore`
  - `packages/make-you-chic-ui/src/index.ts`、`src/theme/`(ThemeProvider / useTheme / storage / validation / contrast / types)、`src/utils/`(computeFloatingPosition / useControllableState / useFocusTrap / getFocusableElements)、`src/types/vitest-axe-matchers.d.ts`
  - `packages/make-you-chic-ui/src/components/`(Modal / ModalStackContext / ToastProvider / useToast / Tooltip は全文、その他 17 コンポーネントは export・props 定義を走査)
  - `packages/sample-app/src/main.tsx`、`src/App.tsx`、`index.html`、`src/pages/` と `src/screen-patterns/` の import 構造
  - `README.md`、`docs/integration-guide.md`(依存・セットアップ・既知の制約の節)
  - git 履歴(package.json 系の変更コミットメッセージ。TypeScript 据え置き・minimatch override の根拠)
- **Skimmed only**:
  - `packages/make-you-chic-ui/src/components/*/*.css`、`src/theme/tokens.css` / `semantic.css`(トークン名・セレクタ構造のみ)
  - `packages/*/src/**/*.test.ts(x)`(件数とユーティリティの使い方のみ)
  - `html-demo/`(ファイル構成と CSS の読み込み方法のみ)
  - `.idea/`(コミット済み IDE 設定。存在確認のみ)
  - `.obsolete/`(旧 AI-DLC 成果物。歴史的文脈としてディレクトリ名のみ確認)
- **Left out**:
  - `node_modules/`(依存のインストール先)
  - `packages/*/dist/`(ビルド成果物、.gitignore 対象)
  - `coverage/`、`*.tsbuildinfo`(.gitignore 対象)
  - `reference/`(.gitignore 対象)
  - `.claude/`、`aidlc/`(AI-DLC 自身のインストールとワークスペース)

### Packages Found
- make-you-chic-ui-workspace(ルート) — npm workspaces ルート(private) — 設定のみ — 開発ツール群の devDependencies とスクリプトを集約
- make-you-chic-ui — React コンポーネントライブラリ(private、npm 未発行) — TypeScript / CSS — デザインシステム本体(ESM/CJS/CSS/.d.ts を `dist/` に出力)
- sample-app — Vite SPA(private) — TypeScript / CSS — ライブラリの動作確認用アプリ(カタログ・一覧/詳細・テーマ設定)
- html-demo(パッケージではない) — 静的 HTML/CSS — Node.js 不要のデザイン確認用デモ

### Build System
- **Type**: npm workspaces(lockfileVersion 3) + TypeScript(`tsc -b`) + Vite 8(library mode / SPA)
- **Config Files**: `package.json` ×3、`package-lock.json`、`tsconfig.base.json`、`packages/*/tsconfig.json`、`packages/*/vite.config.ts`、`packages/*/vitest.config.ts`
- **Build Dependencies**: sample-app → make-you-chic-ui(`"*"` の workspace 参照。ただし Vite / Vitest / tsconfig の alias でライブラリの `src/index.ts` を直接参照するため、ライブラリの事前ビルドは不要)

### APIs Discovered
- React コンポーネント公開 API — `packages/make-you-chic-ui/src/index.ts`(単一バレル) — コンポーネント/フック/ユーティリティ 30 値 export + 型 export 多数
- CSS 公開 API — `make-you-chic-ui/style.css`(`dist/index.css`) — プリミティブ/セマンティック CSS カスタムプロパティ、`data-theme` / `data-brand` / `data-font-family` / `data-font-size` 属性
- HTTP/ネットワーク API — なし(サーバー・バックエンドなし)

### Frameworks & Libraries
- React / react-dom — ^19.3.1(解決 19.3.1。ライブラリは peer `^19.0.0`) — UI ランタイム
- react-router — ^8.5.1 — sample-app のルーティング
- @fontsource/noto-sans-jp / noto-serif-jp — ^5.3.1 — sample-app の Web フォント
- TypeScript — ^6.0.3(解決 6.0.3、意図的据え置き) — 型検査
- Vite — ^8.3.5 / @vitejs/plugin-react ^6.1.2 / vite-plugin-dts ^5.1.2 — ビルド
- Vitest — ^5.0.5 / jsdom ^30.1.3 / Testing Library(react ^16.3.3、user-event ^14.6.8、jest-dom ^7.0.1) / vitest-axe ^0.1.0 / fast-check ^4.10.2 — テスト
- oxlint ^1.90.0 + ESLint ^10.14.0(+ @typescript-eslint/parser ^8.72.1、eslint-plugin-react-hooks ^7.1.1) — Lint
- stylelint ^17.16.0 + stylelint-config-standard ^40.0.0 — CSS Lint
- Prettier ^3.9.10 — フォーマッタ

### Test Coverage
- **Test Directories**: `packages/make-you-chic-ui/src/**/*.test.ts(x)`(コンポーネント隣接配置)、`packages/sample-app/src/screen-patterns/**/*.test.tsx`
- **Test Frameworks**: Vitest(jsdom、globals)、@testing-library/react / user-event / jest-dom、vitest-axe(axe-core によるアクセシビリティ検査、ライブラリ側のみ)、fast-check(プロパティベーステスト)
- **Coverage Config**: absent(カバレッジ計測設定・閾値なし)

### Code Quality Indicators
- **Linting**: oxlint(`.oxlintrc.json`、correctness カテゴリ + react / jsx-a11y / typescript ルール個別指定)と ESLint(`eslint.config.js`、react-hooks recommended のみ)のハイブリッド。stylelint(`.stylelintrc.json`、NFR2: コンポーネント CSS でのプリミティブ色トークン直接参照を禁止)。Prettier(`.prettierrc.json`)
- **CI/CD**: なし(`.github/` 等のパイプライン定義なし。docs でもスコープ外と明記)
- **Documentation**: README.md(日本語)、docs/integration-guide.md(365 行)、全ソースに Apache-2.0 ライセンスヘッダ、設計判断を参照する JSDoc コメントが豊富

### Technical Debt Signals
- TypeScript 7 へ更新できない制約: `@typescript-eslint/parser@8.72.1` の peer `typescript: ">=4.8.4 <6.1.0"`(package-lock.json 1812-1836 行付近)
- `overrides.minimatch: ^11.0.3`(GHSA-g3hv-75wg-m249 回避。上流が追従したら削除候補)
- `vitest-axe@0.1.0` は 0.x の古いパッケージ(peer `vitest >=0.16.0` と緩く、Vitest 5 との互換は実行時のみで担保)
- `forwardRef` を多用(Button / TextInput / Textarea / Select / Checkbox / Switch / Radio / Card / Alert / Avatar)。React 19 では ref を通常 prop として受け取れるため将来の非推奨化リスク
- `.prettierignore` が旧パス(`CLAUDE.md`、`.aidlc-rule-details/`)を参照したまま。AI-DLC 移行後の `.claude/`、`aidlc/`、`.obsolete/` は除外されていない。同様に `eslint.config.js` / `.oxlintrc.json` の ignore も `.claude/tools/*.ts` を除外していない(`npm run lint` / `format:check` の対象に入る可能性。未検証)
- README が移動済みの `aidlc-docs/` へのリンクを保持、`src/index.ts` のコメントが @fontsource を「this package's dependencies」と記載(実際は sample-app 側へ移動済み)
- lint 抑制コメント 6 箇所(eslint-disable 3、oxlint-disable 3)、`@ts-expect-error` 1 箇所(テスト)
- html-demo/assets の tokens.css / semantic.css はライブラリ版と内容が乖離(手動コピー)

## Handoff Summary
- **Intent-relevant finding**: 依存の宣言は 3 つの package.json に分散し、ルートに開発ツール 16 件、make-you-chic-ui に devDependencies 7 件 + peer 2 件、sample-app に dependencies 6 件 + devDependencies 2 件。解決バージョンは全て宣言範囲の下限と一致(2026-11-01 のコミット cae5fed で一括最新化済み)。TypeScript は `@typescript-eslint/parser` の peer 上限 `<6.1.0` により ^6.0.3 に据え置き(コミット a0eb866 / 4c63d11 / cae5fed、upstream issue #10940)。`overrides.minimatch ^11.0.3` は GHSA-g3hv-75wg-m249 対応(cae5fed)。
- **Risks / follow-up**: (1) TypeScript 7 への更新は `@typescript-eslint/parser` の対応版が出るまで不可。parser の更新時に peer 範囲を再確認すること。(2) `minimatch` override は eslint 系が 11.x に追従した時点で削除可否を判断。(3) `react` / `react-dom` の peerDependencies `^19.0.0` は最低サポート版の宣言として意図的に据え置き(4c63d11)。(4) `vite` は Node `^20.19.0 || >=22.12.0`、`react-router@8` は Node `>=22.22.0` を要求(ローカル Node は v26.14.0)。(5) 既存の検証基準: テスト(コミット記録で 298 件)・lint・lint:css・format:check・ライブラリ/sample-app ビルド・`npm audit` 0 件。(6) AI-DLC 移行で増えた `.claude/` 等が lint/format の対象に入り、ベースラインが変わっている可能性があるため、Build and Test 前に変更前ベースラインを取ること。
