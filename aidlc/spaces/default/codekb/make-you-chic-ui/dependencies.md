# 依存関係 — make-you-chic-ui

各ライブラリの用途は `technology-stack.md` を参照。ここでは宣言の所在・範囲・制約と、パッケージ間の依存を記録する。

## 1. 外部依存の宣言一覧

### ルート `package.json`(`make-you-chic-ui-workspace`、private)

`devDependencies`(16 件、全ワークスペースで共有するツール群):

| パッケージ | 宣言範囲 | 解決 |
|---|---|---|
| @testing-library/jest-dom | `^7.0.1` | 7.0.1 |
| @testing-library/react | `^16.3.3` | 16.3.3 |
| @testing-library/user-event | `^14.6.8` | 14.6.8 |
| @types/node | `^26.6.6` | 26.6.6 |
| @typescript-eslint/parser | `^8.72.1` | 8.72.1 |
| @vitejs/plugin-react | `^6.1.2` | 6.1.2 |
| eslint | `^10.14.0` | 10.14.0 |
| eslint-plugin-react-hooks | `^7.1.1` | 7.1.1 |
| jsdom | `^30.1.3` | 30.1.3 |
| oxlint | `^1.90.0` | 1.90.0 |
| prettier | `^3.9.10` | 3.9.10 |
| stylelint | `^17.16.0` | 17.16.0 |
| stylelint-config-standard | `^40.0.0` | 40.0.0 |
| typescript | `^6.0.3` | 6.0.3 |
| vite | `^8.3.5` | 8.3.5 |
| vitest | `^5.0.5` | 5.0.5 |

`overrides`:

| パッケージ | 指定 | 解決 | 理由 |
|---|---|---|---|
| minimatch | `^11.0.3` | 11.0.3(単一インスタンス) | 中程度の脆弱性 GHSA-g3hv-75wg-m249。eslint / @typescript-eslint/parser 経由の推移依存で、上流が `^10.x` 止まりのため 11.0.3 系に固定(コミット cae5fed、`npm audit` 0 件) |

### `packages/make-you-chic-ui/package.json`(private、Apache-2.0)

| 区分 | パッケージ | 宣言範囲 | 解決 |
|---|---|---|---|
| peerDependencies | react | `^19.0.0` | — |
| peerDependencies | react-dom | `^19.0.0` | — |
| devDependencies | @types/react | `^19.3.0` | 19.3.0 |
| devDependencies | @types/react-dom | `^19.3.0` | 19.3.0 |
| devDependencies | fast-check | `^4.10.2` | 4.10.2 |
| devDependencies | react | `^19.3.1` | 19.3.1 |
| devDependencies | react-dom | `^19.3.1` | 19.3.1 |
| devDependencies | vite-plugin-dts | `^5.1.2` | 5.1.2 |
| devDependencies | vitest-axe | `^0.1.0` | 0.1.0 |

`dependencies` はなし(ランタイム依存ゼロ。@fontsource は 7b973e9 で利用側へ移動)。

### `packages/sample-app/package.json`(private、Apache-2.0)

| 区分 | パッケージ | 宣言範囲 | 解決 |
|---|---|---|---|
| dependencies | @fontsource/noto-sans-jp | `^5.3.1` | 5.3.1 |
| dependencies | @fontsource/noto-serif-jp | `^5.3.1` | 5.3.1 |
| dependencies | make-you-chic-ui | `*` | workspace(`./packages/make-you-chic-ui` へのリンク) |
| dependencies | react | `^19.3.1` | 19.3.1(dedupe) |
| dependencies | react-dom | `^19.3.1` | 19.3.1(dedupe) |
| dependencies | react-router | `^8.5.1` | 8.5.1 |
| devDependencies | @types/react | `^19.3.0` | 19.3.0(dedupe) |
| devDependencies | @types/react-dom | `^19.3.0` | 19.3.0(dedupe) |

`package-lock.json` 全体のエントリ数は約 400(`node_modules/` 配下キー)。

## 2. バージョン制約と更新時の注意

| 制約 | 内容 | 出典 |
|---|---|---|
| TypeScript の上限 | `@typescript-eslint/parser@8.72.1` の peer `typescript: ">=4.8.4 <6.1.0"`、`eslint: "^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0"`。TypeScript 6.1 以上 / 7.x へは parser の対応版が出るまで更新不可。`npm install` で peer 警告またはエラーになり、parser が実行時に拒否する | package-lock.json、コミット a0eb866(upstream issue #10940)・4c63d11・cae5fed |
| minimatch override | 上流(eslint 系)が minimatch 11 系に追従すれば不要。override を外す前に `npm audit` と `npm ls minimatch` で確認 | コミット cae5fed |
| React peer 範囲 | `^19.0.0` は最低サポート版の宣言として意図的に据え置き(dev 用の react は最新に追従) | コミット 4c63d11 |
| React の二重ロード | 利用側が `file:` 参照するとライブラリの devDependencies の react を解決する恐れ。利用側の Vite で `resolve.dedupe: ['react', 'react-dom']` を推奨 | docs/integration-guide.md |
| @vitejs/plugin-react | peer `vite ^8.0.0`。vite のメジャー更新時は同時更新が必要 | package-lock.json |
| react-router 8 | peer `react / react-dom >=19.2.7`、Node `>=22.22.0` | package-lock.json |
| vite 8 | Node `^20.19.0 \|\| >=22.12.0` | package-lock.json |
| vitest-axe | 0.1.0(0.x、peer `vitest >=0.16.0`)。Vitest メジャー更新時はマッチャ型拡張 `src/types/vitest-axe-matchers.d.ts` と `vitest.setup.ts` の動作確認が必要 | package-lock.json、ソース |
| ESLint 10 | oxlint 移行で eslint-plugin-jsx-a11y / eslint-plugin-react を削除したことで ESLint 9 上限が解消(19e79cf)。残る plugin(react-hooks)と parser の ESLint 対応範囲を更新時に確認 | コミット 19e79cf |
| 過去に見送った更新 | braces(GHSA-vfj7-8cjw-p6xm)は stylelint のメジャー更新でのみ解決可能として ecb07e9 時点で見送り。現在の stylelint 17 で解消済みかは未確認 | コミット ecb07e9 |

これまでの更新手順(コミット 4c63d11 / cae5fed): package.json の `^x.y.z` を最新に書き換え → `node_modules` と `package-lock.json` を削除してクリーンインストール → `npm audit` 0 件、テスト・lint・lint:css・ライブラリと sample-app のビルド成功を確認。新たに `hasInstallScript` が付いたパッケージがないかも確認している(ecb07e9)。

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

- components → `utils/`(useControllableState、useFocusTrap、computeFloatingPosition)、`theme/storage`(AppShell)
- Modal → Icon、Toast → Icon、Alert → Icon、Select → Icon、Table → Checkbox / Button / Icon、AppShell(Topbar)→ Icon / Avatar / Dropdown
- 循環参照は確認されなかった。
