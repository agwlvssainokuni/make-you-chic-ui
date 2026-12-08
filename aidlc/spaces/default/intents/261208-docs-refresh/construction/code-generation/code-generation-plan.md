# コード生成計画 — ドキュメント最新化

## Summary

- Builds: 要件・組み込みガイド・README を現在の API に合わせて書き直し、HTML 版デモに追加機能と主要なバリアントを再現し、古いソースコメント 2 か所を直す
- Touches: `docs/requirements.md`、`docs/integration-guide.md`、`README.md`、`html-demo/`(assets/semantic.css、index.html、components/*.html、patterns/*.html)、`packages/make-you-chic-ui/src/index.ts`・`src/theme/useTheme.ts`(コメントのみ)
- Tests: 新しいテストファイルは作らない。要件ごとの確認コマンド(API との突き合わせ、リンクの確認、静的検査)と、既存の全テスト 308 件・両ビルドを回帰の確認とする

## 方針

- 対象は要件定義 `aidlc/spaces/default/intents/261208-docs-refresh/inception/requirements-analysis/requirements.md` の FR1〜FR5 と NFR1〜NFR5。ユーザーストーリーはない(express)ので、各ステップを要件 ID に対応づける。
- 正しさの基準はソースコードとする。ドキュメントに書く props 名・型・既定値・文言は、`aidlc/spaces/default/codekb/make-you-chic-ui/api-documentation.md` を手がかりにしつつ、必ずソースで確かめる。
- `packages/*/src` で変えるのは、FR5 のコメント 2 か所だけ。コードの動作は変えない。
- `.obsolete/` は読まず、参照もしない。
- 新しく作るファイルはない見込み。作る場合は、既存の同じ種類のファイルと同じライセンス表記を付ける。
- ドキュメントは日本語で、既存のガイドと同じです・ます調で書く。
- HTML 版デモは、Node.js なしで直接開けること。外部 CDN は使わない。動きは、クリックで開閉・選択を切り替える程度の小さな JS に留める。
- 各ステップが終わるごとに、そのステップの変更をコミットする(日本語のメッセージ。件名の後に空行を入れる)。

## 手順

### 準備

- [x] Step 1: 作業前の状態を記録する(NFR2・NFR3 の比較の基準)
  - `npm run format:check`、`npm run lint`、`npm run lint:css`、`npm test`(件数)、`npm run build`、`npm run sample-app:build` を実行し、結果を控える。
- [x] Step 2: 確認の手段を用意する(テスト実行の準備)
  - `unit-test-instructions.md` に記録した確認コマンドが、作業前の状態で動くことを確かめる。

### ソースコメント(FR5)

- [x] Step 3: 古いソースコメント 2 か所を直す(FR5.1・FR5.2)
  - `src/index.ts`: @fontsource は利用側が依存に加えるものだと書く(FR8 と一致させる)。
  - `src/theme/useTheme.ts`: 「NFR Requirements: fail-soft」への参照を外し、Provider がないときの振る舞いを本文で説明する。
  - 変更後、`npm test -w make-you-chic-ui` と `npm run build` を実行する。

### 要件ドキュメント(FR1)

- [x] Step 4: `docs/requirements.md` を更新する(FR1.1〜FR1.4)
  - FR1 に、後から追加した機能を書き足す。項目は要件定義 FR1.1 のとおり。
  - FR1 の「Switch・Toggle」を「Switch」に直す。
  - FR9 には全ルートを書き、NFR7 には文言を上書きできる props の範囲を書く。
  - 既存の ID は変えず、新しい ID も作らない。

### 組み込みガイド(FR2)

- [x] Step 5: ガイドの全体を整える(FR2.3・FR2.7・FR2.8)
  - 冒頭の前提に、必要な Node のバージョン(22.22.2 以上)を書く。
  - パッケージ名を `make-you-chic-ui` に統一し、見出しを直す。
  - 「全コンポーネントは className/style を受け付けます」を、実際に受け付けるコンポーネントと、付く要素の表に置き換える。
- [x] Step 6: 入力系コンポーネントの節を書く(FR2.1・FR2.2)
  - 対象は Button、FormField、TextInput、Textarea、Select、Checkbox、Switch、RadioGroup・Radio。
  - Button の loading 中のフォーカス保持、RadioGroup の `legend` / `lang` を含める。
- [x] Step 7: 表示系・フィードバック系の節を書く(FR2.1・FR2.2)
  - 対象は Avatar(`getInitials`)、Badge、Card、Icon、Alert、Toast(`useToast`)、Tooltip、Modal。
  - Modal の `size`・`initialFocusRef`・`closeLabel`・`closeOnBackdropClick`・`role="alertdialog"`、Alert の `dismissLabel` を含める。
- [x] Step 8: ナビゲーション・レイアウト系と Table の節を書く(FR2.1・FR2.2・FR2.6)
  - 対象は Tabs、Dropdown(`href`・`placement`・キーボード操作)、AppShell(`useAppShell`、`onClick` によるルーター連携、折り畳み状態の localStorage キー)、Table。
  - Table には、ソート、行選択、セル編集(`editable` / `editComponent` / `getValue` / `DefaultCellEditor`)、行の開閉、`labels`、列幅の調整、`aria-label` を含める。
- [x] Step 9: 横断的な節を書く(FR2.4・FR2.5・FR2.6)
  - 「UI 文言の上書き」: 文言を上書きできる props と既定の文言の表。
  - 「使えるアイコン」: 24 種の名前と、`label` の扱い。
  - テーマ節: localStorage のキー名、初回は `prefers-color-scheme` に従うこと、`<html>` の `data-*` 属性。
- [x] Step 10: ガイドを API と突き合わせて確かめる(FR2 共通、NFR1)
  - ガイドに出てくる props 名・型名・既定値・文言を、ソースと 1 つずつ照合する。
  - 使用例のコードが、実在する props と型だけを使っていることを確かめる。
  - export されている全ての値に、ガイドの記載があることを確かめる。

### README(FR3)

- [x] Step 11: `README.md` を更新する(FR3.1〜FR3.4)
  - 「特徴」に主な機能を書き足す。
  - 必要な Node のバージョンを書く。
  - lint の対象の説明を直す。
  - sample-app の画面を短く説明する。

### HTML 版デモ(FR4)

- [x] Step 12: 色トークンと名称を直す(FR4.1・FR4.9)
  - `html-demo/assets/semantic.css` に、不足している 10 個のトークンを、React 版の `semantic.css` と同じ値で加える。
  - primary ボタンなどの直書きの色(`#fff`)をトークンに置き換える。
  - 全ページのタイトルと見出しを `make-you-chic-ui` に変える。
  - green・orange ブランドで、primary ボタンの文字がトークンの色になることを確かめる。
- [x] Step 13: アイコンと Button を直す(FR4.2・FR4.6)
  - アイコン一覧ページに 24 種すべてを表示する。SVG は React 版の `components/Icon/icons` と同じ形にする。
  - Button に ghost・lg・loading(スピナー)を加える。
- [x] Step 14: Alert と Toast を直す(FR4.7・FR4.8)
  - Alert に、4 バリアント・タイトル・アイコン・閉じるボタン・アクションを加える。
  - Toast に、4 バリアントとアイコンを加える。
- [x] Step 15: Dropdown と AppShell を直す(FR4.3・FR4.4)
  - Dropdown に、押せない項目と、説明文の付いた項目を加える。
  - サイドバーに、N 階層(見出し・入れ子・開閉ボタン)と現在地の印を加える。現在地の印は、開いた状態と畳んだ状態の両方を再現する。
  - サイドバーのアイコンを、絵文字から SVG に変える。
  - Topbar の `logo` / `topbarStart` / `topbarEnd` の位置に例を置く。
- [ ] Step 16: Table を直す(FR4.5)
  - 行選択のチェックボックス(全選択を含む)、列幅を調整するハンドル、行の開閉と詳細の表示、chevron のソートアイコンを加える。
  - table-demo と list-view の両方で、Table の見た目を揃える。
- [ ] Step 17: HTML 版デモを React 版と突き合わせる(FR4 共通)
  - 使っている CSS クラス名と色トークンが、React 版の CSS と一致することを確かめる。
  - 各ページを開いたとき、ブラウザのコンソールにエラーが出ないことを確かめる。

### 全体の検証

- [ ] Step 18: 全体を検証する(NFR2〜NFR5)
  - 次のコマンドがすべて成功し、テストは 308 件すべてが通ること: `npm run format:check`、`npm run lint`、`npm run lint:css`、`npm test`、`npm run build`、`npm run sample-app:build`。
  - ドキュメント(`README.md`・`docs/`)内の相対リンクが、すべて実在するファイルを指す。
  - `.obsolete` への参照がない。
  - `git diff` で、`packages/*/src` の変更がコメント 2 か所だけであることを確かめる。
- [ ] Step 19: 記録を整える(トレーサビリティ)
  - `code-summary.md` と `traceability.json` を作る。

## 要件との対応

| 要件 | 手順 |
|---|---|
| FR1.1〜FR1.4 | Step 4 |
| FR2.1・FR2.2 | Step 6、Step 7、Step 8、Step 10 |
| FR2.3・FR2.7・FR2.8 | Step 5 |
| FR2.4・FR2.5・FR2.6 | Step 8、Step 9 |
| FR3.1〜FR3.4 | Step 11 |
| FR4.1・FR4.9 | Step 12 |
| FR4.2・FR4.6 | Step 13 |
| FR4.7・FR4.8 | Step 14 |
| FR4.3・FR4.4 | Step 15 |
| FR4.5 | Step 16 |
| FR4 共通 | Step 17 |
| FR5.1・FR5.2 | Step 3 |
| NFR1 | Step 10、Step 17 |
| NFR2〜NFR5 | Step 1、Step 18 |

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
