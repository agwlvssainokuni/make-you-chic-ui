# コード構造 — make-you-chic-ui

## リポジトリ構成

```text
./
├── package.json            ワークスペースルート(workspaces / scripts / 開発ツール devDependencies。overrides なし)
├── package-lock.json       lockfileVersion 3
├── tsconfig.base.json      共通コンパイラ設定(各パッケージが extends)
├── eslint.config.js        ESLint flat config(react-hooks のみ)
├── .oxlintrc.json          oxlint 設定
├── .prettierrc.json / .prettierignore
├── .stylelintrc.json / .stylelintignore
├── .gitignore
├── .idea/                  コミット済み IntelliJ 設定(codeStyles / prettier 連携)
├── README.md / LICENSE(Apache-2.0)
├── docs/
│   ├── requirements.md     要件(FR1〜FR9、NFR1〜NFR9)。ソースコメントの FR/NFR 番号の参照先
│   ├── integration-guide.md 組み込みガイド(手順・Provider・フォント・使い方・テーマ・カスタマイズ・制約)
│   └── skills/layout-css/SKILL.md 利用側の AI Coding Agent 向け Skill(画面レイアウト CSS の書き方)
├── html-demo/              静的 HTML/CSS/JS デモ(assets/ components/ patterns/。下記「html-demo の内容」)
└── packages/
    ├── make-you-chic-ui/   ライブラリ本体
    │   ├── package.json / tsconfig.json / vite.config.ts / vitest.config.ts / vitest.setup.ts
    │   └── src/
    │       ├── index.ts            単一バレル export(CSS 2 ファイルもここで import)
    │       ├── theme/              ThemeProvider・useTheme・storage・validation・contrast・types・tokens.css・semantic.css
    │       ├── components/<Name>/  <Name>.tsx・<Name>.css・<Name>.test.tsx・index.ts(20 ディレクトリ)
    │       ├── utils/              useControllableState・useFocusTrap・getFocusableElements・computeFloatingPosition
    │       └── types/              vitest-axe マッチャの型拡張(.d.ts、dts 出力から除外)
    └── sample-app/
        ├── package.json / tsconfig.json / vite.config.ts / vitest.config.ts / vitest.setup.ts / index.html
        └── src/
            ├── main.tsx / App.tsx
            ├── pages/              CatalogPage / LoginPage / UserListPage / UserDetailPage / ThemeSettingsPage
            └── screen-patterns/    ListView / DetailView / EditUserModal / DeleteConfirmModal / data/sampleUsers.ts
```

## ファイル分類

| 分類 | 場所 |
|---|---|
| Configuration | ルートの各設定ファイル、`packages/*/{package.json,tsconfig.json,vite.config.ts,vitest.config.ts,vitest.setup.ts}` |
| Model / 型 | `theme/types.ts`、各コンポーネントの `*Props` インターフェース、`Table/tableLogic.ts` の `SortState`、`sample-app/src/screen-patterns/data/sampleUsers.ts`(サンプルデータ) |
| Service / ロジック | `theme/validation.ts`、`theme/storage.ts`、`theme/contrast.ts`、`components/Table/tableLogic.ts`、`utils/computeFloatingPosition.ts` |
| UI コンポーネント(Controller 相当) | `components/**/*.tsx`、`sample-app/src/pages/*.tsx`、`sample-app/src/screen-patterns/**/*.tsx` |
| Utility / Hook | `utils/useControllableState.ts`、`utils/useFocusTrap.ts`、`utils/getFocusableElements.ts`、`FormField/useFieldProps.ts` |
| Context(状態共有) | `theme/ThemeProvider.tsx`、`Modal/ModalStackContext.tsx`、`Toast/ToastProvider.tsx`、`AppShell/AppShellContext.tsx`、`FormField/FormFieldContext.ts` |
| Static / Asset | `theme/tokens.css`、`theme/semantic.css`、`components/**/*.css`、`html-demo/**`(woff2 フォントと OFL ライセンス全文を含む) |
| Documentation | `README.md`、`docs/*.md`、`docs/skills/layout-css/SKILL.md` |
| Test | `**/*.test.ts(x)`(実装ファイルに隣接。件数は `code-quality-assessment.md`) |

