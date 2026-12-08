# 依存関係 — make-you-chic-ui

各ライブラリの用途は `technology-stack.md` を参照。ここでは宣言の所在・範囲・解決版・制約と、パッケージ間の依存を記録する。解決版は `package-lock.json`(lockfileVersion 3、コミット a4b6e3b)から読み取った。

## 1. 外部依存の宣言一覧

### ルート `package.json`(`make-you-chic-ui-workspace`、private)

`devDependencies`(16 件、全ワークスペースで共有するツール群):

| パッケージ | 宣言範囲 | 解決 |
|---|---|---|
| @testing-library/jest-dom | `^8.0.0` | 8.0.0 |
| @testing-library/react | `^16.3.3` | 16.3.3 |
| @testing-library/user-event | `^14.6.14` | 14.6.14 |
| @types/node | `^26.6.11` | 26.6.11 |
| @typescript-eslint/parser | `^8.75.0` | 8.75.0 |
| @vitejs/plugin-react | `^6.3.1` | 6.3.1 |
| eslint | `^10.16.0` | 10.16.0 |
| eslint-plugin-react-hooks | `^7.1.1` | 7.1.1 |
| jsdom | `^31.0.1` | 31.0.1 |
| oxlint | `^1.97.0` | 1.97.0 |
| prettier | `^3.10.2` | 3.10.2 |
| stylelint | `^18.2.0` | 18.2.0 |
| stylelint-config-standard | `^41.1.0` | 41.1.0 |
| typescript | `^6.0.3` | 6.0.3 |
| vite | `^8.4.2` | 8.4.2 |
| vitest | `^5.1.2` | 5.1.2 |

`overrides`: なし(以前あった `minimatch` の override は deps-update で削除。§2 の履歴を参照)。

### `packages/make-you-chic-ui/package.json`(private、Apache-2.0)

| 区分 | パッケージ | 宣言範囲 | 解決 |
|---|---|---|---|
| peerDependencies | react | `^19.0.0` | — |
| peerDependencies | react-dom | `^19.0.0` | — |
| devDependencies | @types/react | `^19.3.3` | 19.3.3 |
| devDependencies | @types/react-dom | `^19.3.0` | 19.3.0 |
| devDependencies | fast-check | `^4.11.0` | 4.11.0 |
| devDependencies | react | `^19.3.1` | 19.3.1 |
| devDependencies | react-dom | `^19.3.1` | 19.3.1 |
| devDependencies | vite-plugin-dts | `^5.1.2` | 5.1.2 |
| devDependencies | vitest-axe | `^0.1.0` | 0.1.0 |

`dependencies` はなし(ランタイム依存ゼロ。@fontsource は 7b973e9 で利用側へ移動)。

### `packages/sample-app/package.json`(private、Apache-2.0)

| 区分 | パッケージ | 宣言範囲 | 解決 |
|---|---|---|---|
| dependencies | @fontsource/noto-sans-jp | `^5.3.2` | 5.3.2 |
| dependencies | @fontsource/noto-serif-jp | `^5.3.2` | 5.3.2 |
| dependencies | make-you-chic-ui | `*` | workspace(`packages/make-you-chic-ui` へのリンク) |
| dependencies | react | `^19.3.1` | 19.3.1(dedupe) |
| dependencies | react-dom | `^19.3.1` | 19.3.1(dedupe) |
| dependencies | react-router | `^8.5.3` | 8.5.3 |
| devDependencies | @types/react | `^19.3.3` | 19.3.3(dedupe) |
| devDependencies | @types/react-dom | `^19.3.0` | 19.3.0(dedupe) |

### 注目すべき推移依存

| パッケージ | 解決 | 備考 |
|---|---|---|
| minimatch | 11.0.11(単一インスタンス) | eslint(`^11.0.5`)と @typescript-eslint/typescript-estree(`^11.0.1`)が 11 系に追従したため override なしで解決 |
| cross-spawn | 7.1.2 | eslint 経由。直接の宣言なし。脆弱性は解消済み |
| axe-core | 4.14.1 | vitest-axe 経由 |
| fsevents | 2.3.3 | `hasInstallScript` を持つ唯一のパッケージ(更新前後で変化なし) |

`package-lock.json` の `node_modules/` 配下エントリは 334 件。`npm audit` は 0 件(`construction/build-and-test/test-results.md`、2026-12-09)。

## 2. バージョン制約と更新時の注意

