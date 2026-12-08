# ビジネス概要 — make-you-chic-ui

## 目的

make-you-chic-ui は、他プロジェクト(例: MasterMeister)で Web UI 部品として再利用するための React + TypeScript 製デザインシステムである。`docs/requirements.md` と README では「検証・サンプル用のプロトタイプ」と位置づけられ、将来の本番リポジトリへの移植を前提とし、npm registry には発行しない(`packages/make-you-chic-ui/package.json` は `private: true`)。ライセンスは Apache-2.0。

## 想定利用者

| 利用者 | 利用形態 |
|---|---|
| 利用側アプリの開発者 | git submodule + `file:` 参照、または `npm pack` の tarball で取り込み、`make-you-chic-ui` と `make-you-chic-ui/style.css` を import する(`docs/integration-guide.md`) |
| 利用側で AI Coding Agent を使う開発者 | `docs/skills/layout-css/SKILL.md` を自プロジェクトの `.claude/skills/` にコピーし、画面レイアウト CSS の書き方をエージェントに守らせる |
| デザインレビュー担当・非エンジニア | `html-demo/` をブラウザで直接開いて見た目を確認する(Node.js 不要、FR6) |
| 本リポジトリの開発者 | `packages/sample-app/` を `npm run dev` で起動し、実際に動く React アプリで確認する(FR9) |

## 主な機能

- **UI コンポーネント 20 種**(FR1): Button、FormField / TextInput / Textarea / Select / Checkbox / Switch / RadioGroup(Radio)、Avatar / Badge / Card、Modal / Toast / Alert / Tooltip、Tabs / Dropdown / AppShell(Sidebar + Topbar)、Table、Icon(24 種)。公開 API の全容は `api-documentation.md`、一覧は `component-inventory.md`。
- **初期構築後に追加された主な機能**(コードにあり、docs に一部しか載っていないもの。`code-quality-assessment.md` のドキュメント負債を参照):
  - Table: 行詳細の展開(`renderDetail`)、カスタムセル編集(`editComponent`)、文言差し替え(`labels`)
  - Modal: `role="alertdialog"`、`closeOnBackdropClick`、`finalFocusRef`、`closeLabel`
  - Dropdown: 押せない項目(`disabled`)と説明文(`description`)、`href` 項目、`menuClassName` / `menuStyle`
  - AppShell: N 階層の `navSections`、現在地表示(`current`)、`logo` / `topbarStart` / `topbarEnd`、`navLabels` / `topbarLabels`
  - RadioGroup: `legend`(fieldset 表示)、選択肢ごとの `lang`
  - Alert: `dismissLabel`、`action`
  - Icon: 24 種(mail・users・shield・table・view・folder 等が追加分)
- **テーマ 4 軸**(FR3): ライト/ダーク、ブランド色(blue / green / purple / orange)、フォント(ゴシック/明朝)、文字サイズ(sm / md / lg)。`<html>` の `data-*` 属性とセマンティック CSS トークン層だけで切り替え、localStorage に永続化し、複数タブ間で同期する。
- **デザイントークン**(FR4): プリミティブ / セマンティックの 2 層 CSS カスタムプロパティ。コンポーネント CSS はセマンティックの色トークンのみ参照する(stylelint で強制)。
- **アクセシビリティ**(NFR6): WCAG 2.1 AA を目標。コントラストをテストで確認(`theme/contrast.test.ts`)、axe による自動検査、フォーカストラップと `inert` による背景無効化。
- **日本語 UI と文言差し替え**(NFR7): 既定ラベルは日本語。`labels` / `navLabels` / `topbarLabels` / `closeLabel` / `dismissLabel` で差し替える。
- **画面パターン参考実装**(FR2): List View / Detail View / 編集 Modal / 削除確認(`packages/sample-app/src/screen-patterns/`、配布対象外)。
- **Node.js 不要の HTML 版デモ**(FR6): `html-demo/`。ただし内容は初期構築時点に近く、上記の追加機能はほとんど反映されていない(`component-inventory.md` の html-demo)。

## 主要な業務トランザクション(利用シナリオ)

1. **ライブラリの組み込み**: 利用側がパッケージを取り込み、ルートに `ThemeProvider` / `ToastProvider` / `ModalStackProvider` を配置し、`style.css` と @fontsource のフォントを読み込む。
2. **テーマ切り替え**: ユーザーがテーマ設定 UI を操作 → `useTheme().setXxx` → `<html>` 属性更新・localStorage 保存 → 他タブへ伝播。
3. **一覧→詳細→編集/削除**: sample-app の `/users` で Table を操作し、詳細画面(`/users/:id`)へ遷移し、Modal で編集・削除確認を行う(Toast 通知の例は `/catalog`)。

各トランザクションのコンポーネント間の流れは `architecture.md` の Interaction Diagrams を参照。

## インテントとの関係

インテント「ドキュメントの最新化」(docs-refresh、scope: express)は、初期構築後に追加された機能を `docs/requirements.md`・`docs/integration-guide.md`・`README.md` に反映し、見た目に関わる機能だけを `html-demo/` に移植する。公開 API そのものは変えない。本知識ベースはコミット 496fccb 時点の状態を記録し、ドキュメントと実装の差分を `code-quality-assessment.md` に、html-demo の現状を `component-inventory.md` と `code-structure.md` にまとめている。
