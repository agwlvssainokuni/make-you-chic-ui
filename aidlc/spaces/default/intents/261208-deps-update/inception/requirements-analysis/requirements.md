# 要件定義 — 依存ライブラリ最新化

## 意図の分析

- **依頼(原文)**: 「依存ライブラリ最新化」
- **目的**: ワークスペースの 3 つの package.json(ルート、`packages/make-you-chic-ui`、`packages/sample-app`)で宣言している依存を、2026-12-09 時点の最新版に揃える。あわせて、`npm audit` で検出されている脆弱性 2 件を解消する。ライブラリの公開 API と動作は変えない。
- **種類**: 保守(依存更新)。対象は既存リポジトリ全体の開発ツールとランタイム依存。
- **複雑さ**: 標準。メジャー更新 4 件(jest-dom・jsdom・stylelint・stylelint-config-standard)で修正が必要になる可能性がある。
- **前提とした調査結果**: 2026-12-09 の `npm outdated` と `npm audit` の結果(`requirements-analysis-questions.md` の冒頭)、およびコード知識ベース `aidlc/spaces/default/codekb/make-you-chic-ui/dependencies.md`。

## 機能要件

### FR1 範囲内(minor / patch)の更新

package.json の宣言範囲 `^x.y.z` を、それぞれの最新版に書き換える。

- **FR1.1** ルート `package.json` の devDependencies を最新版にする。
  - 対象: @testing-library/user-event 14.6.14、@types/node 26.6.11、@typescript-eslint/parser 8.75.0、@vitejs/plugin-react 6.3.1、eslint 10.16.0、oxlint 1.97.0、prettier 3.10.2、vite 8.4.2、vitest 5.1.2。
  - その時点でさらに新しい patch / minor 版が出ていれば、それを使う。
  - 合否: `npm outdated` で、FR2・FR3 の対象を除いて Wanted と Latest の差分がない。
- **FR1.2** `packages/make-you-chic-ui/package.json` の devDependencies を最新版にする。
  - 対象: @types/react・@types/react-dom 19.3.3、fast-check 4.11.0、react・react-dom(dev 用)の最新版。
  - 合否: FR1.1 と同じ。
- **FR1.3** `packages/sample-app/package.json` の依存を最新版にする。
  - 対象: @fontsource/noto-sans-jp・noto-serif-jp 5.3.2、react-router 8.5.3、react・react-dom、@types/react・@types/react-dom。
  - 合否: FR1.1 と同じ。

### FR2 メジャー更新(Q1 = A: 4 つとも更新し、壊れた箇所はこの作業の中で直す)

- **FR2.1** @testing-library/jest-dom を 8 系の最新版(8.0.0 以上)に更新する。マッチャの型拡張と `vitest.setup.ts` の読み込み方法に破壊的な変更があれば、合わせて修正する。
- **FR2.2** jsdom を 31 系の最新版(31.0.1 以上)に更新する。テスト環境の差で失敗したテストは、テストの意図を変えずに修正する。
- **FR2.3** stylelint を 18 系、stylelint-config-standard を 41 系の最新版に、同時に更新する。新しいルールで違反になった CSS は、見た目を変えない範囲で修正する。見た目に影響する修正が必要な場合は、ルールを無効にせず、Code Generation の計画で人に確認する。
- 合否(FR2 共通): 4 パッケージが上記のメジャー版で解決されており(`npm ls <name>`)、NFR1〜NFR3 を満たす。

### FR3 TypeScript の据え置き(Q2 = A)

- **FR3.1** typescript は `^6.0.3` のまま据え置く。
- **FR3.2** 据え置く理由を記録に残す。理由は、@typescript-eslint/parser 8.75.0 の peer 指定が `typescript >=4.8.4 <6.1.0` で、TypeScript 7.0.2 を実行時に拒否するため。記録先はコミットメッセージ、およびコード知識ベースの `dependencies.md`(更新が必要な場合)。
- 合否: `package.json` の typescript が `^6.0.3` で、理由がコミットメッセージに書かれている。

### FR4 minimatch override の削除(Q3 = A)

- **FR4.1** ルート `package.json` の `overrides.minimatch` を削除し、上流の指定どおりに解決させる。上流の指定は、eslint が `^11.0.5`、@typescript-eslint/typescript-estree が `^11.0.1`。
- **FR4.2** 削除した後も、解決される minimatch が脆弱性の範囲(〜11.0.7)に入っていないことを確かめる。
- 合否: `npm ls minimatch` で、すべての解決版が 11.0.8 以上である。`npm audit` に minimatch が出ない。削除で脆弱版に戻る場合は、Code Generation の中で人に確認する。