| 制約 | 内容 | 出典 |
|---|---|---|
| TypeScript の上限 | `@typescript-eslint/parser@8.75.0` の peer `typescript: ">=4.8.4 <6.1.0"`、`eslint: "^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0"`。TypeScript 6.1 以上 / 7.x へは parser の対応版が出るまで更新できない(parser が実行時に拒否する) | package-lock.json、コミット a0eb866(upstream issue #10940) |
| Node の下限 | jsdom 31.0.1・stylelint 18.2.0・stylelint-config-standard 41.1.0 が `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0`、vitest 5.1.2 が `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0`、@testing-library/jest-dom 8 が `>=22`、react-router 8.5.3 が `>=22.22.0`、vite 8.4.2 が `^20.19.0 \|\| >=22.12.0`。ルートに `engines` の宣言はない | package-lock.json |
| React peer 範囲 | `^19.0.0` は最低サポート版の宣言として意図的に据え置き(dev 用の react は最新に追従) | コミット 4c63d11、deps-update FR7.1 |
| React の二重ロード | 利用側が `file:` 参照するとライブラリの devDependencies の react を解決する恐れがある。利用側の Vite で `resolve.dedupe: ['react', 'react-dom']` を推奨 | docs/integration-guide.md |
| jest-dom と vitest | jest-dom 8 の peer は `vitest >=5 <6`。Vitest をメジャー更新するときは jest-dom も揃える | package-lock.json |
| @vitejs/plugin-react | peer `vite ^8.0.0`。vite のメジャー更新時は同時更新が必要 | package-lock.json |
| stylelint と config-standard | config-standard 41 の peer は `stylelint ^18.0.0`。両者は同時に更新する | package-lock.json |
| react-router 8 | peer `react / react-dom >=19.2.7` | package-lock.json |
| vitest-axe | 0.1.0(0.x、peer `vitest >=0.16.0`)。Vitest のメジャー更新時は型拡張 `src/types/vitest-axe-matchers.d.ts` と `vitest.setup.ts` の動作確認が必要 | package-lock.json、ソース |

### 更新の履歴(参考)

- **minimatch override(削除済み)**: GHSA-g3hv-75wg-m249 への対処として `overrides.minimatch: ^11.0.3` を置いていた(コミット cae5fed)。deps-update で上流が 11 系に追従したことを確認して削除し、11.0.11 に単一解決された。
- **braces(GHSA-vfj7-8cjw-p6xm)**: ecb07e9 で stylelint のメジャー更新が必要として見送っていた。現在の `package-lock.json` には braces 自体が含まれず、`npm audit` も 0 件で、該当なし。
- **deps-update で行った更新(2026-12-09)**: メジャー更新は @testing-library/jest-dom 7→8、jsdom 30→31、stylelint 17→18、stylelint-config-standard 40→41。ソースの修正は不要だった。前後の一覧は `aidlc/spaces/default/intents/261208-deps-update/construction/code-generation/code-summary.md` を参照。

これまでの更新手順(コミット 4c63d11 / cae5fed / deps-update): package.json の `^x.y.z` を最新に書き換え → `node_modules` と `package-lock.json` を削除してクリーンインストール → `npm audit` 0 件、テスト・lint・lint:css・format:check・ライブラリと sample-app のビルドの成功を確認。新たに `hasInstallScript` が付いたパッケージがないかも確認する。

## 3. 内部(パッケージ間)依存

```mermaid
flowchart LR
  ROOT["ルート: 開発ツール devDependencies"] -.->|"hoist"| LIB["make-you-chic-ui"]
  ROOT -.->|"hoist"| APP["sample-app"]
  APP -->|"dependencies: make-you-chic-ui *"| LIB
  APP -->|"alias: src/index.ts を直接参照"| LIBSRC["make-you-chic-ui/src"]
```

テキスト代替: ルートの開発ツールは npm workspaces によって両パッケージから利用される。sample-app は `make-you-chic-ui: "*"` を dependencies に宣言するが、実際の解決は Vite・Vitest・tsconfig `paths` の alias でライブラリの `src/index.ts` を直接参照するため、ライブラリの `dist/` ビルドを必要としない。

## 4. ライブラリ内のモジュール依存

- 入力系(TextInput・Textarea・Select・Checkbox 等)→ `utils/useControllableState`、`FormField/useFieldProps`
- Modal → `utils/useFocusTrap`・Icon、Tooltip / Dropdown → `utils/computeFloatingPosition`、AppShell → `theme/storage`
- Icon を使うもの: Modal・Toast・Alert・Select・Checkbox・Table・AppShell(Sidebar / Topbar)
- Table → Checkbox / Button / Icon / TextInput(CellEditor)、AppShell(Topbar)→ Icon / Avatar / Dropdown
- 循環参照は確認されなかった。
