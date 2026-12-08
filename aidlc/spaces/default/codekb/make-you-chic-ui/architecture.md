# アーキテクチャ — make-you-chic-ui

## Architecture Analysis

### System Overview

npm workspaces のモノレポで、配布対象のコンポーネントライブラリ `packages/make-you-chic-ui` と、それを利用する動作確認用 SPA `packages/sample-app` の 2 パッケージから成る。これとは別に、ビルドの仕組みを持たない静的デモ `html-demo/` と、要件・組み込みガイド・利用側向け Skill を置く `docs/` がある。サーバー・バックエンド・データベースは存在せず、すべてブラウザ内で完結する。

### Architectural Style

クライアントサイドのみのコンポーネントライブラリ(モジュラーモノリス)。根拠:

- ライブラリは単一バレル `src/index.ts` から全 API(値 28・型 50)を公開し、Vite library mode で ESM(`dist/index.js`)・CJS(`dist/index.cjs`)・CSS(`dist/index.css`)・型定義(`dist/index.d.ts`、vite-plugin-dts)を出力する(`packages/make-you-chic-ui/vite.config.ts`)。
- `react` / `react-dom` / `react/jsx-runtime` / `react/jsx-dev-runtime` は rollup の `external` でバンドルせず、`peerDependencies`(`^19.0.0`)として利用側から受け取る。
- 状態共有は React Context(Theme / Toast / ModalStack / AppShell / FormField の 5 つ)で行い、Provider がない場合は no-op または既定値にフォールバックする(fail-soft。詳細は `code-structure.md`)。
- スタイリングは Vanilla CSS(コンポーネントごとの `.css` を TSX から import)。クラス名は `mycui-` 接頭辞。テーマは `<html>` の `data-*` 属性で `semantic.css` のトークンを切り替える。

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
  DEMO["html-demo 静的 HTML/CSS/JS"] -.->|"トークン CSS の手動コピー"| CSS
  DOCS["docs / README"] -.->|"記述対象"| IDX
