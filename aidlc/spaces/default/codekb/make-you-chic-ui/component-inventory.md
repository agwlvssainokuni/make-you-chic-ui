# コンポーネント一覧 — make-you-chic-ui

見出し名は `reverse-engineering-timestamp.md` の Scope of Analysis の `components` と一致させている。props・既定値の詳細は `api-documentation.md`、外部依存は `dependencies.md` を参照。各 UI コンポーネントの「html-demo」行は、`html-demo/` で現在どこまで見せているか(見た目の移植の比較用)を示す。

## パッケージ / トップレベル

### make-you-chic-ui
- **場所**: `packages/make-you-chic-ui/`
- **責務**: デザインシステム本体。`src/index.ts` から 28 の値と 50 の型を公開し、Vite library mode で `dist/` を出力する。
- **依存**: peer `react` / `react-dom`。ランタイムの `dependencies` はない。内部に下記の theme・utils・各コンポーネントを含む。

### sample-app
- **場所**: `packages/sample-app/`
- **責務**: ライブラリの動作確認用 SPA(FR9)。`main.tsx` で `ThemeProvider` → `ToastProvider` → `ModalStackProvider` → `BrowserRouter` を構成し、@fontsource のフォント 8 ファイル(Sans / Serif × 400・500・600・700、japanese サブセット)を import する。`App.tsx` で 6 ルートを定義する(`/login` 以外は AppShell レイアウト。Sidebar は平らな `navItems` 3 項目: カタログ / ユーザー管理 / テーマ設定)。
- **ページ**: CatalogPage(`/catalog`。Button 4 バリアント × 3 サイズ + loading、FormField + TextInput / Textarea / Select(エラー表示)、Checkbox・Switch、RadioGroup(legend なし / `legend` + `lang` あり)、Avatar 3 サイズ、Badge(文字・件数)、Icon 16 種、Card、Alert 4 バリアント(danger は閉じるボタン付き)、Toast、Tooltip、Modal(通常 / `role="alertdialog"` + `closeOnBackdropClick={false}`)、Tabs(controlled)、Dropdown(`href` 項目あり)、Table(ソート・カスタム `editComponent`・既定編集・`renderDetail`・英語 `labels` への切り替え))、LoginPage(`/login`、AppShell の外)、UserListPage / UserDetailPage(画面パターンの組み合わせ)、ThemeSettingsPage(FormField + RadioGroup × 4 軸)。
- **依存**: make-you-chic-ui(ソース alias)、react-router、@fontsource/noto-sans-jp・noto-serif-jp。

### screen-patterns
- **場所**: `packages/sample-app/src/screen-patterns/`
- **責務**: ListView(検索・役割フィルタ・Table・行選択・一括削除・行ごとの操作)、DetailView(Avatar・Badge・Tabs・`description-list` クラスの `<dl>`・権限 Table・危険操作 Card)、EditUserModal(新規/編集フォーム)、DeleteConfirmModal(`simple` / `typed-confirmation`)、サンプルデータ `sampleUsers.ts` の参考実装(FR2)。配布対象外。
- **依存**: make-you-chic-ui のコンポーネント群。

### html-demo
- **場所**: `html-demo/`
- **責務**: Node.js 不要の静的デモ(FR6)。トップ `index.html`、基盤 2 ページ(theme-demo・icon-demo)、コンポーネント 5 ページ(basic-input・static-display・feedback・nav-layout・table)、画面パターン 2 ページ(list-view・detail-view)。自前の `assets/tokens.css` / `semantic.css` / `fonts.css` と Noto の woff2(Sans / Serif × 400・700)+ OFL ライセンスを同梱。
- **依存**: なし。ライブラリの CSS は読み込まず、コンポーネント CSS は各ページの `<style>` に簡略版を手書きしている。`assets/semantic.css` はライブラリ版から 10 トークン欠けている(`code-structure.md` の「html-demo の内容」)。ページ単位の詳細も同節を参照。

### docs
- **場所**: `README.md`、`docs/requirements.md`、`docs/integration-guide.md`、`docs/skills/layout-css/SKILL.md`
- **責務**: README は概要・構成・コマンド。requirements は FR1〜FR9 / NFR1〜NFR9(ソースのコメントが参照する ID の定義元)。integration-guide は組み込み手順(submodule / npm pack)、必須 Provider、フォント、使い方の例(Button・FormField + TextInput・Table・AppShell・Dropdown・Modal)、テーマ、スタイルカスタマイズ、制約。SKILL.md は利用側 AI エージェント向けのレイアウト CSS 方針。
- **状態**: 初期構築後に追加された API の多くが未記載(`code-quality-assessment.md` のドキュメント負債)。

