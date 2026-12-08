# テスト手順 — 依存ライブラリ最新化

## テストの基盤

- テストランナーは Vitest(jsdom 環境)、@testing-library/react・user-event・jest-dom、vitest-axe、fast-check を使う。
- 設定ファイルはパッケージごとにある: `packages/make-you-chic-ui/vitest.config.ts`・`vitest.setup.ts`、`packages/sample-app/vitest.config.ts`・`vitest.setup.ts`。
- この作業で新しく入れるテストツールはない。jest-dom 8・jsdom 31 への更新で設定の修正が必要になった場合は、上記のファイルを修正する(計画の Step 9)。

## 実行コマンド

どのコマンドも、ワークスペースのルートからそのまま実行する。

### 既存テストの回帰確認(NFR1、FR2.1、FR2.2)

```bash
npm run test -w make-you-chic-ui
npm run test -w sample-app
```

合否: 両方とも失敗 0 件。テストの合計数が、更新前の基準(計画の Step 1 で数え直す。前回の記録では 298 件)を下回らない。

### 要件ごとの確認

| 要件 | コマンド | 合否 |
|---|---|---|
| FR1・FR2 | `npm outdated` | typescript(据え置き)以外に、Wanted または Latest との差分がない |
| FR2.1・FR2.2・FR2.3 | `npm ls @testing-library/jest-dom jsdom stylelint stylelint-config-standard` | それぞれ 8・31・18・41 系で解決されている |
| FR3.1 | `npm ls typescript` | 6.0.x で解決されている |
| FR4.2 | `npm ls minimatch` | すべて 11.0.8 以上である |
| FR5.1・NFR4 | `npm audit` | 0 件 |
| FR6 | `npm run lint` | `.claude`・`aidlc`・`.obsolete` 配下のファイルが報告に出ない |
| FR6・NFR2 | `npm run format:check` | 成功し、3 ディレクトリが対象外である |
| FR2.3・NFR2 | `npm run lint:css` | エラー 0 件 |
| NFR3 | `npm run build` | 成功し、`packages/make-you-chic-ui/dist/` に `.d.ts` がある |
| NFR3 | `npm run sample-app:build` | 成功する |

## カバレッジの目標

- この作業では、カバレッジの閾値を新しく設けない(express スコープで、テストの方針は Minimal)。
- 既存の設定にカバレッジの閾値がある場合は、変更しない。全体での確認は Build and Test で行う。

## モックとスタブ

- 新しいモックは作らない。jsdom 31 で環境の API が変わったために既存のテストが失敗した場合は、テストの意図を保ったまま、既存のモックやセットアップを修正する。

## テストデータ

- 既存のテストデータ(`packages/sample-app/src/screen-patterns/data/sampleUsers.ts` など)をそのまま使う。新しいテストデータは作らない。

## 新しいテストファイルを作らない理由

依存更新はライブラリの動作を変えず、新しい処理も作らない。そのため、要件ごとの検証は上記の確認コマンドで行い、既存の全テストを回帰テストとして使う。依存の版を確かめるだけのテストファイルを作っても、確認コマンドと同じことを繰り返すだけで、価値がない。
