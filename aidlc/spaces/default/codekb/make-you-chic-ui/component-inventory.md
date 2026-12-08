# コンポーネント一覧 — make-you-chic-ui

見出し名は `reverse-engineering-timestamp.md` の Scope of Analysis の `components` と一致させている。props の詳細は `api-documentation.md` を参照。

## パッケージ / トップレベル

### make-you-chic-ui
- **場所**: `packages/make-you-chic-ui/`
- **責務**: デザインシステム本体。`src/index.ts` から全コンポーネント・フック・型を公開し、Vite library mode で `dist/` を出力する。
- **依存**: peer `react` / `react-dom`。内部に下記の theme・utils・各コンポーネントを含む。

### sample-app
- **場所**: `packages/sample-app/`
- **責務**: ライブラリの動作確認用 SPA。`main.tsx` で `ThemeProvider` → `ToastProvider` → `ModalStackProvider` → `BrowserRouter` を構成し、`App.tsx` で 6 ルートを定義(`/login` 以外は AppShell レイアウト)。
- **依存**: make-you-chic-ui(ソース alias)、react-router、@fontsource/noto-sans-jp・noto-serif-jp(japanese サブセット 400〜700)。

### screen-patterns
- **場所**: `packages/sample-app/src/screen-patterns/`
- **責務**: ListView(検索・フィルタ・Table・一括削除)、DetailView(Avatar・Tabs・Card・権限 Table)、EditUserModal(新規/編集フォーム)、DeleteConfirmModal、サンプルデータ `sampleUsers.ts` の参考実装。配布対象外。
- **依存**: make-you-chic-ui のコンポーネント群。

### html-demo
- **場所**: `html-demo/`
- **責務**: Node.js 不要の静的デモ(トップ、7 コンポーネントデモ、2 画面パターン)。自前の `tokens.css` / `semantic.css` / `fonts.css` と Noto woff2 + OFL ライセンスを同梱。
- **依存**: なし(ライブラリの CSS の手動コピー。内容は乖離している)。

### docs
- **場所**: `README.md`、`docs/integration-guide.md`
- **責務**: 組み込み手順(submodule / npm pack)、必須 Provider、フォント、テーマ、スタイルカスタマイズ指針、既知の制約。

## ライブラリ内部モジュール

### theme
- **場所**: `src/theme/`
- **責務**: `ThemeProvider` / `useTheme`(4 軸の状態・永続化・`<html>` 反映・タブ同期)、`validation.ts`(許可値・既定値)、`storage.ts`(例外を握りつぶす安全な localStorage アクセス)、`contrast.ts`(WCAG コントラスト計算、テスト専用)、`tokens.css` / `semantic.css`。
- **依存**: react。

### utils
- **場所**: `src/utils/`
- **責務**: `useControllableState`(入力系 6 種で共有)、`useFocusTrap` + `getFocusableElements`(Modal)、`computeFloatingPosition`(Tooltip / Dropdown の配置・フリップ・クランプ)。
- **依存**: react。

## UI コンポーネント(`src/components/`)

### Icon
SVG アイコン 24 種のレジストリ(`registry.ts` + `icons/*.tsx`)。未知の名前は何も描画せず開発時警告。依存: なし(他コンポーネントから広く利用される)。

### Button
4 バリアント・3 サイズ・loading 状態。forwardRef。

### FormField
ラベル・エラー・補助テキストを持つフィールド枠。`FormFieldContext` と `useFieldProps` で子の入力へ `id` / `aria-*` を配る。

### TextInput
単一行入力。`useControllableState`、`useFieldProps`。forwardRef。

### Textarea
複数行入力。TextInput と同構成。

### Select
ネイティブ `<select>` ベース。Icon(chevron)を使用。

### Checkbox
チェックボックス。`useControllableState`。

### Switch
`role="switch"` + `aria-checked` のトグル。

### RadioGroup
`RadioGroup` と単体 `Radio`。fieldset / legend 構成。

### Avatar
画像または `getInitials` によるイニシャル表示。画像読み込み失敗時にイニシャルへ切り替え(prop 変更時の state リセットはレンダー中に実施)。

### Badge
ラベルまたは件数(`maxCount` 超過は `+` 表記)。

### Card
div ラッパー。forwardRef。

### Modal
ポータル描画のダイアログ。`ModalStackProvider` / `useModalStack`(スタック管理・z-index・背景 `inert`・フォーカス復元)、`useFocusTrap`、Escape / 背景クリックで閉じる。依存: utils、Icon。

### Toast
`ToastProvider`(キュー・自動消去・ホバーで一時停止、`role="status"` のポータル)と `useToast`。依存: Icon。

### Alert
インライン通知。閉じる操作・アクションボタン。依存: Icon。

### Tooltip
ホバー/フォーカス 300ms 遅延で表示、`cloneElement` で子に `aria-describedby` を付与。依存: utils(computeFloatingPosition)。

### Tabs
タブリスト + パネル。controlled / uncontrolled。

### Dropdown
トリガー要素 + メニュー(キーボード操作、href / onClick 項目)。依存: utils(computeFloatingPosition)。

### AppShell
Sidebar(フラット `navItems` または N 階層 `navSections`、折り畳み)+ Topbar(ロゴ・ユーザーメニュー)+ コンテンツ。`AppShellContext` / `useAppShell`、折り畳み状態を localStorage に保存。依存: Icon、Avatar、Dropdown。

### Table
並べ替え・行選択(全選択)・ページング・セル編集(`DefaultCellEditor` / `editComponent`)・行詳細展開。純粋ロジックは `tableLogic.ts` に分離(fast-check によるプロパティテストあり)。依存: Checkbox、Button、Icon。