## コードパターンと規約

- **1 コンポーネント 1 ディレクトリ**: `index.ts` が値と型を再 export し、ルートの `src/index.ts` がそれを集約する。ただし `Table/index.ts` は tableLogic の 4 関数も export しており、これはルートからは再 export されない(内部扱い)。
- **CSS**: 各 TSX が自身の `.css` を import。クラス名は `mycui-` 接頭辞、修飾は `variant-*` / `size-*` / `active` / `collapsed` / `current` 等の追加クラス。
- **Controlled / Uncontrolled 両対応**: `useControllableState`(切り替えは開発時に警告)。
- **fail-soft**: `useTheme` / `useToast` / `useModalStack` / `useAppShell` は Provider 不在時に no-op(または既定値)を返す。開発時警告(`import.meta.env?.DEV` のときのみ `console.warn`、接頭辞 `[make-you-chic-ui]`)を出すのは `useTheme`・`useToast().show`・`Icon`(未知の名前)・`useControllableState`。`useModalStack` と `useAppShell` は警告なしでフォールバックする。
- **ref 転送**: Button・TextInput・Textarea・Select・Checkbox・Switch・Radio・Avatar・Card・Alert の 10 ファイルが `forwardRef` を使用。
- **ラベルの国際化**: 既定は日本語。`labels`(Table)・`navLabels` / `topbarLabels`(AppShell)・`closeLabel`(Modal)・`dismissLabel`(Alert)で上書き(全既定値は `api-documentation.md` §4)。
- **要件 ID の参照**: JSDoc とコメントが `FR*` / `NFR*` を `docs/requirements.md` の番号で参照する。
- **ライセンスヘッダ**: ソース・設定ファイル・html-demo の先頭に Apache-2.0 ヘッダ。
- **フォーマット**: Prettier(セミコロンなし、シングルクォート、`trailingComma: all`、`printWidth: 100`、`tabWidth: 2`)。
- **パスエイリアス**: ライブラリは Vite / Vitest で `@` → `src` を設定するが、ソースでの使用はない(相対 import のみ)。sample-app は `make-you-chic-ui` → `../make-you-chic-ui/src/index.ts` を Vite・Vitest・tsconfig `paths` の 3 箇所で同じ内容に設定する。

## html-demo の内容

ビルドなしで開ける静的ページ。各ページは `assets/tokens.css`・`assets/semantic.css`・`assets/fonts.css` を読み込み、**コンポーネントの CSS は各ページの `<style>` に簡略版を手書き**している(ライブラリの `components/**/*.css` は読み込まない)。クラス名はライブラリと同じ `mycui-*` を使う。動きはページ内のバニラ JS。ページの `<title>` と index の見出しは「Web UI デザインシステム」で、`make-you-chic-ui` の名前は出てこない。

