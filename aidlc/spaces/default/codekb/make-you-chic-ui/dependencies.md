# 依存関係 — make-you-chic-ui

各ライブラリの用途は `technology-stack.md` を参照。ここでは宣言の所在・範囲・解決版・制約と、パッケージ間・モジュール間の依存を記録する。解決版は `package-lock.json`(lockfileVersion 3)から読み取ったもので、ロックファイルと 3 つの `package.json` はコミット a4b6e3b から 496fccb まで変更がない。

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

`overrides`: なし。

スクリプト: `dev`(sample-app)、`build`(ライブラリ)、`sample-app:build`、`preview`、`test`(全ワークスペース)、`lint`(`oxlint . && eslint .`)、`lint:css`、`format`、`format:check`。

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

`dependencies` はなし(ランタイム依存ゼロ。@fontsource は利用側が宣言する。ただし `src/index.ts` 103〜107 行目のコメントは「this package's dependencies」のままで、実態と食い違う)。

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

### html-demo

外部依存なし。フォント(Noto Sans JP / Noto Serif JP の woff2、400・700)と OFL ライセンス全文を `html-demo/assets/fonts/` に同梱する(FR8)。

### 注目すべき推移依存

| パッケージ | 解決 | 備考 |
|---|---|---|
| minimatch | 11.0.11(単一インスタンス) | override なしで解決 |
| axe-core | 4.14.1 | vitest-axe 経由。Dropdown の説明文の DOM 配置はこの版の label-content-name-mismatch 検査に合わせている(`Dropdown.tsx` のコメント) |
| fsevents | 2.3.3 | `hasInstallScript` を持つ唯一のパッケージ |

## 2. バージョン制約と更新時の注意

| 制約 | 内容 | 出典 |
|---|---|---|
| TypeScript の上限 | `@typescript-eslint/parser@8.75.0` の peer `typescript: ">=4.8.4 <6.1.0"`。6.1 以上 / 7.x は parser の対応版が出るまで更新できない | package-lock.json |
| Node の下限 | jsdom 31.0.1・stylelint 18.2.0・stylelint-config-standard 41.1.0 が `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0`、vitest 5.1.2 が `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0`、react-router 8.5.3 が `>=22.22.0`。ルートに `engines` の宣言はなく、README・integration-guide にも記載がない | package-lock.json |
| React peer 範囲 | `^19.0.0` は最低サポート版の宣言として意図的に据え置き(dev 用の react は最新に追従) | package.json |
| React の二重ロード | 利用側が `file:` 参照するとライブラリの devDependencies の react を解決する恐れがある。利用側の Vite で `resolve.dedupe: ['react', 'react-dom']` を推奨 | docs/integration-guide.md |
| jest-dom と vitest | jest-dom 8 の peer は `vitest >=5 <6` | package-lock.json |
| @vitejs/plugin-react | peer `vite ^8.0.0` | package-lock.json |
| stylelint と config-standard | config-standard 41 の peer は `stylelint ^18.0.0` | package-lock.json |
| react-router 8 | peer `react / react-dom >=19.2.7` | package-lock.json |
| vitest-axe | 0.1.0(0.x)。Vitest のメジャー更新時は `src/types/vitest-axe-matchers.d.ts` と `vitest.setup.ts` の動作確認が必要 | package-lock.json、ソース |

## 3. 内部(パッケージ間)依存

```mermaid
flowchart LR
  ROOT["ルート: 開発ツール devDependencies"] -.->|"hoist"| LIB["make-you-chic-ui"]
  ROOT -.->|"hoist"| APP["sample-app"]
  APP -->|"dependencies: make-you-chic-ui *"| LIB
  APP -->|"alias: src/index.ts を直接参照"| LIBSRC["make-you-chic-ui/src"]
  DEMO["html-demo"] -.->|"手動コピー(コード上の依存なし)"| TOK["theme/tokens.css と semantic.css"]
```

テキスト代替: ルートの開発ツールは npm workspaces によって両パッケージから利用される。sample-app は `make-you-chic-ui: "*"` を dependencies に宣言するが、実際の解決は Vite・Vitest・tsconfig `paths` の alias でライブラリの `src/index.ts` を直接参照するため、ライブラリの `dist/` ビルドを必要としない。html-demo はライブラリのトークン CSS を手でコピーしたものを持つだけで、ビルド上の依存はない(同期も手作業)。

## 4. ライブラリ内のモジュール依存

- 入力系(TextInput・Textarea・Select・Checkbox・Switch・RadioGroup)→ `utils/useControllableState`、`FormField/useFieldProps`。Tabs と Sidebar も `useControllableState` を使う
- Modal → `utils/useFocusTrap`・`ModalStackContext`・Icon、Tooltip / Dropdown → `utils/computeFloatingPosition`、AppShell → `theme/storage`
- Icon を使うもの: Modal・Toast・Alert・Select・Checkbox・Table・AppShell(Sidebar / Topbar)
- Table → Checkbox / Button / Icon / TextInput(CellEditor)、AppShell(Topbar)→ Icon / Avatar / Dropdown
- 循環参照は確認されなかった。
