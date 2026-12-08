# コード生成計画 — 依存ライブラリ最新化

## Summary

- Builds: 3 つの package.json の依存を最新化し(メジャー 4 件を含む)、minimatch override の削除、lint・format の除外設定の整理、クリーンインストールを行う
- Touches: `package.json`、`packages/make-you-chic-ui/package.json`、`packages/sample-app/package.json`、`package-lock.json`、`.prettierignore`、`eslint.config.js`、`.oxlintrc.json`(メジャー更新への追従が必要なら、テスト設定・テスト・CSS も)
- Tests: 新しいテストファイルは作らない。既存の全テスト(基準約 298 件)を回帰テストとし、要件ごとに確認コマンド(`npm ls`・`npm audit`・lint・ビルド)を 1 つずつ実行する

## 方針

- 対象は、要件定義 `aidlc/spaces/default/intents/261208-deps-update/inception/requirements-analysis/requirements.md` の FR1〜FR8 と NFR1〜NFR6。
- ユーザーストーリーはない(express スコープ)。各ステップは要件 ID に対応づける。
- 作業はワークスペースのルートで、既存ファイルをその場で書き換えて行う。新しく作るファイルはない見込み。作る場合は Apache-2.0 のライセンスヘッダを付ける(NFR6)。
- テストの方針は test-after / Minimal。依存更新ではライブラリの動作を変えないので、新しいテストファイルは作らない。既存の全テストが通ることを主な検証とし、要件ごとに確認コマンドを 1 つずつ実行する(`unit-test-instructions.md`)。
- 品質の基準を緩めることは禁止する。lint ルールの無効化、テストの削除や skip、閾値の引き下げで通すことはしない。通らない場合は作業を止めて報告する。

## 手順

### 準備

- [x] Step 1: 更新前の基準を取る(FR8 と NFR1〜NFR4 の比較の基準)
  - いまの作業ツリーのまま、`npm test`(テスト数・成功数・失敗数)、`npm run lint`、`npm run lint:css`、`npm run format:check`、`npm run build`、`npm run sample-app:build`、`npm audit` を実行し、結果を記録する。
  - 失敗するものがあれば、それが既存の失敗であることを記録する。
  - `package-lock.json` 内で `hasInstallScript` が付いているパッケージを一覧にして控える。
- [x] Step 2: テストの実行方法を確かめる(テスト実行の準備)
  - `npm run test -w make-you-chic-ui` と `npm run test -w sample-app` が動くことを確かめ、`unit-test-instructions.md` に記録したコマンドと同じであることを確認する。

### 設定の整理

- [x] Step 3: lint・format の除外設定を整理する(FR6.1・FR6.2・FR6.3)
  - `.prettierignore`: `.claude/`・`aidlc/`・`.obsolete/` を追加する。移動済みで存在しない `CLAUDE.md`・`.aidlc-rule-details/` の行と、その説明コメントを整理する。
  - `eslint.config.js`: `ignores` に `.claude`・`aidlc`・`.obsolete` を追加する。
  - `.oxlintrc.json`: `ignorePatterns` に `.claude`・`aidlc`・`.obsolete` を追加する。
  - 既存のライセンスヘッダとコメントの書き方はそのまま残す。
- [x] Step 4: Step 3 の確認(FR6)
  - `npm run lint` と `npm run format:check` を実行し、3 ディレクトリのファイルが対象外になったことを確かめる。

### 依存の更新

- [x] Step 5: メジャー更新 4 件のリリースノートを確認する(FR2)
  - @testing-library/jest-dom 8、jsdom 31、stylelint 18、stylelint-config-standard 41 について、破壊的な変更を確認する。
  - 確認する点: 対応する Node の版、マッチャの登録方法と型拡張、削除・変更されたルール。
  - 必要な修正を洗い出し、`code-summary.md` に記録する。
- [x] Step 6: 3 つの package.json の宣言範囲を書き換える(FR1.1・FR1.2・FR1.3・FR2.1・FR2.2・FR2.3・FR3.1・FR4.1・FR7.1)
  - 範囲内の依存は、`^` の後をそれぞれの最新版にする。作業時点の最新版を `npm view <name> version` で確かめる。
  - jest-dom・jsdom・stylelint・stylelint-config-standard は、新しいメジャー版の最新にする。
  - typescript は `^6.0.3` のまま据え置く。
  - ルートの `overrides.minimatch` を削除する。`overrides` が空になる場合は、キーごと削除する。
  - ライブラリの peerDependencies(react・react-dom の `^19.0.0`)は変更しない。
