# API ドキュメント — make-you-chic-ui

本システムに HTTP / GraphQL / gRPC 等のネットワーク API は存在しない。公開 API は (1) npm パッケージの JavaScript/TypeScript エクスポート、(2) CSS(スタイルシート、CSS カスタムプロパティ、`<html>` の `data-*` 属性、`mycui-*` クラス)、(3) localStorage キーの 3 種類である。以下はコミット 496fccb のソース(`packages/make-you-chic-ui/src/`)から直接読み取ったもので、ドキュメント更新の照合元として使えるよう、全エクスポート・全 props・全既定値を載せている。

表の「既定」欄の「—」は既定値なし(未指定なら `undefined`)、「必須」は省略できない prop を表す。

## 1. パッケージエントリポイント

`packages/make-you-chic-ui/package.json` の `exports`:

| サブパス | 条件 | 実体 |
|---|---|---|
| `make-you-chic-ui` | `types` | `./dist/index.d.ts` |
| | `import` | `./dist/index.js`(ESM) |
| | `require` | `./dist/index.cjs`(CJS) |
| `make-you-chic-ui/style.css` | — | `./dist/index.css` |

`main` / `module` / `types` も同じファイルを指す。`files: ["dist"]` のため配布物は `dist/` のみ。`peerDependencies` は `react ^19.0.0` / `react-dom ^19.0.0`。ランタイムの `dependencies` はない。

## 2. エクスポート一覧(`src/index.ts`)

### 値(28 個)

| 区分 | エクスポート |
|---|---|
| テーマ | `ThemeProvider`、`useTheme` |
| アイコン | `Icon` |
| 基本入力 | `Button`、`FormField`、`TextInput`、`Textarea`、`Select`、`Checkbox`、`Switch`、`RadioGroup`、`Radio` |
| 静的表示 | `Avatar`、`getInitials`、`Badge`、`Card` |
| フィードバック | `Modal`、`ModalStackProvider`、`ToastProvider`、`useToast`、`Alert`、`Tooltip` |
| ナビゲーション・レイアウト | `Tabs`、`Dropdown`、`AppShell`、`useAppShell` |
| テーブル | `Table`、`DefaultCellEditor` |

### 型(50 個)

| 区分 | エクスポート |
|---|---|
| テーマ | `ThemeContextValue`、`ThemeProviderProps`、`ThemeState`、`ThemeMode`、`ThemeBrand`、`ThemeFontFamily`、`ThemeFontSize` |
| アイコン | `IconProps`、`IconName` |
| 基本入力 | `ButtonProps`、`FormFieldProps`、`TextInputProps`、`TextareaProps`、`SelectProps`、`SelectOption`、`CheckboxProps`、`SwitchProps`、`RadioGroupProps`、`RadioGroupOption`、`RadioProps` |
| 静的表示 | `AvatarProps`、`BadgeProps`、`CardProps` |
| フィードバック | `ModalProps`、`ToastContextValue`、`ToastItem`、`ToastVariant`、`ShowToastOptions`、`AlertProps`、`AlertVariant`、`AlertAction`、`TooltipProps`、`TooltipPlacement` |
| ナビゲーション・レイアウト | `TabsProps`、`TabItem`、`DropdownProps`、`MenuItem`、`AppShellProps`、`AppShellNavItem`、`AppShellUser`、`SidebarNavItem`、`SidebarNavSection`、`SidebarLabels`、`TopbarLabels` |
| テーブル | `TableProps`、`TableColumn`、`TableLabels`、`SortState`、`SortDirection`、`CellEditComponentProps` |

`index.ts` は副作用として `./theme/tokens.css` と `./theme/semantic.css` を import する(ビルドで各コンポーネント CSS とともに `dist/index.css` に集約される)。

## 3. コンポーネント・フック・関数の詳細

### 3.1 テーマ

#### `ThemeProvider`(`ThemeProviderProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `children` | `ReactNode` | 必須 | 配下のツリー |

動作: 4 軸の状態を持ち、初期値は軸ごとに「localStorage の有効な値 → (theme 軸のみ)`prefers-color-scheme` → 既定値」。変更は localStorage に保存し、`<html>` の `data-theme`(`light` のときは属性を外す)/ `data-brand` / `data-font-family` / `data-font-size` に反映する。他タブの `storage` イベントを取り込む(書き戻さない)。