| ページ | 見せている内容 | React 版との主な差(移植の候補) |
|---|---|---|
| `index.html` | デモ一覧(基盤 2・コンポーネント 5・画面パターン 2 へのリンク) | — |
| `components/theme-demo.html` | 4 軸の切り替えボタン、サンプル文、localStorage 永続化と `storage` イベントのタブ同期(`theme/{storage,validation,ThemeProvider}` のバニラ JS 移植) | 機能面はほぼ同等 |
| `components/icon-demo.html` | 同梱アイコン一覧。SVG をインラインで 6 種(menu・chevron-down・close・check・bell・user) | 残り 18 種(chevron-up・search・edit・trash・download・settings・home・list・info・success・warning・danger・mail・users・shield・table・view・folder)がない |
| `components/basic-input-demo.html` | FormField(必須マーク付き・エラー表示付き)、TextInput、Textarea、Select、Checkbox、Switch、RadioGroup(`role="radiogroup"`、legend なし)、Button primary / secondary | Button の danger / ghost・sm / lg・loading・disabled、helperText、Select の chevron アイコン、Checkbox の独自チェック、Switch のトラック/つまみ、Radio の独自円、`legend` 付き fieldset 表示、disabled 状態がない(Checkbox / Switch / Radio はネイティブのまま) |
| `components/static-display-demo.html` | Avatar 3 サイズ(イニシャルのみ)、Badge primary(3)・danger(99+)、Card | Avatar の画像表示、Badge の secondary / success・文字ラベル(例 New)・空(ドット)表示がない |
| `components/feedback-demo.html` | Modal(開閉・Escape・背景クリック、閉じるボタンは「×」文字)、Toast(1 種類・4 秒で消える、成功色の左線固定)、Alert(バリアントなしの 1 種類、危険色)、Tooltip(上方向に CSS の hover / focus-within で表示) | Modal のサイズ sm / lg・Icon の閉じるボタン・alertdialog、Toast の 4 バリアント・アイコン・ホバーで一時停止、Alert の info / success / warning / danger・タイトル・アイコン・閉じるボタン・アクション、Tooltip の bottom / left / right と表示遅延がない |
| `components/nav-layout-demo.html` | AppShell(平らな Sidebar 2 項目、アイコンは絵文字、折り畳み切り替え)、Topbar(☰ ボタン、ユーザー名のドロップダウン: プロフィール / ログアウト)、Tabs(2 タブ、静的で切り替え不可) | Sidebar の `navSections`(見出し・N 階層・開閉ボタン)、現在地の印(`current`・`contains-current`)、SVG アイコン、`logo` / `topbarStart` / `topbarEnd`、Avatar のユーザーメニュー、Dropdown の disabled / description 項目、Tabs の切り替えがない |
| `components/table-demo.html` | 名前列の 3 段階ソート(▲▼ の文字表示)、2 件ごとのページング、名前セルのクリック編集(Enter / blur で確定、Escape で取消)。`tableLogic.ts` のバニラ JS 移植 | 行選択(全選択)、列幅のドラッグ調整、行詳細の展開、カスタム editComponent、ソートアイコン(chevron)と非アクティブ表示がない |
| `patterns/list-view.html` | 検索・役割フィルタ、新規作成ボタン(動作なし)、選択時の一括削除バー、ネイティブ checkbox の行選択、役割 Badge | ページング、行ごとの操作(詳細・編集・削除)、編集 Modal・削除確認がない |
| `patterns/detail-view.html` | Avatar・Badge(バリアントなし)のヘッダ、Tabs 3 つ(基本情報 / アクセス権限 / 危険操作)、`<dl class="description-list">`、危険操作 Card、氏名入力式の削除確認 Modal | アクセス権限が Table ではなく文字だけ、`dd` に `description-list-description` クラスがない、削除確認 Modal にタイトル行・Escape・フォーカストラップがない |

`assets/semantic.css` はライブラリの `theme/semantic.css` に比べ、`--color-primary-text`・`--color-primary-hover-text`・`--color-primary-emphasis-text`・`--color-primary-subtle-text`・`--color-success-text`・`--color-danger-text`・`--color-danger-subtle-text`・`--color-sidebar-active-bg`・`--color-sidebar-active-border`・`--color-sidebar-text-muted` の 10 トークンがない。`assets/tokens.css` のプリミティブは同じ名前がそろっている。

## 規模

`packages/*/src` 配下の TS/TSX/CSS は約 12,200 行。最大ファイルは `components/Table/Table.tsx`(495 行)、次いで `sample-app/src/pages/CatalogPage.tsx`(374 行)、`components/AppShell/Sidebar.tsx`、`components/Dropdown/Dropdown.tsx`。html-demo は 10 ページで計約 1,970 行(大半が `<style>` ブロック)。
