# コード構造 — make-you-chic-ui

## リポジトリ構成

```text
./
├── package.json            ワークスペースルート(workspaces / overrides / scripts / 開発ツール devDependencies)
├── package-lock.json       lockfileVersion 3
├── tsconfig.base.json      共通コンパイラ設定(各パッケージが extends)
├── eslint.config.js        ESLint flat config(react-hooks のみ)
├── .oxlintrc.json          oxlint 設定
├── .prettierrc.json / .prettierignore
├── .stylelintrc.json / .stylelintignore
├── .gitignore
├── .idea/                  コミット済み IntelliJ 設定(codeStyles / prettier 連携)
├── README.md / LICENSE(Apache-2.0)
├── docs/integration-guide.md
├── html-demo/              静的 HTML/CSS デモ(assets/ components/ patterns/)
├── packages/
│   ├── make-you-chic-ui/   ライブラリ本体
│   │   ├── package.json / tsconfig.json / vite.config.ts / vitest.config.ts / vitest.setup.ts
│   │   └── src/
│   │       ├── index.ts            単一バレル export(CSS 2 ファイルもここで import)
│   │       ├── theme/              ThemeProvider・useTheme・storage・validation・contrast・types・tokens.css・semantic.css
│   │       ├── components/<Name>/  <Name>.tsx・<Name>.css・<Name>.test.tsx・index.ts(20 ディレクトリ)
│   │       ├── utils/              共通フック・関数
│   │       └── types/              vitest-axe マッチャの型拡張(.d.ts、dts 出力から除外)
│   └── sample-app/
│       ├── package.json / tsconfig.json / vite.config.ts / vitest.config.ts / vitest.setup.ts / index.html
│       └── src/
│           ├── main.tsx / App.tsx
│           ├── pages/              Catalog / Login / UserList / UserDetail / ThemeSettings
│           └── screen-patterns/    ListView / DetailView / EditUserModal / DeleteConfirmModal / data/sampleUsers.ts
└── .obsolete/              旧 AI-DLC の成果物・旧 CLAUDE.md(コードではない)
```

## ファイル分類

| 分類 | 場所 |
|---|---|
| Configuration | ルートの各設定ファイル、`packages/*/{package.json,tsconfig.json,vite.config.ts,vitest.config.ts,vitest.setup.ts}` |
| Model / 型 | `theme/types.ts`、各コンポーネントの `*Props` インターフェース、`sample-app/src/screen-patterns/data/sampleUsers.ts`(サンプルデータ) |
| Service / ロジック | `theme/validation.ts`、`theme/storage.ts`、`theme/contrast.ts`、`components/Table/tableLogic.ts`、`utils/computeFloatingPosition.ts` |
| UI コンポーネント(Controller 相当) | `components/**/*.tsx`、`sample-app/src/pages/*.tsx`、`sample-app/src/screen-patterns/**/*.tsx` |
| Utility / Hook | `utils/useControllableState.ts`、`utils/useFocusTrap.ts`、`utils/getFocusableElements.ts`、`FormField/useFieldProps.ts` |
| Context(状態共有) | `theme/ThemeProvider.tsx`、`Modal/ModalStackContext.tsx`、`Toast/ToastProvider.tsx`、`AppShell/AppShellContext.tsx`、`FormField/FormFieldContext.ts` |
| Static / Asset | `theme/tokens.css`、`theme/semantic.css`、`components/**/*.css`、`html-demo/**`(woff2 フォントと OFL ライセンス全文を含む) |
| Test | `**/*.test.ts(x)`(実装ファイルに隣接) |

## コードパターンと規約

- **1 コンポーネント 1 ディレクトリ**: `index.ts` が値と型を再 export し、ルートの `src/index.ts` がそれを集約する。
- **CSS**: 各 TSX が自身の `.css` を import。クラス名は `mycui-` 接頭辞、バリアントは `variant-*` / `size-*` クラス。
- **Controlled / Uncontrolled 両対応**: `useControllableState`(controlled/uncontrolled の切替は開発時警告)。
- **fail-soft**: `useTheme` / `useToast` / `useModalStack` / `useAppShell` は Provider 不在時に no-op を返し、`import.meta.env?.DEV` のときのみ `console.warn`(接頭辞 `[make-you-chic-ui]`)。
- **ref 転送**: 入力系・表示系の多くは `forwardRef` を使用。
- **ラベルの国際化**: 既定は日本語、`labels` / `closeLabel` / `dismissLabel` 等で上書き。
- **ライセンスヘッダ**: 全ソース・設定ファイル先頭に Apache-2.0 ヘッダ。
- **フォーマット**: Prettier(セミコロンなし、シングルクォート、`trailingComma: all`、`printWidth: 100`、インデント 2)。
- **パスエイリアス**: ライブラリは Vite / Vitest で `@` → `src`(ソース中での使用は確認されず、相対 import が主)。sample-app は `make-you-chic-ui` → `../make-you-chic-ui/src/index.ts` を Vite・Vitest・tsconfig `paths` の 3 箇所で同じ内容に設定する。

## 規模

`packages/*/src` 配下の TS/TSX/CSS は約 12,100 行。最大ファイルは `components/Table/Table.tsx`(485 行)、次いで `components/AppShell/Sidebar.tsx`(282 行)、`components/Dropdown/Dropdown.tsx`(252 行)。