#### `useTheme(): ThemeContextValue`

| フィールド | 型 | 意味 |
|---|---|---|
| `theme` | `ThemeMode` | 現在のライト/ダーク |
| `brand` | `ThemeBrand` | 現在のブランド色 |
| `fontFamily` | `ThemeFontFamily` | 現在のフォント |
| `fontSize` | `ThemeFontSize` | 現在の文字サイズ |
| `setTheme` | `(value: ThemeMode) => void` | 変更して保存 |
| `setBrand` | `(value: ThemeBrand) => void` | 変更して保存 |
| `setFontFamily` | `(value: ThemeFontFamily) => void` | 変更して保存 |
| `setFontSize` | `(value: ThemeFontSize) => void` | 変更して保存 |

Provider 外では既定値(`theme: 'light'`、`brand: 'blue'`、`fontFamily: 'sans'`、`fontSize: 'md'`)と no-op の setter を返し、開発時に警告する。

#### テーマの型

| 型 | 定義 |
|---|---|
| `ThemeMode` | `'light' \| 'dark'` |
| `ThemeBrand` | `'blue' \| 'green' \| 'purple' \| 'orange'` |
| `ThemeFontFamily` | `'sans' \| 'serif'` |
| `ThemeFontSize` | `'sm' \| 'md' \| 'lg'` |
| `ThemeState` | `{ theme: ThemeMode; brand: ThemeBrand; fontFamily: ThemeFontFamily; fontSize: ThemeFontSize }` |
| `ThemeContextValue` | `ThemeState` + 4 つの setter(上表) |
| `ThemeProviderProps` | `{ children: ReactNode }` |

### 3.2 `Icon`(`IconProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `name` | `IconName` | 必須 | 同梱アイコンの名前(§5) |
| `size` | `number` | `20` | 幅・高さ(px) |
| `label` | `string` | — | 指定時は `role="img"` + `aria-label` の意味のある画像。未指定時は `aria-hidden` の装飾 |
| `className` | `string` | — | `mycui-icon` に追加 |
| `style` | `CSSProperties` | — | SVG のインラインスタイル |

未知の名前は何も描画せず(`null`)、開発時に警告する。ref は受け取らない。

### 3.3 基本入力

#### `Button`(`ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>`、forwardRef → `HTMLButtonElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'danger' \| 'ghost'` | `'primary'` | 見た目の種類 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 大きさ |
| `loading` | `boolean` | `false` | スピナーを表示し、クリックを無視する。`disabled` にはせず `aria-disabled` / `aria-busy` を付けてフォーカスを保つ |
| その他 | `<button>` の HTML 属性 | `type="button"` | `disabled`・`onClick`・`className` 等。残りは `<button>` にそのまま渡る |

#### `FormField`(`FormFieldProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `label` | `string` | 必須 | ラベル文言(`<label htmlFor>` で子の入力と紐付く) |
| `error` | `string` | — | エラー文言。あるとエラー状態(`role="alert"`、子に `aria-invalid`) |
| `helperText` | `string` | — | 補助テキスト(エラーがないときだけ表示) |
| `required` | `boolean` | — | 必須マーク `*` を表示(見た目のみ、検証はしない) |
| `children` | `ReactNode` | 必須 | 入力コンポーネント 1 つ |
| `className` | `string` | — | `mycui-form-field` に追加 |
| `style` | `CSSProperties` | — | ルート要素のスタイル |

子の TextInput / Textarea / Select / Checkbox / Switch / RadioGroup は Context(`useFieldProps`)で `id`・`aria-describedby`・`aria-invalid` を受け取る。

#### `TextInput`(`TextInputProps extends Omit<InputHTMLAttributes, 'value' | 'defaultValue' | 'onChange'>`、forwardRef → `HTMLInputElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `value` | `string` | — | 指定すると controlled |
| `defaultValue` | `string` | `''` | uncontrolled の初期値 |
| `onChange` | `(value: string) => void` | — | 文字列で通知(イベントではない) |
| その他 | `<input>` の HTML 属性 | `type="text"` | `placeholder`・`type`・`disabled`・`className` 等。残りは `<input>` に渡る |