```

テキスト代替: ライブラリはバレル `index.ts` から theme・CSS トークン・20 コンポーネントを公開し、コンポーネントは utils と theme(AppShell は `theme/storage`)を利用する。sample-app の `main.tsx` が Provider を組み、`App.tsx` のルーティング経由で pages と screen-patterns がライブラリを import する。sample-app は alias でライブラリの `src/index.ts` を直接参照する(`dependencies.md` §3)。html-demo はトークン CSS の手動コピーと、各ページの `<style>` に手書きしたコンポーネント CSS を持つだけで、ライブラリのコードにも CSS にも依存しない。docs と README はライブラリの API を文章で説明するだけで、コードとの自動的なつながりはない(だから乖離が起きる)。

### Data Flow

- **テーマ状態**: `ThemeProvider` が初期値を localStorage → `prefers-color-scheme`(theme 軸のみ)→ 既定値の順で決定し(`resolveInitialThemeValue`)、`<html>` の `data-theme`(light は属性なし)/ `data-brand` / `data-font-family` / `data-font-size` に反映する。CSS は `semantic.css` の属性セレクタでセマンティックトークンを切り替える。`storage` イベントで他タブの変更を取り込む(書き戻さない)。
- **フォーム値**: 入力系コンポーネント(TextInput・Textarea・Select・Checkbox・Switch・RadioGroup)と Tabs・Sidebar の展開状態は `useControllableState` で controlled / uncontrolled の両方に対応する。`FormField` が Context で `id`・`aria-describedby`・`aria-invalid` を子へ配る(`useFieldProps`)。
- **Table**: データ取得・並べ替え・ページ切り出しは利用側の責務。Table は `page` / `sortState` / `selectedRowIds` / `expandedRowIds` を props で受け、変更をコールバックで返す(状態は親が持つ制御型)。列幅だけは内部 state(ドラッグ中は DOM を直接更新し、mouseup で確定)。
- **オーバーレイ**: Modal / Toast / Tooltip / Dropdown は `createPortal` で `document.body` に描画する。Tooltip / Dropdown は `computeFloatingPosition` で 1 回のフリップとビューポート内クランプを行う。
- **AppShell**: Sidebar の折り畳み状態を内部 state + localStorage(`design-system-appshell-collapsed`)で持ち、`useAppShell()` で公開する。

### Key Design Decisions

| 判断 | 内容 | 検討された代替案(ソースのコメント・コミット・docs より) |
|---|---|---|
| React を peerDependencies 化 | React の二重ロードによるフック/Context 不整合を防ぐ | dependencies に含める(二重ロードの恐れ) |
| フォントを同梱しない | 利用側が `@fontsource/*` を直接 import する(FR8) | ライブラリ CSS に同梱 → base64 インライン化で CSS が肥大 |
| Lint をハイブリッド構成 | oxlint が大半、ESLint は react-hooks recommended のみ(`eslint.config.js` 冒頭コメント) | ESLint 単独(速度)/ oxlint 単独(react-hooks の 14 ルールが未実装) |
| sample-app はソース alias 参照 | ライブラリの事前ビルドなしで dev / build / test が動く | `dist/` 参照(ビルド順序の依存が生じる) |
| 浮動要素の位置計算を自前実装 | 1 段階のフリップ + ビューポート内クランプ(`computeFloatingPosition`) | 外部ライブラリ(Floating UI 等)を採用しない |
| 汎用レイアウト部品を提供しない | 画面ごとに意味のある CSS クラスを書く(`docs/skills/layout-css/SKILL.md`) | `<Stack>` / `<Grid>` 部品、Tailwind 風ユーティリティクラス |
| html-demo はビルドなし・手書き | Node.js なしで開ける(FR6) | ライブラリの `dist/index.css` を読み込む(ビルドが必要になる) |

セキュリティ面: ネットワーク通信・認証・秘密情報を扱うコードはない。外部入力は利用側から渡される props と localStorage の値だけで、localStorage の値は許可値リストで検証してから使う(`theme/validation.ts`)。`dangerouslySetInnerHTML` は使っていない(html-demo の list-view.html は `innerHTML` に固定のサンプルデータを入れている)。

### Improvement Opportunities

- docs と html-demo を公開 API に追従させる仕組み(現在は手作業。乖離の一覧は `code-quality-assessment.md`)。
- html-demo のトークン CSS・コンポーネント CSS をライブラリ版から生成する、またはライブラリの CSS を直接読み込む構成(現在は手動コピーで、セマンティックトークンが 10 個欠けている)。
- `forwardRef` から React 19 の「ref を通常 prop として受け取る」形への移行。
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

テキスト代替: テーマ設定画面での選択が `useTheme().setTheme` を経て `ThemeProvider` の state と localStorage を更新し、effect で `<html>` の属性を書き換える。別タブは `storage` イベントで値を受け取り、検証してから自身の state を更新する(localStorage へは書き戻さない)。html-demo の theme-demo.html は同じ処理をバニラ JS で移植している。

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

テキスト代替: ListView は Table の列 `render` で描画した編集ボタンの操作を受けて `editingUser` を設定し、編集 Modal をマウントする。Modal は ModalStackProvider に登録され、背景に `inert` が付き、フォーカストラップが有効になる。保存で `onSave` が呼ばれ、親が行データを更新して Modal をアンマウントすると、スタックから外れて `inert` が解除され、フォーカスが元の要素(`finalFocusRef` があればそちら)へ戻る。削除は同じ流れで DeleteConfirmModal を使う。

### Table のセル編集と行詳細の展開

```mermaid
sequenceDiagram
  participant U as ユーザー
  participant TB as Table
  participant ED as DefaultCellEditor または editComponent
  participant P as 親コンポーネント
  U->>TB: editable 列のセルをクリック
  TB->>TB: editingCell を設定
  TB->>ED: value / onCommit / onCancel を渡して描画
  U->>ED: Enter または blur
  ED->>TB: onCommit(draft)
  TB->>P: onCellEdit(rowId, columnKey, value)
  P->>P: 行データを更新して data を渡し直す
  U->>TB: 行頭の開閉ボタン
  TB->>P: onExpandedChange(新しい Set)
  P->>TB: expandedRowIds を渡し直す
  TB->>TB: renderDetail(row) を行の下に描画
```

テキスト代替: editable 列のセルをクリックすると Table が編集中のセルを記録し、既定のテキスト編集(`DefaultCellEditor`)か列の `editComponent` を描画する。Enter か blur で `onCommit` が呼ばれ、Table は `onCellEdit` で親に値を返す(Escape は `onCancel` で破棄)。行詳細は `renderDetail`・`expandedRowIds`・`onExpandedChange` の 3 つがそろったときだけ開閉列が出て、親が持つ Set の更新を受けて行の下に詳細を描画する。

### ライブラリのビルドと利用側への取り込み

```mermaid
flowchart LR
  SRC["src/index.ts"] -->|"tsc -b 型検査"| TSC["型エラーなし"]
  TSC -->|"vite build library mode"| DIST["dist: index.js / index.cjs / index.css / index.d.ts"]
  DIST -->|"npm pack または file: 参照"| CONSUMER["利用側アプリ"]
  CONSUMER -->|"peer: react / react-dom ^19"| REACT["利用側の React"]
```

テキスト代替: `npm run build` は `tsc -b` で型検査した後、Vite の library mode で ESM・CJS・CSS・型定義を `dist/` に出力する。利用側は `npm pack` の tarball か `file:` 参照で取り込み、React は利用側が peerDependencies として用意する。