- [x] Step 7: クリーンインストールする(FR8.1)
  - `node_modules`(ルートと各パッケージ)と `package-lock.json` を削除する。
  - `npm install` を実行する。
  - peer 依存の警告やエラーが出たら、内容を記録する。
- [x] Step 8: 解決結果を確かめる(FR4.2・FR5.1・FR8.2)
  - `npm ls minimatch`: すべて 11.0.8 以上であること。
  - `npm ls cross-spawn`: 7.1.0 より新しいこと。
  - `npm audit`: 0 件であること。
  - Step 1 の一覧と比べて、新しく `hasInstallScript` が付いたパッケージがないこと。付いていれば内容を記録する。
  - minimatch か cross-spawn が脆弱版に解決された場合は、ここで作業を止め、override の追加を人に確認する(要件の前提)。

### メジャー更新への追従

- [x] Step 9: jest-dom 8・jsdom 31 への追従を実装する(FR2.1・FR2.2)
  - Step 5 で見つけた破壊的な変更に合わせて、テスト基盤を修正する。対象は、両パッケージの `vitest.setup.ts`、`vitest.config.ts`、`packages/make-you-chic-ui/src/types/vitest-axe-matchers.d.ts`。
  - 修正が不要な場合は、何もしない。
- [x] Step 10: Step 9 のテストを実行する(FR2.1・FR2.2、NFR1)
  - `npm run test -w make-you-chic-ui` と `npm run test -w sample-app` を実行する。
  - 失敗したテストは、テストの意図を変えずに修正する。
  - テスト数が Step 1 の基準を下回らないことを確かめる。
- [x] Step 11: stylelint 18・stylelint-config-standard 41 への追従を実装する(FR2.3)
  - `npm run lint:css` を実行し、新しいルールでの違反を、見た目を変えない範囲で修正する。
  - 必要なら `.stylelintrc.json` も修正する。ただし、ルールを無効にして通すことはしない。
  - 見た目に影響する修正が必要な場合は、作業を止めて人に確認する。
- [x] Step 12: Step 11 の確認を実行する(FR2.3、NFR2)
  - `npm run lint:css` がエラー 0 件であること。

### 全体の検証

- [x] Step 13: 静的検査とビルドを実行する(NFR2・NFR3・NFR5)
  - `npm run lint`、`npm run format:check`、`npm run build`、`npm run sample-app:build` をすべて成功させる。
  - ライブラリの `dist/` に `.d.ts` が出力されていることを確かめる。
  - `git diff --stat` で、`src/` 配下の変更がメジャー更新への追従に限られていることを確かめる。
  - (追加、人の判断による)更新前から残っていた format:check の差分 12 ファイルを `npm run format` で整形する。中身は行の折り返しだけで、動作は変わらない。整形した後に、format:check・lint・lint:css・テスト・両ビルド・`npm audit` を確かめ直す。`src/` の変更は、この整形とメジャー更新への追従に限られる。
- [x] Step 14: 記録を整える(FR3.2、トレーサビリティ)
  - `code-summary.md` に次を記録する: 更新前後の版の一覧、TypeScript を据え置いた理由、minimatch override を削除した結果、Step 1 と Step 13 の結果の比較。
  - コミットメッセージの案には、TypeScript を据え置いた理由と、override を削除した理由を含める。
  - バージョン制約の記述が変わった場合は、コード知識ベースの `dependencies.md` の更新が必要なことを記録する。知識ベースそのものは、この作業では書き換えない。

## 要件との対応

| 要件 | 手順 |
|---|---|
| FR1.1・FR1.2・FR1.3 | Step 6、Step 7 |
| FR2.1・FR2.2 | Step 5、Step 6、Step 9、Step 10 |
| FR2.3 | Step 5、Step 6、Step 11、Step 12 |
| FR3.1・FR3.2 | Step 6、Step 14 |
| FR4.1・FR4.2 | Step 6、Step 8 |
| FR5.1 | Step 8 |
| FR6.1・FR6.2・FR6.3 | Step 3、Step 4 |
| FR7.1 | Step 6 |
| FR8.1・FR8.2 | Step 1、Step 7、Step 8 |
| NFR1 | Step 1、Step 10 |
| NFR2 | Step 4、Step 12、Step 13 |
| NFR3 | Step 13 |
| NFR4 | Step 8 |
| NFR5 | Step 13 |
| NFR6 | 方針(新しく作るファイルにはヘッダを付ける) |

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "org",
  "ordering": "implement each applicable testable layer, then write and run that layer's tests.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:cff7d75ead70300a3346098ff62caa3129571437ff17d6c28091c2ae9e854e86",
  "contract_sha256": "sha256:8dc162b647d4a0393008077356256bc796702bc876b60dcef87cbd9e02362c9f"
}
```