#### `Textarea`(`TextareaProps extends Omit<TextareaHTMLAttributes, 'value' | 'defaultValue' | 'onChange'>`、forwardRef → `HTMLTextAreaElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `value` | `string` | — | 指定すると controlled |
| `defaultValue` | `string` | `''` | uncontrolled の初期値 |
| `onChange` | `(value: string) => void` | — | 文字列で通知 |
| `rows` | `number` | `3` | 行数(縦方向にリサイズ可) |
| その他 | `<textarea>` の HTML 属性 | — | 残りは `<textarea>` に渡る |

#### `Select`(`SelectProps extends Omit<SelectHTMLAttributes, 'value' | 'defaultValue' | 'onChange'>`、forwardRef → `HTMLSelectElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `options` | `SelectOption[]` | 必須 | 選択肢 |
| `value` | `string` | — | 指定すると controlled |
| `defaultValue` | `string` | `''` | uncontrolled の初期値 |
| `onChange` | `(value: string) => void` | — | 選んだ値で通知 |
| その他 | `<select>` の HTML 属性 | — | 残りは `<select>` に渡る。ネイティブ `<select>` の上に chevron-down アイコンを重ねる |

`SelectOption` = `{ label: string; value: string }`。

#### `Checkbox`(`CheckboxProps extends Omit<InputHTMLAttributes, 'type' | 'checked' | 'defaultChecked' | 'onChange'>`、forwardRef → `HTMLInputElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `checked` | `boolean` | — | 指定すると controlled |
| `defaultChecked` | `boolean` | `false` | uncontrolled の初期値 |
| `onChange` | `(checked: boolean) => void` | — | 真偽値で通知 |
| `label` | `string` | — | 横に並べる簡易ラベル(FormField を使わないとき) |
| その他 | `<input type="checkbox">` の HTML 属性 | — | `disabled`・`aria-label` 等。`className` は `<input>` に付く |

チェック時は check アイコン(14px)を重ねる。

#### `Switch`(`SwitchProps extends Omit<InputHTMLAttributes, 'type' | 'role' | 'checked' | 'defaultChecked' | 'onChange'>`、forwardRef → `HTMLInputElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `checked` | `boolean` | — | 指定すると controlled |
| `defaultChecked` | `boolean` | `false` | uncontrolled の初期値 |
| `onChange` | `(checked: boolean) => void` | — | 真偽値で通知 |
| `label` | `string` | — | 簡易ラベル |
| その他 | `<input>` の HTML 属性 | — | `className` はトラック(`mycui-switch-track`)の span に付く。`<input type="checkbox" role="switch" aria-checked>` |

#### `RadioGroup`(`RadioGroupProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `name` | `string` | 必須 | ラジオの `name`(ネイティブの矢印キー移動に使う) |
| `options` | `RadioGroupOption[]` | 必須 | 選択肢 |
| `value` | `string` | — | 指定すると controlled |
| `defaultValue` | `string` | `''` | uncontrolled の初期値 |
| `onChange` | `(value: string) => void` | — | 選んだ値で通知 |
| `disabled` | `boolean` | — | 全選択肢を無効化 |
| `className` | `string` | — | ルート要素に追加 |
| `style` | `CSSProperties` | — | ルート要素のスタイル |
| `legend` | `ReactNode` | — | 指定時は `<fieldset>` + `<legend>` で描画。未指定時は `role="radiogroup"` の `<div>`(FormField 内での利用向け) |

`RadioGroupOption` = `{ label: ReactNode; value: string; lang?: string }`(`lang` はその選択肢のラベルの BCP 47 言語タグ)。ref は受け取らない。

#### `Radio`(`RadioProps extends Omit<InputHTMLAttributes, 'type' | 'onChange'>`、forwardRef → `HTMLInputElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `label` | `ReactNode` | 必須 | ラベル |
| `lang` | `string` | — | ラベルの言語タグ |
| `onChange` | `(checked: boolean) => void` | — | 真偽値で通知 |
| その他 | `<input type="radio">` の HTML 属性 | — | `name`・`value`・`checked`・`disabled` 等。`className` は円の span(`mycui-radio-circle`)に付く |

RadioGroup の内部部品で、FormField 内で単体ラジオを使う稀な場合のために公開。

### 3.4 静的表示

