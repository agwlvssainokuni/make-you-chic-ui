# ビジネス概要 — make-you-chic-ui

## 目的

make-you-chic-ui は、他プロジェクト(例: MasterMeister)で Web UI 部品として再利用するための React + TypeScript 製デザインシステムである。README では「検証・サンプル用のプロトタイプ」と位置づけられ、将来の本番リポジトリへの移植を前提とし、npm registry には発行しない(`packages/make-you-chic-ui/package.json` は `private: true`)。

## 想定利用者

| 利用者 | 利用形態 |
|---|---|
| 利用側アプリの開発者 | git submodule + `file:` 参照、または `npm pack` の tarball で取り込み、`make-you-chic-ui` と `make-you-chic-ui/style.css` を import する(`docs/integration-guide.md`) |
| デザインレビュー担当・非エンジニア | `html-demo/` をブラウザで直接開いて見た目を確認する |
| 本リポジトリの開発者 | `packages/sample-app/` を `npm run dev` で起動し、実際に動く React アプリで確認する |

## 主な機能

- **UI コンポーネント 20 種**: Button、FormField / TextInput / Textarea / Select / Checkbox / Switch / RadioGroup(Radio)、Avatar / Badge / Card、Modal / Toast / Alert / Tooltip、Tabs / Dropdown / AppShell(Sidebar + Topbar)、Table、Icon(24 種)。一覧は `component-inventory.md` を参照。
- **テーマ 4 軸**: ライト/ダーク、ブランド色(blue / green / purple / orange)、フォント(ゴシック/明朝)、文字サイズ(sm / md / lg)。`<html>` の `data-*` 属性とセマンティック CSS トークン層だけで切り替え、localStorage に永続化し、複数タブ間で同期する。
- **デザイントークン**: プリミティブ / セマンティックの 2 層 CSS カスタムプロパティ。コンポーネント CSS はセマンティックの色トークンのみ参照する(NFR2、stylelint で強制)。
- **アクセシビリティ**: WCAG 2.1 AA コントラストをテストで確認(`theme/contrast.test.ts`)、axe による自動検査、フォーカストラップと `inert` による背景無効化。
- **日本語 UI**: 既定ラベルは日本語(例: `閉じる`)。各コンポーネントは `labels` 等の prop で差し替え可能。
- **画面パターン参考実装**: List View / Detail View / 編集 Modal / 削除確認(`packages/sample-app/src/screen-patterns/`、配布対象外)。

## 主要な業務トランザクション(利用シナリオ)

1. **ライブラリの組み込み**: 利用側がパッケージを取り込み、ルートに `ThemeProvider` / `ToastProvider` / `ModalStackProvider` を配置し、`style.css` を読み込む。
2. **テーマ切り替え**: ユーザーがテーマ設定 UI を操作 → `useTheme().setXxx` → `<html>` 属性更新・localStorage 保存 → 他タブへ伝播。
3. **一覧→詳細→編集/削除**: sample-app の `/users` で Table を操作し、詳細画面へ遷移し、Modal で編集・削除確認を行う(Toast 通知の例は `/catalog`)。

各トランザクションのコンポーネント間の流れは `architecture.md` の Interaction Diagrams を参照。

## インテントとの関係

インテント「依存ライブラリ最新化」(deps-update、scope: express)は、上記の機能を変えずに 3 つの `package.json` の依存を最新化した(公開 export に差分なし)。本知識ベースはその完了後の状態(コミット a4b6e3b)を記録している。更新後の版と制約は `technology-stack.md` と `dependencies.md` を参照。
