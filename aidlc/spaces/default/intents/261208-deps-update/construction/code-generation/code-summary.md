# コード生成のまとめ — 依存ライブラリ最新化

## 変更したファイル

| ファイル | 変更内容 | 要件 |
|---|---|---|
| `package.json` | devDependencies の宣言範囲を最新にした。`overrides`(minimatch)はキーごと削除した | FR1.1・FR2・FR3.1・FR4.1 |
| `packages/make-you-chic-ui/package.json` | fast-check と @types/react の範囲を更新した。peerDependencies は変更していない | FR1.2・FR7.1 |
| `packages/sample-app/package.json` | @fontsource/*・react-router・@types/react の範囲を更新した | FR1.3 |
| `package-lock.json` | クリーンインストールで作り直した | FR8.1 |
| `.prettierignore` | `.claude/`・`aidlc/`・`.obsolete/` を追加した。存在しない `CLAUDE.md`・`.aidlc-rule-details/` の行を削除し、説明コメントを書き直した | FR6.1 |
| `eslint.config.js` | `ignores` に同じ 3 ディレクトリを追加した | FR6.2 |
| `.oxlintrc.json` | `ignorePatterns` に同じ 3 ディレクトリを追加した | FR6.3 |
| `docs/integration-guide.md` と src 配下の 11 ファイル(AppShell・Button・Dropdown・RadioGroup・Table・semantic.css・useFocusTrap・CatalogPage) | prettier での整形だけ(行の折り返し)。更新前から残っていた format:check の差分を、人の判断で整形した | NFR2 |

新しく作ったファイルはない(NFR6 は該当なし)。テスト・テスト設定・`.stylelintrc.json` は変更していない。

## 版の更新(更新前 → 更新後)

| パッケージ | 宣言範囲 | 解決された版 |
|---|---|---|
| @testing-library/jest-dom | ^7.0.1 → ^8.0.0 | 7.0.1 → 8.0.0 |
| jsdom | ^30.1.3 → ^31.0.1 | 30.1.3 → 31.0.1 |
| stylelint | ^17.16.0 → ^18.2.0 | 17.16.0 → 18.2.0 |
| stylelint-config-standard | ^40.0.0 → ^41.1.0 | 40.0.0 → 41.1.0 |
| @testing-library/user-event | ^14.6.8 → ^14.6.14 | 14.6.8 → 14.6.14 |
| @types/node | ^26.6.6 → ^26.6.11 | 26.6.6 → 26.6.11 |
| @typescript-eslint/parser | ^8.72.1 → ^8.75.0 | 8.72.1 → 8.75.0 |
| @vitejs/plugin-react | ^6.1.2 → ^6.3.1 | 6.1.2 → 6.3.1 |
| eslint | ^10.14.0 → ^10.16.0 | 10.14.0 → 10.16.0 |
| oxlint | ^1.90.0 → ^1.97.0 | 1.90.0 → 1.97.0 |
| prettier | ^3.9.10 → ^3.10.2 | 3.9.10 → 3.10.2 |
| vite | ^8.3.5 → ^8.4.2 | 8.3.5 → 8.4.2 |
| vitest | ^5.0.5 → ^5.1.2 | 5.0.5 → 5.1.2 |
| fast-check | ^4.10.2 → ^4.11.0 | 4.10.2 → 4.11.0 |
| @types/react(両パッケージ) | ^19.3.0 → ^19.3.3 | 19.3.0 → 19.3.3 |
| @fontsource/noto-sans-jp・noto-serif-jp | ^5.3.1 → ^5.3.2 | 5.3.1 → 5.3.2 |
| react-router | ^8.5.1 → ^8.5.3 | 8.5.1 → 8.5.3 |
| overrides.minimatch | ^11.0.3 → 削除 | 11.0.3 → 11.0.11 |

- すでに最新だったもの: @testing-library/react 16.3.3、eslint-plugin-react-hooks 7.1.1、@types/react-dom 19.3.0、react・react-dom 19.3.1、vite-plugin-dts 5.1.2、vitest-axe 0.1.0
- 据え置いたもの: typescript ^6.0.3(最新は 7.0.2)、peerDependencies の react・react-dom ^19.0.0

## 判断したこと

- **TypeScript の据え置き(FR3.2)**: @typescript-eslint/parser 8.75.0 の peer 指定が `typescript >=4.8.4 <6.1.0` で、TypeScript 7 を実行時に拒否するため、`^6.0.3` のままにした。parser が TypeScript 7 に対応したら更新できる。
- **minimatch の override 削除(FR4)**: eslint(`^11.0.5`)と @typescript-eslint/typescript-estree(`^11.0.1`)がどちらも 11 系に追従していたので、override を削除した。`npm ls minimatch` では、すべて 11.0.11 に解決された。
- **cross-spawn(FR5)**: 直接の宣言はない。クリーンインストールにより 7.1.2(eslint 経由)に解決され、脆弱性は解消した。
- **メジャー更新への追従(FR2)**: 修正は不要だった。
  - jest-dom 8 の破壊的変更は、vitest 5 未満のサポート削除だけだった。
  - jsdom 31 では、canvas の実装、CSS の実装、フォーカスが外れる処理の非同期化が変わったが、失敗したテストはなかった。
  - stylelint 18 と config-standard 41 で新しく入ったルールの違反は 0 件だった。
- **hasInstallScript(FR8.2)**: 更新前も更新後も `fsevents` 2.3.3 だけで、差はなかった。
- **インストール**: peer 依存の警告やエラーは出なかった。jsdom 31 の任意の peer `@napi-rs/canvas` は入っていない。

## テストと検証(更新前 → 更新後)

| 確認 | 更新前 | 更新後 |
|---|---|---|
| テスト make-you-chic-ui | 26 ファイル・291 件成功 | 26 ファイル・291 件成功 |
| テスト sample-app | 4 ファイル・17 件成功 | 4 ファイル・17 件成功 |
| lint | oxlint 130 件・eslint 4 件のエラー(すべて `.claude/` 配下) | エラー 0 件 |
| lint:css | 0 件 | 0 件 |
| format:check | 380 件(`.claude/` などを含む。src などの 12 件は既存の差分) | 0 件 |
| build / sample-app:build | 成功 | 成功(`dist/index.d.ts` あり) |
| npm audit | 2 件(critical 1、high 1) | 0 件 |

テストの合計は 308 件で、計画の基準(298 件)を下回っていない。この作業で新しいテストファイルは作っていない(理由は `unit-test-instructions.md`)。実行していないテストはない。

## 計画からの変更

- Step 13 に、人の判断による作業を 1 つ追加した。更新前から残っていた format:check の差分 12 ファイルを `npm run format` で整形した。中身は行の折り返しだけで、動作は変わらない。
- Step 9 と Step 11(メジャー更新への追従)は、修正が不要だったので変更なしで完了した。

## 後で対応すること

- コード知識ベース `aidlc/spaces/default/codekb/make-you-chic-ui/dependencies.md` と `technology-stack.md` の版の記述が、今回の更新で古くなった。具体的には、宣言範囲、minimatch override の記述、jest-dom・jsdom・stylelint の版。次にコード調査をするときに更新する。