#### `Avatar`(`AvatarProps`、forwardRef → `HTMLDivElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `name` | `string` | 必須 | 人名。イニシャルと画像の `alt` の元 |
| `src` | `string` | — | 画像 URL。未指定または読み込み失敗時はイニシャル表示(`role="img"` + `aria-label`) |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 大きさ |
| `className` | `string` | — | 追加クラス |
| `style` | `CSSProperties` | — | スタイル |

#### `getInitials(name: string): string`

空白区切りの先頭 2 語の頭文字を大文字にして連結する(例 `'山田 太郎'` → `'山太'`)。

#### `Badge`(`BadgeProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'danger' \| 'success'` | `'primary'` | 色 |
| `count` | `number` | — | 件数。`maxCount` を超えると `` `${maxCount}+` `` |
| `maxCount` | `number` | `99` | 件数の上限 |
| `children` | `ReactNode` | — | `count` がないときの内容(短い文字ラベル等)。内容が空ならドット表示(`mycui-badge-empty`) |
| `className` | `string` | — | 追加クラス |
| `style` | `CSSProperties` | — | スタイル |

ref は受け取らない。

#### `Card`(`CardProps = HTMLAttributes<HTMLDivElement>`、forwardRef → `HTMLDivElement`)

固有の prop はない。`<div class="mycui-card">` に `className`・`style`・`children` 等の HTML 属性をすべて渡す。

### 3.5 フィードバック

#### `Modal`(`ModalProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `open` | `boolean` | 必須 | 表示するか(false なら何も描画しない) |
| `onClose` | `() => void` | 必須 | 閉じる要求(閉じるボタン・Escape・背景クリック) |
| `title` | `string` | 必須 | 見出し(`aria-labelledby`) |
| `children` | `ReactNode` | 必須 | 本文(`aria-describedby`) |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 幅 |
| `initialFocusRef` | `RefObject<HTMLElement \| null>` | — | 開いたときにフォーカスする要素。未指定なら最初のフォーカス可能要素 |
| `finalFocusRef` | `RefObject<HTMLElement \| null>` | — | 閉じた後にフォーカスする要素。開く前の要素より優先(Dropdown の項目から開く場合など) |
| `closeLabel` | `string` | `'閉じる'` | 閉じるボタンのアクセシブルネーム |
| `closeOnBackdropClick` | `boolean` | `true` | 背景クリックで閉じるか |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | 破壊的・取り消せない操作の確認には `'alertdialog'` |

`document.body` へポータル描画、最前面の Modal だけがフォーカスを閉じ込め、Escape を受ける。`className` / `style` / ref は受け取らない。

#### `ModalStackProvider`

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `children` | `ReactNode` | 必須 | 配下のツリー |

開いている Modal を積み、最前面以外の `body` 直下の要素に `inert` を付け、閉じた後のフォーカス復元を行う。省略時は各 Modal を常に最前面とみなし(`inert` の調整なし)、警告は出さない。props の型は export されていない。

#### `ToastProvider`

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `children` | `ReactNode` | 必須 | 配下のツリー |

トーストのキューを持ち、`document.body` に `role="status"` / `aria-live="polite"` のコンテナをポータル描画する。新しいものが先頭。ホバー中は自動消去のタイマーを止める。閉じるボタンはない。props の型は export されていない。

#### `useToast(): ToastContextValue`

| フィールド | 型 | 意味 |
|---|---|---|
| `show` | `(options: ShowToastOptions) => string` | 表示して id を返す |
| `dismiss` | `(id: string) => void` | 指定 id を消す |

Provider 外では `show` が開発時警告を出して `''` を返し、`dismiss` は何もしない。

| 型 | 定義 |
|---|---|
| `ShowToastOptions` | `{ message: string; variant?: ToastVariant(既定 'info'); duration?: number(ミリ秒、既定 4000) }` |
| `ToastVariant` | `'info' \| 'success' \| 'warning' \| 'danger'`(同名のアイコンを表示) |
| `ToastItem` | `{ id: string; message: string; variant: ToastVariant; duration: number }`(内部のキュー要素。公開 API から返されることはない) |
| `ToastContextValue` | `{ show; dismiss }`(上表) |

