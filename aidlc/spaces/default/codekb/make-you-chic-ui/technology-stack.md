# 技術スタック — make-you-chic-ui

バージョンは 2026-12-08 時点(コミット 83f7a56)の宣言範囲と、`npm ls --depth=0` で確認した解決バージョン。全ての直接依存で解決バージョンは宣言範囲の下限と一致している。依存ごとの所属パッケージ・制約の詳細は `dependencies.md` を参照。

## 言語・ランタイム

| 項目 | バージョン | 備考 |
|---|---|---|
| TypeScript | `^6.0.3`(解決 6.0.3) | **意図的に 6.0 系へ据え置き**。`@typescript-eslint/parser@8.72.1` の peer が `typescript >=4.8.4 <6.1.0` で、TS 7 は parser が実行時に拒否する(upstream issue #10940)。根拠コミット: a483f50、19e79cf、a0eb866、4c63d11、cae5fed |
| コンパイラ設定 | `tsconfig.base.json` | target / lib `ES2020`、`module: ESNext`、`moduleResolution: bundler`、`jsx: react-jsx`、`strict`、`noEmit`、`types: ["vite/client", "vitest/globals"]` |
| CSS | Vanilla CSS | CSS カスタムプロパティ、`color-mix(in srgb, …)`、属性セレクタによるテーマ切り替え |
| HTML | html-demo / sample-app `index.html` | `lang="ja"` |
| Node.js | 宣言なし(`engines` 未指定) | ローカル環境は v26.14.0 / npm 11.21.3。依存側の要求: vite `^20.19.0 \|\| >=22.12.0`、react-router `>=22.22.0` |
| パッケージマネージャ | npm workspaces | `package-lock.json` lockfileVersion 3、`packages/*` |

## フレームワーク・ランタイムライブラリ

| ライブラリ | 宣言 | 解決 | 用途 |
|---|---|---|---|
| react | peer `^19.0.0`(ライブラリ)、dev/dep `^19.3.1` | 19.3.1 | UI ランタイム |
| react-dom | peer `^19.0.0`(ライブラリ)、dev/dep `^19.3.1` | 19.3.1 | DOM 描画・`createPortal` |
| react-router | `^8.5.1`(sample-app) | 8.5.1 | SPA ルーティング(`BrowserRouter`、`Routes`、`Outlet`、`useNavigate`) |
| @fontsource/noto-sans-jp | `^5.3.1`(sample-app) | 5.3.1 | Web フォント(japanese サブセット) |
| @fontsource/noto-serif-jp | `^5.3.1`(sample-app) | 5.3.1 | Web フォント(japanese サブセット) |

## ビルドツール

| ツール | 宣言 | 解決 | 用途 |
|---|---|---|---|
| vite | `^8.3.5` | 8.3.5 | ライブラリ(library mode、ES + CJS)と sample-app のビルド・開発サーバー |
| @vitejs/plugin-react | `^6.1.2` | 6.1.2 | React 変換(peer `vite ^8.0.0`) |
| vite-plugin-dts | `^5.1.2` | 5.1.2 | 型定義 `dist/index.d.ts` 出力(peer `vite >=3`、任意) |
| typescript(`tsc -b`) | `^6.0.3` | 6.0.3 | ビルド前の型検査 |

## テスト

| ツール | 宣言 | 解決 | 用途 |
|---|---|---|---|
| vitest | `^5.0.5` | 5.0.5 | テストランナー(jsdom 環境、globals、`css: false`) |
| jsdom | `^30.1.3` | 30.1.3 | DOM 環境 |
| @testing-library/react | `^16.3.3` | 16.3.3 | コンポーネントテスト |
| @testing-library/user-event | `^14.6.8` | 14.6.8 | 操作シミュレーション |
| @testing-library/jest-dom | `^7.0.1` | 7.0.1 | DOM マッチャ(`@testing-library/jest-dom/vitest`) |
| vitest-axe | `^0.1.0` | 0.1.0 | axe-core によるアクセシビリティ検査(ライブラリのみ) |
| fast-check | `^4.10.2` | 4.10.2 | プロパティベーステスト(tableLogic、validation) |

テストスクリプトは `NODE_OPTIONS=--no-experimental-webstorage` を付けて実行する(Node のネイティブ `localStorage` グローバルが jsdom と衝突する問題への対処。コミット 99ff0f0)。

## 品質ツール

| ツール | 宣言 | 解決 | 設定 |
|---|---|---|---|
| oxlint | `^1.90.0` | 1.90.0 | `.oxlintrc.json`(plugins: react, jsx-a11y, unicorn, typescript, oxc) |
| eslint | `^10.14.0` | 10.14.0 | `eslint.config.js`(flat config、react-hooks recommended のみ) |
| @typescript-eslint/parser | `^8.72.1` | 8.72.1 | ESLint の TS パーサ(TypeScript 上限制約の発生元) |
| eslint-plugin-react-hooks | `^7.1.1` | 7.1.1 | react-hooks recommended(16 ルール) |
| stylelint | `^17.16.0` | 17.16.0 | `.stylelintrc.json` |
| stylelint-config-standard | `^40.0.0` | 40.0.0 | stylelint 標準ルール |
| prettier | `^3.9.10` | 3.9.10 | `.prettierrc.json` |
| @types/node | `^26.6.6` | 26.6.6 | Node 型(設定ファイルの `node:path` 等) |
| @types/react / @types/react-dom | `^19.3.0` | 19.3.0 | React 型 |

## インフラ・配布

- サーバー・クラウドリソース・IaC: なし。
- 配布: npm registry 未発行(`private: true`)。git submodule + `file:` 参照、または `npm pack` の tarball(`docs/integration-guide.md`)。
- CI/CD: なし。
