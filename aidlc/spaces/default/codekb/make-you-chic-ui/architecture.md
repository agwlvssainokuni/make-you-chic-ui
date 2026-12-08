# アーキテクチャ — make-you-chic-ui

## Architecture Analysis

### System Overview

npm workspaces のモノレポで、配布対象のコンポーネントライブラリ `packages/make-you-chic-ui` と、それを利用する動作確認用 SPA `packages/sample-app` の 2 パッケージから成る。これとは別に、ビルドの仕組みを持たない静的デモ `html-demo/` がある。サーバー・バックエンド・データベースは存在せず、すべてブラウザ内で完結する。

### Architectural Style

クライアントサイドのみのコンポーネントライブラリ(モジュラーモノリス)。根拠:

- ライブラリは単一バレル `src/index.ts` から全 API を公開し、Vite library mode で ESM(`dist/index.js`)・CJS(`dist/index.cjs`)・CSS(`dist/index.css`)・型定義(`dist/index.d.ts`、vite-plugin-dts)を出力する(`packages/make-you-chic-ui/vite.config.ts`)。
- `react` / `react-dom` / `react/jsx-runtime` / `react/jsx-dev-runtime` は rollup の `external` 指定でバンドルせず、`peerDependencies` として利用側から受け取る。
- 状態共有は React Context(Theme / Toast / ModalStack / AppShell / FormField)で行い、Provider がない場合は no-op にフォールバックする(fail-soft 設計。詳細は `code-structure.md`)。
- スタイリングは Vanilla CSS(コンポーネントごとの `.css` を TSX から import)。クラス名は `mycui-` 接頭辞。

### Component Relationships

```mermaid
flowchart TD
  subgraph LIB["packages/make-you-chic-ui"]
    IDX["src/index.ts バレル"]
    THEME["theme: ThemeProvider / useTheme / storage / validation"]
    CSS["theme: tokens.css / semantic.css"]
    UTILS["utils: useControllableState / useFocusTrap / computeFloatingPosition"]
    COMP["components: 20 種"]
    IDX --> THEME
    IDX --> CSS
    IDX --> COMP
    COMP --> UTILS
    COMP --> THEME
  end
  subgraph APP["packages/sample-app"]
    MAIN["main.tsx Providers"]
    ROUTES["App.tsx react-router"]
    PAGES["pages"]
    SP["screen-patterns"]
    MAIN --> ROUTES
    ROUTES --> PAGES
    PAGES --> SP
  end
  MAIN -->|"alias: ../make-you-chic-ui/src/index.ts"| IDX
  PAGES --> IDX
  SP --> IDX
  DEMO["html-demo 静的 HTML/CSS"] -.->|"CSS の手動コピー"| CSS
```

テキスト代替: ライブラリはバレル `index.ts` から theme・CSS トークン・20 コンポーネントを公開し、コンポーネントは utils と theme を利用する。sample-app の `main.tsx` が Provider を組み、`App.tsx` のルーティング経由で pages と screen-patterns がライブラリを import する。sample-app は alias でライブラリの `src/index.ts` を直接参照する(`dependencies.md` §3)。html-demo はトークン CSS の手動コピーを持つだけで、ライブラリのコードには依存しない。

### Data Flow

- **テーマ状態**: `ThemeProvider` が初期値を localStorage → `prefers-color-scheme` → 既定値の順で決定し(`resolveInitialThemeValue`)、`<html>` の `data-theme`(light は属性なし)/ `data-brand` / `data-font-family` / `data-font-size` に反映する。CSS は `semantic.css` の属性セレクタでセマンティックトークンを切り替える。`storage` イベントで他タブの変更を取り込む。
- **フォーム値**: 入力系コンポーネントは `useControllableState` で controlled / uncontrolled の両方に対応する。`FormField` が Context で id・エラー・補助テキストの `aria-*` を子へ配る。
- **Table**: データ取得は利用側の責務。Table は `page` / `sortState` / `selectedRowIds` などを props で受け、変更をコールバックで返す(状態は親が持つ制御型)。
- **オーバーレイ**: Modal / Toast / Tooltip / Dropdown は `createPortal` で `document.body` に描画する。

### Key Design Decisions