#### `Alert`(`AlertProps`、forwardRef → `HTMLDivElement`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `variant` | `AlertVariant` | 必須 | `'info' \| 'success' \| 'warning' \| 'danger'`。同名のアイコンを表示。`danger` / `warning` は `role="alert"`、それ以外は `role="status"` |
| `title` | `string` | — | 太字のタイトル |
| `children` | `ReactNode` | 必須 | 本文 |
| `onDismiss` | `() => void` | — | 指定時のみ閉じるボタンを表示 |
| `action` | `AlertAction` | — | 本文下のアクションボタン |
| `className` | `string` | — | 追加クラス |
| `style` | `CSSProperties` | — | スタイル |
| `dismissLabel` | `string` | `'閉じる'` | 閉じるボタンのアクセシブルネーム |

`AlertAction` = `{ label: string; onClick: () => void }`。自動では消えない(Toast との違い)。

#### `Tooltip`(`TooltipProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `content` | `ReactNode` | 必須 | ツールチップの内容(`role="tooltip"`) |
| `children` | `ReactElement` | 必須 | トリガーとなる単一要素。`cloneElement` で ref・`onMouseEnter` / `onMouseLeave` / `onFocus` / `onBlur` / `onKeyDown`・`aria-describedby` を付ける(子の同名ハンドラは上書きされる) |
| `placement` | `TooltipPlacement` | `'top'` | `'top' \| 'bottom' \| 'left' \| 'right'`。はみ出す場合は反対側へ 1 回フリップし、画面内へ詰める |

ホバー/フォーカスから 300ms 後に表示、Escape・離脱で非表示。`document.body` へポータル描画。`className` / `style` は受け取らない。

### 3.6 ナビゲーション・レイアウト

#### `Tabs`(`TabsProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `items` | `TabItem[]` | 必須 | タブ(`{ label: string; content: ReactNode }`) |
| `activeIndex` | `number` | — | 指定すると controlled |
| `defaultActiveIndex` | `number` | `0` | uncontrolled の初期値 |
| `onChange` | `(index: number) => void` | — | 選択の通知 |
| `aria-label` | `string` | — | タブリストのアクセシブルネーム |

左右矢印・Home・End で移動と同時に選択(自動アクティブ化)、roving tabindex。`className` / `style` は受け取らない。

#### `Dropdown`(`DropdownProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `trigger` | `ReactElement` | 必須 | トリガーとなる単一要素。`cloneElement` で ref・`onClick`・`aria-haspopup` / `aria-expanded` を付ける(子の `onClick` は上書きされる) |
| `items` | `MenuItem[]` | 必須 | メニュー項目 |
| `placement` | `'bottom-start' \| 'bottom-end'` | `'bottom-start'` | 開く位置。はみ出す場合は上へフリップし、画面内へ詰める |
| `menuClassName` | `string` | — | メニュー要素(`mycui-dropdown-menu`)に追加するクラス(既定の `max-width` 等の上書き用) |
| `menuStyle` | `CSSProperties` | — | メニュー要素のインラインスタイル(計算した位置の後に適用) |

`MenuItem`:

| フィールド | 型 | 既定 | 意味 |
|---|---|---|---|
| `label` | `string` | 必須 | 項目名(React の key にも使う) |
| `href` | `string` | — | 指定時は `<a href>` で描画(実ナビゲーション)。`onClick` 内で `preventDefault()` するとルーターで処理できる |
| `onClick` | `(event: MouseEvent \| KeyboardEvent) => void` | — | 選択時の処理。実行後メニューを閉じトリガーへフォーカスを戻す |
| `disabled` | `boolean` | — | 選択できないが、矢印キーの移動対象には残る(`aria-disabled`) |
| `description` | `string` | — | 項目の下に表示する説明文(`aria-describedby` で紐付け) |

キーボード: 下・上矢印、Home、End、Escape(閉じてトリガーへ戻る)。外側クリックで閉じる。

