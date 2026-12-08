# API ドキュメント — make-you-chic-ui

本システムに HTTP / GraphQL / gRPC 等のネットワーク API は存在しない。公開 API は (1) npm パッケージの JavaScript/TypeScript エクスポート、(2) CSS(スタイルシート、CSS カスタムプロパティ、`data-*` 属性)の 2 種類である。依存ライブラリ最新化(deps-update)の前後で公開 export に差分はない(`git diff d112795 -- packages/make-you-chic-ui/src/index.ts` が空。`construction/build-and-test/test-results.md` の NFR5)。

## 1. パッケージエントリポイント

`packages/make-you-chic-ui/package.json` の `exports`:

| サブパス | 条件 | 実体 |
|---|---|---|
| `make-you-chic-ui` | `types` | `./dist/index.d.ts` |
| | `import` | `./dist/index.js`(ESM) |
| | `require` | `./dist/index.cjs`(CJS) |
| `make-you-chic-ui/style.css` | — | `./dist/index.css` |

`main` / `module` / `types` も同じファイルを指す。`files: ["dist"]` のため配布物は `dist/` のみ。peerDependencies は `react ^19.0.0` / `react-dom ^19.0.0`。

## 2. JS/TS エクスポート(`src/index.ts`)

値エクスポートは 28 個。各コンポーネントの props の要点は以下(詳細はソースの `*Props` を参照)。

### テーマ

| エクスポート | 種別 | 要点 |
|---|---|---|
| `ThemeProvider` | コンポーネント | `children` のみ。4 軸の状態管理・localStorage 永続化(キー `design-system-theme` / `-brand` / `-font-family` / `-font-size`)・`<html>` 属性反映・タブ間同期 |
| `useTheme()` | フック | `ThemeContextValue` = `ThemeState` + `setTheme` / `setBrand` / `setFontFamily` / `setFontSize`。Provider 外では既定値と no-op |
| 型 | — | `ThemeContextValue`、`ThemeProviderProps`、`ThemeState`、`ThemeMode`(`light`/`dark`)、`ThemeBrand`(`blue`/`green`/`purple`/`orange`)、`ThemeFontFamily`(`sans`/`serif`)、`ThemeFontSize`(`sm`/`md`/`lg`) |

### コンポーネント

