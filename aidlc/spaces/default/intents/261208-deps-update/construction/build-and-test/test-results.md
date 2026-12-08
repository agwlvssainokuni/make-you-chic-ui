# テスト結果 — 依存ライブラリ最新化

実行日: 2026-12-09。環境: macOS、ワークスペースのルート(コミット 06cda86 の時点)。

## ビルド

| コマンド | 終了コード | 結果 |
|---|---|---|
| `npm run build` | 0 | 成功。`packages/make-you-chic-ui/dist/index.d.ts` を出力 |
| `npm run sample-app:build` | 0 | 成功 |

## テスト(`unit-test-instructions.md` のコマンドを各 1 回実行)

| コマンド | 終了コード | ファイル | 合計 | 成功 | 失敗 | skip |
|---|---|---|---|---|---|---|
| `npm run test -w make-you-chic-ui` | 0 | 26 | 291 | 291 | 0 | 0 |
| `npm run test -w sample-app` | 0 | 4 | 17 | 17 | 0 | 0 |
| 合計 | — | 30 | 308 | 308 | 0 | 0 |

テストはすべて Vitest で jsdom 31 環境(DOM エミュレータ)で実行した。実際のブラウザでは実行していない。今回の要件には、ブラウザ上の動作を求めるものはない。

カバレッジ: プロジェクト全体の閾値は設定されていない(express スコープで、Testing Contract にも閾値はない)。そのため、カバレッジの計測はしていない。

## 要件ごとの確認

| 要件 | コマンド | 結果 |
|---|---|---|
| FR1・FR2 | `npm outdated` | 差分は typescript 6.0.3(Latest 7.0.2)だけ。据え置きは FR3 のとおり |
| FR2.1・FR2.2・FR2.3 | `npm ls @testing-library/jest-dom jsdom stylelint stylelint-config-standard` | jest-dom 8.0.0、jsdom 31.0.1、stylelint 18.2.0、stylelint-config-standard 41.1.0 |
| FR3.1 | `npm ls typescript` | 6.0.3 |
| FR4.2 | `npm ls minimatch --all` | 3 箇所とも 11.0.11 |
| FR5.1・NFR4 | `npm audit` | found 0 vulnerabilities(cross-spawn は 7.1.2) |
| FR6・NFR2 | `npm run lint` | 終了コード 0 |
| FR6・NFR2 | `npm run format:check` | All matched files use Prettier code style! |
| FR2.3・NFR2 | `npm run lint:css` | 終了コード 0 |
| FR7.1 | `packages/make-you-chic-ui/package.json` の peerDependencies | react・react-dom とも `^19.0.0` のまま |
| NFR5 | `git diff d112795 -- packages/make-you-chic-ui/src/index.ts` | 差分なし(公開 export は変わっていない) |

## 失敗

なし。

## Target Verification Matrix

`build-and-test-summary.md` を参照。