#### `AppShell`(`AppShellProps`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `navItems` | `AppShellNavItem[]` | — | 平らなメニュー(従来の形)。`navSections` があると無視 |
| `navSections` | `SidebarNavSection[]` | — | 見出し付きの N 階層メニュー。`navItems` より優先 |
| `navExpandedIds` | `Set<string>` | — | 展開しているまとまりの id(controlled、`navSections` のみ)。省略時は内部管理 |
| `onNavExpandedChange` | `(ids: Set<string>) => void` | — | 展開状態の通知 |
| `navLabels` | `Partial<SidebarLabels>` | — | Sidebar の文言の上書き(§4) |
| `user` | `AppShellUser` | — | Topbar 右端の利用者(Avatar 表示) |
| `userMenuItems` | `MenuItem[]` | — | Avatar を押したときのメニュー。空または省略時は表示だけの Avatar |
| `logo` | `ReactNode` | — | Topbar 左端(折り畳みボタンの左)。未指定なら何も描画しない |
| `topbarStart` | `ReactNode` | — | Topbar 左寄せ(折り畳みボタンの右) |
| `topbarEnd` | `ReactNode` | — | Topbar 右寄せ(ユーザーメニューの手前) |
| `topbarLabels` | `Partial<TopbarLabels>` | — | Topbar の文言の上書き(§4) |
| `children` | `ReactNode` | 必須 | コンテンツ領域(`<main>`) |

Sidebar の折り畳み状態は localStorage `design-system-appshell-collapsed`(`'true'` / `'false'`)に保存。Sidebar / Topbar 単体は公開しない。パンくず・通知アイコンは持たない。`className` / `style` は受け取らない。

| 型 | フィールド |
|---|---|
| `AppShellNavItem` | `label: string`(必須)、`icon?: IconName`、`href: string`(必須)、`onClick?: (event: MouseEvent) => void`(SPA ルーター連携。`preventDefault()` で遷移を引き取る) |
| `SidebarNavSection` | `id: string`(必須)、`heading?: string`(省略時は見出しなし)、`items: SidebarNavItem[]`(必須。空のセクションは描画しない) |
| `SidebarNavItem` | `id: string`(必須。展開状態と key に使う)、`label: string`(必須)、`icon?: IconName`、`href?: string`(省略時は押せない文字で、開閉ボタンだけ操作できる)、`onClick?: (event: MouseEvent) => void`、`current?: boolean`(現在のページ。`aria-current="page"` と色以外の印)、`children?: SidebarNavItem[]`(深さの上限なし) |
| `AppShellUser` | `name: string`(必須)、`avatarSrc?: string` |
| `SidebarLabels` / `TopbarLabels` | §4 を参照 |

畳んだ状態では第 1 階層のアイコンだけを表示し、子を持つ項目を押すとサイドバーが開いてそのまとまりが展開される。子孫に `current` がある第 1 階層の項目には `contains-current` の印が付き、アクセシブルネームに `containsCurrent(label)` が使われる。

#### `useAppShell()`

戻り値 `{ collapsed: boolean; toggleCollapsed: () => void; setCollapsed: (value: boolean) => void }`。AppShell の外では `collapsed: false` と何もしない関数を返す(警告なし)。戻り値の型 `AppShellContextValue` は export されていない。

### 3.7 テーブル

#### `Table<T>`(`TableProps<T>`)

| prop | 型 | 既定 | 意味 |
|---|---|---|---|
| `columns` | `TableColumn<T>[]` | 必須 | 列定義 |
| `data` | `T[]` | 必須 | **現在ページの行だけ** |
| `totalCount` | `number` | 必須 | 全件数(ページ数と状態表示に使う) |
| `getRowId` | `(row: T) => string` | 必須 | 行 id |
| `page` | `number` | 必須 | 現在ページ(1 始まり) |
| `pageSize` | `number` | 必須 | 1 ページの件数 |
| `onPageChange` | `(page: number) => void` | 必須 | 前へ/次へで呼ばれる |
| `sortState` | `SortState \| null` | `null` | 現在の並べ替え |
| `onSortChange` | `(state: SortState \| null) => void` | — | 並べ替えの通知(なし → 昇順 → 降順 → なし)。並べ替え自体は呼び出し側 |
| `selectedRowIds` | `Set<string>` | — | 選択中の行 id。`onSelectionChange` とそろうと先頭にチェック列が出る |
| `onSelectionChange` | `(ids: Set<string>) => void` | — | 選択の通知(全選択は現在ページの行のみが対象) |
| `onCellEdit` | `(rowId: string, columnKey: string, value: unknown) => void` | — | セル編集の確定 |
| `aria-label` | `string` | — | 表のアクセシブルネーム |
| `labels` | `Partial<TableLabels>` | — | 文言の上書き(§4) |
| `renderDetail` | `(row: T) => ReactNode` | — | 行の下に出す詳細。`expandedRowIds` と `onExpandedChange` がそろうと開閉列が出る |
| `expandedRowIds` | `Set<string>` | — | 展開中の行 id |
| `onExpandedChange` | `(ids: Set<string>) => void` | — | 展開の通知 |