## ライブラリ内部モジュール

### theme
- **場所**: `src/theme/`
- **責務**: `ThemeProvider` / `useTheme`(4 軸の状態・永続化・`<html>` 反映・タブ同期)、`validation.ts`(許可値・既定値)、`storage.ts`(例外を握りつぶす localStorage アクセス、キー定義)、`contrast.ts`(WCAG コントラスト計算、テスト専用)、`types.ts`、`tokens.css` / `semantic.css`。
- **依存**: react。

### utils
- **場所**: `src/utils/`
- **責務**: `useControllableState`(入力系・Tabs・Sidebar で共有)、`useFocusTrap` + `getFocusableElements`(Modal)、`computeFloatingPosition`(Tooltip / Dropdown の配置・1 回のフリップ・ビューポート内クランプ)。
- **依存**: react。

## UI コンポーネント(`src/components/`)

### Icon
- **責務**: SVG アイコン 24 種のレジストリ(`registry.ts` + `icons/*.tsx`)。`label` の有無で意味のある画像 / 装飾を切り替える。未知の名前は何も描画せず開発時警告。
- **依存**: なし(他コンポーネントから広く利用される)。
- **html-demo**: icon-demo.html に 6 種(menu・chevron-down・close・check・bell・user)のみ。

### Button
- **責務**: 4 バリアント(primary / secondary / danger / ghost)・3 サイズ・loading 状態(スピナー、`aria-busy`、フォーカスを保つ)。forwardRef。
- **html-demo**: primary / secondary(basic-input)、danger(feedback・patterns)、`size-sm`(list-view の一括削除のみ)。ghost・lg・loading の見た目はなく、disabled は不透明度を下げるだけ(basic-input)。primary の文字色は `#fff` 直書き(ライブラリは `--color-primary-text` で green / orange を濃色文字に切り替える)。

### FormField
- **責務**: ラベル・必須マーク・エラー(`role="alert"`)・補助テキストを持つフィールド枠。`FormFieldContext` と `useFieldProps` で子の入力へ `id` / `aria-*` を配る。
- **html-demo**: 必須マーク付きと、エラー表示付きの 2 例。helperText はない。

### TextInput
- **責務**: 単一行入力。`useControllableState`、`useFieldProps`。forwardRef。
- **html-demo**: あり(basic-input・list-view・detail-view)。

### Textarea
- **責務**: 複数行入力(既定 3 行、縦リサイズ)。TextInput と同じ構成。
- **html-demo**: あり(basic-input)。

### Select
- **責務**: ネイティブ `<select>` ベース。chevron-down アイコンを重ねる。
- **html-demo**: ネイティブの `<select>` のみ(chevron アイコンなし)。

### Checkbox
- **責務**: 独自の箱とチェック印(Icon `check`)。`label` で簡易ラベル。Table の行選択でも使用(全選択は indeterminate 対応)。
- **html-demo**: ネイティブのチェックボックスのまま(独自の箱・チェック印なし)。

### Switch
- **責務**: `role="switch"` + `aria-checked` のトラック/つまみ型トグル。
- **html-demo**: `role="switch"` のネイティブチェックボックスのまま(トラック/つまみなし)。

### RadioGroup
- **責務**: データ駆動の `RadioGroup`(`legend` 指定時は fieldset / legend、未指定時は `role="radiogroup"`、選択肢ごとの `lang`)と単体の `Radio`。
- **html-demo**: `role="radiogroup"` + ネイティブのラジオ 2 つ。legend 版・独自の円・disabled はない。

### Avatar
- **責務**: 画像または `getInitials` によるイニシャル表示。画像の読み込みに失敗したらイニシャルへ切り替える。3 サイズ。
- **html-demo**: イニシャルの 3 サイズ(static-display)、detail-view のヘッダ。画像表示はない。

### Badge
- **責務**: 文字ラベルまたは件数(`maxCount` 超過は `+` 表記)、空ならドット表示。4 バリアント(primary / secondary / danger / success)。
- **html-demo**: primary(3)・danger(99+)、list-view の primary / secondary、detail-view のバリアントなし。success・ドット表示はない。

