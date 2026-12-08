# 技術スタック — make-you-chic-ui

バージョンはコミット 496fccb 時点の `package.json` の宣言範囲と、`package-lock.json` の解決版。依存の宣言とロックファイルは前回の知識ベース作成時(コミット a4b6e3b、依存ライブラリ最新化の完了後)から変わっていない(`git diff --stat a4b6e3b 496fccb` で確認)。全ての直接依存で、解決版は宣言範囲の下限と一致している。依存ごとの所属パッケージ・制約は `dependencies.md` を参照。

## 言語・ランタイム

| 項目 | バージョン | 備考 |
|---|---|---|
| TypeScript | `^6.0.3`(解決 6.0.3) | 意図的に 6.0 系へ据え置き。`@typescript-eslint/parser@8.75.0` の peer が `typescript >=4.8.4 <6.1.0`(`dependencies.md` §2) |
| コンパイラ設定 | `tsconfig.base.json` | target / lib `ES2020`(+ DOM)、`module: ESNext`、`moduleResolution: bundler`、`jsx: react-jsx`、`strict`、`noUnusedLocals` / `noUnusedParameters`、`noFallthroughCasesInSwitch`、`noEmit`、`types: ["vite/client", "vitest/globals"]` |
| CSS | Vanilla CSS | CSS カスタムプロパティ、`color-mix(in srgb, …)`、属性セレクタによるテーマ切り替え(CSS Modules・CSS-in-JS は不使用、NFR2) |
| HTML / JS | html-demo、sample-app `index.html` | `lang="ja"`。html-demo の動きはビルドなしのバニラ JS(`var` と `function` の ES5 風記法) |
| Node.js | 宣言なし(`engines` 未指定) | 開発ツールが要求する Node の下限は 22.22.2(jsdom 31・stylelint 18・stylelint-config-standard 41 の `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0`)。詳細は `dependencies.md` §2 |
| パッケージマネージャ | npm workspaces | `package-lock.json` lockfileVersion 3、`packages/*` |

## フレームワーク・ランタイムライブラリ

| ライブラリ | 宣言 | 解決 | 用途 |
|---|---|---|---|
| react | peer `^19.0.0`(ライブラリ)、dev / dep `^19.3.1` | 19.3.1 | UI ランタイム |
| react-dom | peer `^19.0.0`(ライブラリ)、dev / dep `^19.3.1` | 19.3.1 | DOM 描画・`createPortal` |
| react-router | `^8.5.3`(sample-app) | 8.5.3 | SPA ルーティング(`BrowserRouter`、`Routes`、`Outlet`、`Navigate`、`useNavigate`) |
| @fontsource/noto-sans-jp | `^5.3.2`(sample-app) | 5.3.2 | Web フォント(japanese サブセット) |
| @fontsource/noto-serif-jp | `^5.3.2`(sample-app) | 5.3.2 | Web フォント(japanese サブセット) |

## ビルドツール

| ツール | 宣言 | 解決 | 用途 |
|---|---|---|---|
| vite | `^8.4.2` | 8.4.2 | ライブラリ(library mode、ES + CJS、`cssFileName: 'index'`)と sample-app のビルド・開発サーバー |
| @vitejs/plugin-react | `^6.3.1` | 6.3.1 | React 変換 |
| vite-plugin-dts | `^5.1.2` | 5.1.2 | 型定義 `dist/index.d.ts` の出力(テストと vitest-axe の型拡張は除外) |
| typescript(`tsc -b`) | `^6.0.3` | 6.0.3 | ビルド前の型検査 |

## テスト

| ツール | 宣言 | 解決 | 用途 |
|---|---|---|---|
| vitest | `^5.1.2` | 5.1.2 | テストランナー(jsdom 環境、globals、`css: false`) |
| jsdom | `^31.0.1` | 31.0.1 | DOM 環境 |
| @testing-library/react | `^16.3.3` | 16.3.3 | コンポーネントテスト |
| @testing-library/user-event | `^14.6.14` | 14.6.14 | 操作シミュレーション |
| @testing-library/jest-dom | `^8.0.0` | 8.0.0 | DOM マッチャ |
| vitest-axe | `^0.1.0` | 0.1.0 | axe-core によるアクセシビリティ検査(ライブラリのみ) |
| fast-check | `^4.11.0` | 4.11.0 | プロパティベーステスト(tableLogic、validation) |

テストスクリプトは `NODE_OPTIONS=--no-experimental-webstorage` を付けて実行する(Node のネイティブ `localStorage` グローバルが jsdom と衝突する問題への対処)。

## 品質ツール

| ツール | 宣言 | 解決 | 設定 |
|---|---|---|---|
| oxlint | `^1.97.0` | 1.97.0 | `.oxlintrc.json`(plugins: react, jsx-a11y, unicorn, typescript, oxc。correctness = error と個別ルール) |
| eslint | `^10.16.0` | 10.16.0 | `eslint.config.js`(flat config、react-hooks recommended のみ) |
| @typescript-eslint/parser | `^8.75.0` | 8.75.0 | ESLint の TS パーサ |
| eslint-plugin-react-hooks | `^7.1.1` | 7.1.1 | react-hooks recommended(16 ルール) |
| stylelint | `^18.2.0` | 18.2.0 | `.stylelintrc.json`(対象は `lint:css` スクリプトで指定: ライブラリ src・`html-demo/**/*.css`・sample-app。html-demo の HTML 内 `<style>` は対象外) |
| stylelint-config-standard | `^41.1.0` | 41.1.0 | 標準ルール |
| prettier | `^3.10.2` | 3.10.2 | `.prettierrc.json` |
| @types/node | `^26.6.11` | 26.6.11 | Node 型 |
| @types/react | `^19.3.3` | 19.3.3 | React 型 |
| @types/react-dom | `^19.3.0` | 19.3.0 | React DOM 型 |

## インフラ・配布

- サーバー・クラウドリソース・IaC: なし。
- 配布: npm registry 未発行(`private: true`)。git submodule + `file:` 参照、または `npm pack` の tarball(`docs/integration-guide.md`)。
- CI/CD: なし。
- 対応ブラウザ: モダンブラウザの最新 2 バージョン(Chrome / Edge / Firefox / Safari、NFR5)。デスクトップ幅のみ(NFR9)。