列幅はヘッダ右端のハンドルをドラッグして変えられる(最小 60px、内部 state)。`className` / `style` は受け取らない。

`TableColumn<T>`:

| フィールド | 型 | 既定 | 意味 |
|---|---|---|---|
| `key` | `string` | 必須 | 列キー(既定では `row[key]` を表示) |
| `header` | `string` | 必須 | 見出し |
| `sortable` | `boolean` | — | 見出しを並べ替えボタンにする(`aria-sort`) |
| `width` | `number` | — | 初期幅(px) |
| `render` | `(row: T) => ReactNode` | — | セルの描画 |
| `editable` | `boolean` | — | セルのクリックでその場編集 |
| `editComponent` | `ComponentType<CellEditComponentProps<unknown>>` | `DefaultCellEditor` | 編集 UI |
| `getValue` | `(row: T) => unknown` | `row[key]` | 編集対象の値の取り出し |

| 型 | 定義 |
|---|---|
| `SortDirection` | `'asc' \| 'desc' \| null` |
| `SortState` | `{ key: string; direction: SortDirection }` |
| `CellEditComponentProps<V>` | `{ value: V; onCommit: (value: V) => void; onCancel: () => void }` |

#### `DefaultCellEditor`(`CellEditComponentProps<unknown>`)

文字列用の既定エディタ(TextInput、自動フォーカス)。Enter と blur で `onCommit(文字列)`、Escape で `onCancel()`。IME 変換確定の Enter は無視する。カスタム `editComponent` が blur で確定しない場合、別セルへ移ると未確定の値は失われる(既知の簡略化)。

## 4. 文言差し替え prop と既定値(全件)

| コンポーネント | prop | キー | 型 | 既定値 |
|---|---|---|---|---|
| Table | `labels` | `previousPage` | `string` | `前へ` |
| | | `nextPage` | `string` | `次へ` |
| | | `selectAllRows` | `string` | `全ての行を選択` |
| | | `selectRow` | `string` | `この行を選択` |
| | | `emptyStatus` | `string` | `0件`(`totalCount === 0` のとき) |
| | | `pageStatus` | `(page, totalPages, totalCount) => string` | `` `${page} / ${totalPages}ページ(全${totalCount}件)` `` |
| | | `toggleRowDetail` | `string` | `詳細`(開閉ボタンと開閉列見出しの読み上げ) |
| AppShell(Sidebar) | `navLabels` | `navigationLabel` | `string` | `メインナビゲーション` |
| | | `expandGroup` | `(label) => string` | `` `${label}を開く` `` |
| | | `collapseGroup` | `(label) => string` | `` `${label}を閉じる` `` |
| | | `containsCurrent` | `(label) => string` | `` `${label}(現在のページを含む)` `` |
| AppShell(Topbar) | `topbarLabels` | `expandSidebar` | `string` | `サイドバーを開く` |
| | | `collapseSidebar` | `string` | `サイドバーを折り畳む` |
| | | `userMenu` | `(name) => string` | `` `${name}のメニュー` `` |
| Modal | `closeLabel` | — | `string` | `閉じる` |
| Alert | `dismissLabel` | — | `string` | `閉じる` |

`labels` / `navLabels` / `topbarLabels` は `Partial` で、指定しなかったキーは既定値のまま。ほかにハードコードされた利用者向け文言はない(Icon の `label`、Tabs・Table の `aria-label` は利用側が渡す)。

## 5. Icon 名の一覧(`IconName`、24 種)

`components/Icon/registry.ts` の登録順:

`menu`、`chevron-down`、`chevron-up`、`close`、`check`、`bell`、`user`、`search`、`edit`、`trash`、`download`、`settings`、`home`、`list`、`info`、`success`、`warning`、`danger`、`mail`、`users`、`shield`、`table`、`view`、`folder`

ライブラリ内部での使用: `chevron-down` / `chevron-up`(Select・Table・Sidebar)、`close`(Modal・Alert)、`check`(Checkbox)、`info` / `success` / `warning` / `danger`(Toast・Alert)、`menu`(Topbar)。

## 6. CSS API