### FR5 脆弱性の解消

- **FR5.1** `npm audit` の 2 件を解消する。対象は cross-spawn(critical、7.0.0〜7.1.0)と minimatch(high)。cross-spawn は推移依存のため、クリーンインストールと上流の更新で解消を図る。
- 合否: `npm audit` が 0 件。

### FR6 lint / format の除外設定(Q4 = A)

- **FR6.1** `.prettierignore` に `.claude/`・`aidlc/`・`.obsolete/` を追加する。あわせて、移動済みで存在しなくなった `CLAUDE.md`・`.aidlc-rule-details/` の行と、その説明コメントを整理する。
- **FR6.2** `eslint.config.js` の `ignores` に、`.claude`・`aidlc`・`.obsolete` を追加する。
- **FR6.3** `.oxlintrc.json` の `ignorePatterns` に、`.claude`・`aidlc`・`.obsolete` を追加する。
- 合否: `npm run lint` と `npm run format:check` が、この 3 ディレクトリのファイルを対象にしない。

### FR7 据え置くもの

- **FR7.1** `packages/make-you-chic-ui` の peerDependencies(react・react-dom の `^19.0.0`)は変更しない。最低限サポートする版の宣言だからである。
- 合否: peerDependencies の差分がない。

### FR8 更新の手順

- **FR8.1** これまでの更新と同じ手順で行う。
  1. package.json を書き換える。
  2. `node_modules` と `package-lock.json` を削除する。
  3. `npm install` でクリーンインストールする。
- **FR8.2** 新しく `hasInstallScript` が付いたパッケージがないかを確かめる。付いていた場合は内容を報告する。
- 合否: `package-lock.json` を作り直してあり、`hasInstallScript` の差分を確認した結果が記録されている。

## 非機能要件

- **NFR1 テスト**: 両パッケージで `npm test` がすべて成功する。テスト数は更新前の基準を下回らない。基準は前回の記録で 298 件で、Code Generation の前に実際に数え直す。テストを削除したり skip にしたりして成功させてはならない。
- **NFR2 静的検査**: `npm run lint`、`npm run lint:css`、`npm run format:check` がエラー 0 件で成功する。
- **NFR3 ビルド**: `npm run build`(ライブラリ)と `npm run sample-app:build` が成功する。ライブラリの `dist/` に型定義(`.d.ts`)が出力される。
- **NFR4 セキュリティ**: `npm audit` が 0 件(FR5 と同じ)。
- **NFR5 互換性**: ライブラリの公開 API は変えない。具体的には、`src/index.ts` の export と、各コンポーネントの props・CSS クラス名・CSS トークン。合否: `src/` 配下の変更は、FR2 の追従修正(CSS の lint 修正、テストの修正)に限る。
- **NFR6 成果物の規約**: 新しく作るコードファイルや設定ファイルには、既存のファイルと同じ Apache-2.0 のライセンスヘッダを付ける。

## 制約

- Node の実行環境は、依存側の要求(vite 8 は `^20.19.0 || >=22.12.0`、react-router 8 は `>=22.22.0`)を満たしているものとする。
- テストの方針は express スコープの Minimal 戦略とする。既存のテストがすべて通ることを主とし、新しく足すテストは要件ごとの必要最小限にする。

## 前提

- `npm outdated` の結果は 2026-12-09 時点のもの。作業時点でさらに新しい版が出ていれば、FR1・FR2 の方針(範囲内は最新版、メジャー 4 件は最新版、TypeScript は据え置き)に従って、その版を使う。 [assumption]
- cross-spawn は推移依存で、直接の宣言はない。上流の更新とクリーンインストールで、修正版(7.1.0 より新しい版)に解決されると見込んでいる。解決されない場合は、override の追加を Code Generation で人に確認する。 [assumption]

## 対象外

- TypeScript 7 への更新(FR3)
- package.json への `engines` の追加
- vitest-axe(0.1.0)の置き換え、または更新。最新版を確認したうえで、現状維持とする
- React の peer 範囲の変更(FR7)
- ライブラリの機能追加や、API の変更

## 未解決の点

- メジャー更新 4 件の破壊的な変更の内容と、必要な修正の量。Code Generation の計画を立てる段階で、各リリースノートを確かめて見積もる。
- 除外設定を整えた後の状態での、更新前の lint・format の結果。Code Generation の前の基準取りで確かめる。