| 判断 | 内容 | 検討された代替案(ソースのコメント・コミットより) |
|---|---|---|
| React を peerDependencies 化 | React の二重ロードによるフック/Context 不整合を防ぐ | dependencies に含める(abc640c で移行済み) |
| フォントを同梱しない | 利用側が `@fontsource/*` を直接 import する | ライブラリ CSS に同梱 → base64 インライン化で CSS が肥大(11adb13) |
| Lint をハイブリッド構成 | oxlint が大半、ESLint は react-hooks recommended のみ(`eslint.config.js` 冒頭コメント) | ESLint 単独(速度)/ oxlint 単独(react-hooks の 14 ルールが未実装) |
| sample-app はソース alias 参照 | ライブラリの事前ビルドなしで dev / build / test が動く | `dist/` 参照(ビルド順序の依存が生じる) |
| 浮動要素の位置計算を自前実装 | 1 段階のフリップ + ビューポート内クランプ(`computeFloatingPosition`) | 外部ライブラリ(Floating UI 等)を採用しない |

### Improvement Opportunities

- `forwardRef` から React 19 の「ref を通常 prop として受け取る」形への移行(`code-quality-assessment.md` 参照)。
- html-demo のトークン CSS をライブラリ版から生成する仕組み(現在は手動コピーで内容が乖離)。
- CI パイプラインの不在(docs でスコープ外と明記)。

## Interaction Diagrams

### テーマ切り替え(複数タブ同期を含む)

```mermaid
sequenceDiagram
  participant U as ユーザー
  participant P as ThemeSettingsPage
  participant H as useTheme
  participant TP as ThemeProvider
  participant LS as localStorage
  participant DOM as html要素
  participant T2 as 別タブのThemeProvider
  U->>P: RadioGroup でダークを選択
  P->>H: setTheme("dark")
  H->>TP: setState と safeLocalStorageSet
  TP->>LS: design-system-theme = dark
  TP->>DOM: data-theme="dark" を設定
  LS-->>T2: storage イベント
  T2->>T2: resolveInitialThemeValue で検証し state 更新
```

テキスト代替: テーマ設定画面での選択が `useTheme().setTheme` を経て `ThemeProvider` の state と localStorage を更新し、effect で `<html>` の属性を書き換える。別タブは `storage` イベントで値を受け取り、検証してから自身の state を更新する(localStorage へは書き戻さない)。

### 一覧から編集 Modal を開いて保存する

```mermaid
sequenceDiagram
  participant U as ユーザー
  participant LV as ListView
  participant TB as Table
  participant M as EditUserModal / Modal
  participant MS as ModalStackProvider
  U->>TB: 行の編集ボタン(列の render で描画)
  TB->>LV: クリックハンドラ
  LV->>LV: editingUser を設定
  LV->>M: EditUserModal をマウント(open)
  M->>MS: register(id, portal)
  MS->>MS: 背景の body 子要素に inert を付与
  M->>M: useFocusTrap で初期フォーカス
  U->>M: 保存
  M->>LV: onSave(values)
  LV->>LV: 行データを更新し editingUser を解除
  M->>MS: unregister(id)
  MS->>MS: inert を解除し、保留していたフォーカスを復元
```

テキスト代替: ListView は Table の列 `render` で描画した編集ボタンの操作を受けて `editingUser` を設定し、編集 Modal をマウントする。Modal は ModalStackProvider に登録され、背景に `inert` が付き、フォーカストラップが有効になる。保存で `onSave` が呼ばれ、親が行データを更新して Modal をアンマウントすると、スタックから外れて `inert` が解除され、フォーカスが元の要素へ戻る。削除は同じ流れで `deleteTarget` と DeleteConfirmModal を使う。Toast 通知は CatalogPage で `useToast().show` を使う例のみ。

### ライブラリのビルドと利用側への取り込み

```mermaid
flowchart LR
  SRC["src/index.ts"] -->|"tsc -b 型検査"| TSC["型エラーなし"]
  TSC -->|"vite build library mode"| DIST["dist: index.js / index.cjs / index.css / index.d.ts"]
  DIST -->|"npm pack または file: 参照"| CONSUMER["利用側アプリ"]
  CONSUMER -->|"peer: react / react-dom ^19"| REACT["利用側の React"]
```

テキスト代替: `npm run build` は `tsc -b` で型検査した後、Vite の library mode で ESM・CJS・CSS・型定義を `dist/` に出力する。利用側は `npm pack` の tarball か `file:` 参照で取り込み、React は利用側が peerDependencies として用意する。