- **読み込み**: 利用側は `import 'make-you-chic-ui/style.css'` を 1 回行う。
- **テーマ属性**(`<html>` に `ThemeProvider` が設定): `data-theme="dark"`(light は属性なし)、`data-brand="blue|green|purple|orange"`、`data-font-family="sans|serif"`、`data-font-size="sm|md|lg"`。
- **プリミティブトークン**(`tokens.css`): 色 `--gray-{50,100,300,500,700,750,800,900,950}`、`--red-{400,500,600}`、`--green-{500,600}`、`--blue-{400,500,600,700}`、`--green-brand-*`・`--purple-*`・`--orange-*`(各 400〜700)、余白 `--space-{1,2,3,4,6}`(4 / 8 / 12 / 16 / 24px)、角丸 `--radius-{sm,md,lg}`(4 / 6 / 10px)、`--font-family-sans-raw` / `--font-family-serif-raw`、`--font-size-{sm,md,lg,xl}-base`、`--font-weight-{medium,semibold}`。コンポーネント CSS からの色プリミティブの直接参照は stylelint で禁止。
- **セマンティックトークン**(`semantic.css`、利用側のカスタマイズ対象): `--brand-{400..700}`、`--color-primary`・`-hover`・`-active`・`-subtle`・`-text`・`-hover-text`・`-emphasis-text`・`-subtle-text`、`--color-danger`・`-hover`・`-subtle`・`-subtle-text`・`-text`、`--color-success`・`-text`、`--color-warning`・`--color-warning-subtle-bg`・`-subtle-text`、`--color-text`・`-muted`、`--color-border`、`--color-surface`・`-disabled`・`-hover`、`--color-input-bg`、`--color-bg`、`--color-sidebar-bg`・`-text`・`-text-muted`・`-active-bg`・`-active-border`、`--color-overlay`、`--color-tooltip-bg`・`-text`、`--focus-ring`、`--font-family-active`、`--font-scale`、`--font-size-{sm,md,lg,xl}`、`--sidebar-width`・`-collapsed`、`--topbar-height`。`color-mix(in srgb, …)` を使う(NFR5)。
- **クラス**: すべて `mycui-` 接頭辞(例 `mycui-button variant-primary size-md`)。内部構造に依存した上書きは docs で推奨していない(Dropdown は `menuClassName` / `menuStyle` を用意)。

## 7. localStorage キー

| キー | 値 | 所有 |
|---|---|---|
| `design-system-theme` | `light` / `dark` | ThemeProvider |
| `design-system-brand` | `blue` / `green` / `purple` / `orange` | ThemeProvider |
| `design-system-font-family` | `sans` / `serif` | ThemeProvider |
| `design-system-font-size` | `sm` / `md` / `lg` | ThemeProvider |
| `design-system-appshell-collapsed` | `true` / `false` | AppShell |

アクセス失敗(プライベートブラウズ等)は握りつぶし、既定値で動く。

## 8. 非公開(内部)API

ルートバレルから export されないもの: `utils/*`(`useControllableState`・`useFocusTrap`・`getFocusableElements`・`computeFloatingPosition`)、`theme/storage.ts`・`validation.ts`・`contrast.ts`、`ThemeContext`、`Table/tableLogic.ts`(`nextSortState`・`computeTotalPages`・`toggleRowSelection`・`toggleAllSelection`。`Table/index.ts` からは export されている)、`FormFieldContext` / `useFieldProps`、`useModalStack` / `MODAL_BASE_Z_INDEX`、`ToastContext`、`AppShellContext` / `AppShellContextValue` / `APPSHELL_COLLAPSED_STORAGE_KEY`、`Sidebar` / `Topbar` とその props 型、`iconRegistry`。

## 9. sample-app 内部の画面パターン API(配布対象外)

`ListView({ onViewUser? })`、`DetailView({ user, onDelete })`、`EditUserModal({ mode, user?, open, onClose, onSave })`、`DeleteConfirmModal({ variant: 'simple' | 'typed-confirmation', targetName?, message, open, onClose, onConfirm })`(内部の Modal は `role` 既定の `dialog`)。ルート定義は `/login`、`/`(→ `/catalog`)、`/catalog`、`/users`、`/users/:id`、`/theme`(`packages/sample-app/src/App.tsx`。`/login` 以外は AppShell レイアウトで、Sidebar は平らな `navItems` 3 項目)。