### Card
- **責務**: div ラッパー。forwardRef。
- **html-demo**: あり(static-display・detail-view)。

### Modal
- **責務**: ポータル描画のダイアログ(サイズ sm / md / lg、`dialog` / `alertdialog`)。`ModalStackProvider` / `useModalStack`(スタック管理・背景 `inert`・フォーカス復元)、`useFocusTrap`、Escape / 背景クリック(`closeOnBackdropClick`)で閉じる、`initialFocusRef` / `finalFocusRef`、`closeLabel`。
- **依存**: utils、Icon。
- **html-demo**: feedback の削除確認(Escape・背景クリックで閉じる、閉じるボタンは「×」文字)、detail-view の氏名入力式確認(ヘッダなし)。サイズ違い・フォーカストラップ・alertdialog はない。

### Toast
- **責務**: `ToastProvider`(キュー・新しいものが先頭・自動消去・ホバーで一時停止、ポータル描画)と `useToast`(`show` / `dismiss`)。4 バリアントとアイコン。
- **依存**: Icon。
- **html-demo**: 1 種類(成功色の左線固定、アイコンなし、4 秒で消える)。バリアント・ホバー停止はない。

### Alert
- **責務**: 常時表示のインライン通知。4 バリアント(アイコン付き、danger / warning は `role="alert"`)、タイトル、閉じるボタン(`onDismiss`・`dismissLabel`)、アクションボタン。
- **依存**: Icon。
- **html-demo**: バリアントなしの 1 例(危険色の背景、テキストのみ)。info / success / warning、タイトル、アイコン、閉じるボタン、アクションはない。

### Tooltip
- **責務**: ホバー/フォーカスから 300ms 遅れて表示し、`cloneElement` で子に `aria-describedby` とイベントハンドラを付ける。placement 4 方向 + フリップ。
- **依存**: utils(computeFloatingPosition)。
- **html-demo**: 上方向のみ、CSS の hover / focus-within で即時表示。

### Tabs
- **責務**: タブリスト + パネル。controlled / uncontrolled、矢印・Home・End での自動アクティブ化、roving tabindex。
- **html-demo**: nav-layout(2 タブ、静的で切り替えなし)、detail-view(3 タブ、クリックで切り替え)。

### Dropdown
- **責務**: トリガー要素 + メニュー(キーボード操作、`href` / `onClick` 項目、`disabled` / `description` 付き項目、`menuClassName` / `menuStyle`)。
- **依存**: utils(computeFloatingPosition)。
- **html-demo**: nav-layout のユーザーメニュー(2 項目、クリックで開閉)のみ。disabled / description 項目・キーボード操作はない。

### AppShell
- **責務**: Sidebar(フラットな `navItems` または見出し付き N 階層の `navSections`、開閉ボタン、`current` / `contains-current` の印、折り畳み)+ Topbar(`logo` / `topbarStart` / `topbarEnd`、折り畳みボタン、Avatar のユーザーメニュー)+ コンテンツ。`AppShellContext` / `useAppShell`、折り畳み状態を localStorage に保存。`navLabels` / `topbarLabels`。
- **依存**: Icon、Avatar、Dropdown、theme/storage。
- **html-demo**: nav-layout に平らな 2 項目(絵文字アイコン)、折り畳み切り替え、ユーザー名のドロップダウン。`navSections`(見出し・入れ子・開閉)、現在地の印、`logo` / `topbarStart` / `topbarEnd`、Avatar はない。

### Table
- **責務**: 並べ替え(3 段階)・行選択(全選択、indeterminate)・外部ページング・列幅のドラッグ調整・セル編集(`DefaultCellEditor` / `editComponent`)・行詳細の展開(`renderDetail`)・文言差し替え(`labels`)。純粋ロジックは `tableLogic.ts` に分離(fast-check によるプロパティテストあり)。
- **依存**: Checkbox、Button、Icon、TextInput(`CellEditor.tsx`)。
- **html-demo**: table-demo に 1 列ソート(▲▼ の文字)・ページング・名前セルの編集。list-view にネイティブ checkbox の行選択。列幅調整・行詳細・カスタム editComponent・chevron のソートアイコンはない。