| エクスポート | 主な props | 関連型 |
|---|---|---|
| `Icon` | `name: IconName`、`size?`、`label?`(指定時は意味のある画像、未指定時は装飾) | `IconProps`、`IconName`(24 種: menu, chevron-down, chevron-up, close, check, bell, user, search, edit, trash, download, settings, home, list, info, success, warning, danger, mail, users, shield, table, view, folder) |
| `Button` | `variant?: primary/secondary/danger/ghost`、`size?: sm/md/lg`、`loading?` + button 属性。forwardRef | `ButtonProps` |
| `FormField` | `label`、`error?`、`helperText?`、`required?`、`children` | `FormFieldProps` |
| `TextInput` / `Textarea` | `value?` / `defaultValue?` / `onChange?(value: string)`(Textarea は `rows?`)。forwardRef | `TextInputProps`、`TextareaProps` |
| `Select` | `options: SelectOption[]`、`value?` / `defaultValue?` / `onChange?(value)` | `SelectProps`、`SelectOption` |
| `Checkbox` / `Switch` | `checked?` / `defaultChecked?` / `onChange?(checked: boolean)`、`label?` | `CheckboxProps`、`SwitchProps` |
| `RadioGroup` / `Radio` | `name`、`options`、`value?` / `defaultValue?` / `onChange?`、`legend?`、`disabled?` | `RadioGroupProps`、`RadioGroupOption`、`RadioProps` |
| `Avatar` / `getInitials(name)` | `name`、`src?`、`size?: sm/md/lg` | `AvatarProps` |
| `Badge` | `variant?: primary/secondary/danger/success`、`count?`、`maxCount?`(既定 99、超過は `99+`) | `BadgeProps` |
| `Card` | div の HTML 属性一式。forwardRef | `CardProps` |
| `Modal` / `ModalStackProvider` | `open`、`onClose`、`title`、`size?: sm/md/lg`、`initialFocusRef?`、`finalFocusRef?`、`closeLabel?`(既定 `閉じる`)、`closeOnBackdropClick?`、`role?: dialog/alertdialog` | `ModalProps` |
| `ToastProvider` / `useToast()` | `show({ message, variant?='info', duration?=4000 }) => id`、`dismiss(id)` | `ToastContextValue`、`ToastItem`、`ToastVariant`、`ShowToastOptions` |
| `Alert` | `variant`、`title?`、`onDismiss?`、`action?: { label, onClick }`、`dismissLabel?` | `AlertProps`、`AlertVariant`、`AlertAction` |
| `Tooltip` | `content`、`children: ReactElement`(単一要素)、`placement?: top/bottom/left/right`(既定 top) | `TooltipProps`、`TooltipPlacement` |
| `Tabs` | `items: TabItem[]`、`activeIndex?` / `defaultActiveIndex?` / `onChange?` | `TabsProps`、`TabItem` |
| `Dropdown` | `trigger: ReactElement`、`items: MenuItem[]`、`placement?: bottom-start/bottom-end` | `DropdownProps`、`MenuItem` |
| `AppShell` / `useAppShell()` | `navItems?` または `navSections?`(N 階層)、`user?`、`userMenuItems?`、`logo?`、`topbarStart?` / `topbarEnd?`、`navLabels?` / `topbarLabels?`、`children`。サイドバーの折り畳み状態は localStorage キー `design-system-appshell-collapsed` | `AppShellProps`、`AppShellNavItem`、`AppShellUser`、`SidebarNavItem`、`SidebarNavSection`、`SidebarLabels`、`TopbarLabels` |
| `Table` / `DefaultCellEditor` | `columns`、`data`、`totalCount`、`getRowId`、`page` / `pageSize` / `onPageChange`(必須)、`sortState?` / `onSortChange?`、`selectedRowIds?` / `onSelectionChange?`、`onCellEdit?`、`renderDetail?` / `expandedRowIds?` / `onExpandedChange?`、`labels?` | `TableProps`、`TableColumn`、`TableLabels`、`SortState`、`SortDirection`、`CellEditComponentProps` |

### 非公開(内部)API

`utils/*`、`theme/storage.ts`・`validation.ts`・`contrast.ts`、`Table/tableLogic.ts`、`FormFieldContext` / `useFieldProps`、`useModalStack` はルートバレルから export されない内部用。

## 3. CSS API

- **読み込み**: 利用側は `import 'make-you-chic-ui/style.css'` を 1 回行う(ライブラリの `index.ts` が `tokens.css` と `semantic.css` を import し、各コンポーネントの CSS とともに `dist/index.css` に集約される)。
- **テーマ属性**(`<html>` に `ThemeProvider` が設定): `data-theme="dark"`(light は属性なし)、`data-brand`、`data-font-family`、`data-font-size`。
- **プリミティブトークン**(`tokens.css`): `--gray-*`、`--red-*`、`--green-*`、`--blue-*`、`--purple-*`、`--orange-*` 等。コンポーネント CSS からの色プリミティブの直接参照は stylelint で禁止(`.stylelintrc.json` の overrides)。
- **セマンティックトークン**(`semantic.css`、利用側のカスタマイズ対象): `--color-bg`、`--color-surface*`、`--color-text*`、`--color-border`、`--color-primary*`、`--color-danger*`、`--color-success*`、`--color-warning*`、`--color-sidebar-*`、`--color-tooltip-*`、`--color-overlay`、`--color-input-bg`、`--focus-ring`、`--font-family-active`、`--font-scale`、`--sidebar-width*`、`--topbar-height` など。`color-mix(in srgb, …)` を使う(対応ブラウザが前提)。

## 4. sample-app 内部の画面パターン API(配布対象外)

`ListView({ onViewUser? })`、`DetailView({ user, onDelete })`、`EditUserModal({ mode, user?, open, onClose, onSave })`、`DeleteConfirmModal({ variant, message, open, onClose, onConfirm, … })`。ルート定義は `/login`、`/`(→ `/catalog`)、`/catalog`、`/users`、`/users/:id`、`/theme`(`packages/sample-app/src/App.tsx`。`/login` 以外は AppShell レイアウト)。
