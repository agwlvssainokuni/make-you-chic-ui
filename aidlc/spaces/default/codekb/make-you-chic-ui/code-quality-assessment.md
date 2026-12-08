# コード品質評価 — make-you-chic-ui

本スキャンではテスト・ビルド・lint を実行していない。実行結果は、依存ライブラリ最新化(deps-update)の Build and Test の記録(`aidlc/spaces/default/intents/261208-deps-update/construction/build-and-test/test-results.md`、2026-12-09)を引用する。その後のコミット(〜496fccb)はコメント・docs・html-demo の title だけの変更で、設定・依存・テストコードは変わっていない。それ以外の数値はソースから数えた。

## テスト

| 項目 | 状況 |
|---|---|
| フレームワーク | Vitest 5 + jsdom 31 + Testing Library + vitest-axe + fast-check(`technology-stack.md`) |
| 配置 | 実装ファイルに隣接(`*.test.ts(x)`)。ライブラリ 26 ファイル: 全 20 コンポーネント + theme 4(ThemeProvider / contrast / storage / validation)+ utils(computeFloatingPosition)+ tableLogic。sample-app 4 ファイル: screen-patterns |
| 件数 | 前回の実行で 308 件すべて成功(make-you-chic-ui 291 件、sample-app 17 件、失敗・skip 0)。ソース上の `it(` / `test(` の呼び出しは `.each` を含めて 276 箇所(ライブラリ 259、sample-app 17)で、`it.each` / `test.each` の展開で実行件数のほうが多くなる |
| アクセシビリティ | 各コンポーネントのテストで `axe()` による検査(ライブラリのみ) |
| カバレッジ | 計測設定・閾値なし(`@vitest/coverage-*` 未導入) |
| 実行方法 | `npm test`(各ワークスペースの `vitest run`、`NODE_OPTIONS=--no-experimental-webstorage`) |
| html-demo | テストなし(静的ページ。`lint:css` は `html-demo/**/*.css` だけを対象とし、HTML 内の `<style>` は検査されない) |

## Lint・フォーマット

| ツール | 設定 | 前回の結果 | 評価 |
|---|---|---|---|
| oxlint | `.oxlintrc.json`: correctness カテゴリ = error、jsx-a11y / react / typescript ルールを個別に error 指定。`jsx_a11y/prefer-tag-over-role` は理由付きで off | `npm run lint` エラー 0 件 | good |
| ESLint | `eslint.config.js`: react-hooks recommended のみ(oxlint 未実装の 14 ルールを担保) | 同上 | good |
| stylelint | standard + NFR2(コンポーネント CSS での色プリミティブトークンの直接参照を禁止) | `npm run lint:css` 0 件 | good |
| Prettier | `.prettierrc.json`、`format:check` スクリプトあり | `npm run format:check` 差分 0 件 | good |
| 抑制コメント | eslint-disable 3(`react-hooks/refs` ×2、`exhaustive-deps` ×1)、oxlint-disable(`no-autofocus` 等)。いずれも理由コメント付き | — | good |
| TODO / FIXME / HACK | 0 件 | — | good |

ESLint の `ignores` と oxlint の `ignorePatterns` は `html-demo` を除外しているため、html-demo のスクリプトは lint されない。

## CI/CD

なし(パイプライン定義ファイルなし)。docs/integration-guide.md で「npm 発行や CI/CD パイプラインはスコープ外」と明記している。

## ドキュメント

- README.md(概要・構成・コマンド・最小の使い方)、docs/requirements.md(FR / NFR)、docs/integration-guide.md(組み込み手順・Provider・フォント・使い方・テーマ・カスタマイズ・制約)、docs/skills/layout-css/SKILL.md がある。すべて日本語。
- ソースの JSDoc は props ごとに既定値と意図を書いており、要件番号は `docs/requirements.md` の FR / NFR を参照する。
- ただし docs は初期構築後に追加された API に追従していない(次節)。

## ドキュメント負債(docs・html-demo と現行 API の差)

照合元は `api-documentation.md`(コミット 496fccb のソース)。

### docs/integration-guide.md

| 対象 | 足りない・誤っている内容 |
|---|---|
| 全体 | §4「全コンポーネントは`className`/`style`propsを受け付けます」(353 行目)は不正確。Modal・Tooltip・Tabs・Table・AppShell・ToastProvider・ModalStackProvider は `className` も `style` も受け付けない。Dropdown は `menuClassName` / `menuStyle`(メニュー要素のみ)。Checkbox の `className` は `<input>`、Switch はトラック、Radio は円の span に付く |
| 全体 | 文言差し替え prop の一覧がない。`navLabels` と `topbarLabels` 以外(Table の `labels` 7 キー、Modal の `closeLabel`、Alert の `dismissLabel`)と、それぞれの既定文言が載っていない |
| 全体 | 使い方の例があるのは Button・FormField + TextInput・Table(最小)・AppShell・Dropdown・Modal(`finalFocusRef`)・useTheme のみ。Textarea・Select・Checkbox・Switch・RadioGroup / Radio・Avatar / `getInitials`・Badge・Card・Toast / `useToast`・Alert・Tooltip・Tabs・Icon・`useAppShell`・`DefaultCellEditor` の説明がない |
| Table | `sortState` / `onSortChange`(並べ替えは呼び出し側)、`selectedRowIds` / `onSelectionChange`(全選択は現在ページのみ)、`onCellEdit` と列の `editable` / `editComponent` / `getValue` / `DefaultCellEditor` / `CellEditComponentProps`、`renderDetail` / `expandedRowIds` / `onExpandedChange`、`labels`、`aria-label`、列の `width` / `render`、列幅のドラッグ調整がない |
| Modal | `size`、`initialFocusRef`、`closeLabel`、`closeOnBackdropClick`、`role="alertdialog"` がない(`finalFocusRef` のみ説明あり) |
| Dropdown | `MenuItem.href`(`<a>` 描画とルーター連携)、`placement: 'bottom-end'`、キーボード操作がない |
| Alert | 説明がない(`variant` 4 種、`title`、`onDismiss`、`action`、`dismissLabel`、variant による `role` の違い) |
| Toast | `useToast().show({ message, variant, duration })` / `dismiss(id)`、4 バリアント、既定 4000ms、ホバーで一時停止の説明がない(Provider の必要性のみ) |
| Tooltip | `placement`、子は単一要素で `cloneElement` によりハンドラが上書きされる注意、300ms の表示遅延がない |
| RadioGroup | `legend`(fieldset 表示)と `lang`、FormField 内では legend なしで使う使い分けがない |
| Icon | 24 種の名前一覧と `label`(意味のある画像 / 装飾)の説明がない |
| AppShell | `useAppShell()`、`AppShellNavItem.onClick` / `SidebarNavItem.onClick` でのルーター連携、折り畳み状態の localStorage キーがない(N 階層・文言・拡張ポイントは記載済み) |
| テーマ | localStorage のキー名、初回の `prefers-color-scheme`、`<html>` の `data-*` 属性(light は属性なし)の説明がない |
| 表記 | 「`<パッケージ名>`」と実名 `make-you-chic-ui` が混在(34 行目で同じものと説明)。見出しが「Web UI デザインシステム」 |
| 前提 | Node.js の必要バージョン(開発ツールは 22.22.2 以上)の記載がない |

### docs/requirements.md

| 要件 | 足りない・現状と違う内容 |
|---|---|
| FR1 Table | 行詳細の展開(`renderDetail`)、カスタムセル編集(`editComponent`)、文言差し替え(`labels`)がない |
| FR1 Modal | サイズ、`role="alertdialog"`、`closeOnBackdropClick`、`initialFocusRef` / `finalFocusRef` がない |
| FR1 Dropdown/Menu | `disabled` / `description` 項目、`href` 項目、`menuClassName` / `menuStyle` がない |
| FR1 AppShell | `navSections`(見出し付き N 階層、開閉、現在地 `current`、畳んだときの `contains-current`)、`navLabels` / `topbarLabels`、`useAppShell` がない(`logo` / `topbarStart` / `topbarEnd` は記載あり) |
| FR1 その他 | RadioGroup の `legend` / `lang`、Tooltip の `placement`、Toast の 4 バリアントとホバー停止、Alert の `dismissLabel`、Avatar の画像失敗時のイニシャル切り替え、Badge の `maxCount`、Icon の 24 種がない。「Switch・Toggle」とあるが実装は `Switch` のみ |
| FR9 | 「3 画面」とあるが、sample-app には `/login`(AppShell 外のレイアウトルート)と `/users/:id`(詳細)もある |
| NFR7 | 差し替え可能な文言の範囲(どの prop で何を差し替えられるか)が定義されていない |
| 出典 | `useTheme.ts` 40 行目の JSDoc が参照する「NFR Requirements: fail-soft」に対応する項目が requirements.md にない(fail-soft 方針は integration-guide の「必須のセットアップ」にだけ書かれている) |

### README.md

| 対象 | 足りない・現状と違う内容 |
|---|---|
| 特徴 | コンポーネント名の列挙のみで、Table の行選択・セル編集・行詳細、AppShell の N 階層メニュー、文言差し替えなどの主要機能に触れていない |
| 前提 | Node.js の必要バージョンの記載がない |
| コマンド | `npm run lint` を「リポジトリ全体」と説明しているが、`html-demo` は ESLint・oxlint の対象外 |
| sample-app | 画面(カタログ・ユーザー管理・テーマ設定・ログイン)の説明がない |

### html-demo/

| 対象 | 足りない内容(見た目に関わるもの) |
|---|---|
| トークン | `assets/semantic.css` に `--color-primary-text`・`--color-primary-hover-text`・`--color-primary-emphasis-text`・`--color-primary-subtle-text`・`--color-success-text`・`--color-danger-text`・`--color-danger-subtle-text`・`--color-sidebar-active-bg`・`--color-sidebar-active-border`・`--color-sidebar-text-muted` がない。primary ボタンの文字色が `#fff` 直書きで、green / orange ブランドでのコントラスト調整(WCAG AA)が再現されない |
| Icon | 24 種中 6 種のみ |
| Button | ghost、lg、loading(スピナー)がない |
| 入力系 | Select の chevron、Checkbox の独自の箱とチェック印、Switch のトラック/つまみ、Radio の独自の円、RadioGroup の legend 表示、FormField の helperText、disabled 表示がない |
| Avatar / Badge | Avatar の画像表示、Badge の success・ドット表示がない |
| Alert | 4 バリアント、タイトル、アイコン、閉じるボタン、アクションがない(危険色 1 種のみ) |
| Toast | 4 バリアントとアイコンがない(成功色固定) |
| Modal | サイズ違い、Icon の閉じるボタンがない |
| Tooltip | bottom / left / right がない |
| Tabs | nav-layout のタブが切り替わらない |
| Dropdown | disabled / description 項目がない |
| AppShell | `navSections`(見出し・入れ子・開閉ボタン)、現在地の印、SVG アイコン(絵文字で代用)、`logo` / `topbarStart` / `topbarEnd`、Avatar のユーザーメニューがない |
| Table | 行選択(table-demo)、列幅調整のハンドル、行詳細の展開、chevron のソートアイコンがない |
| 画面パターン | list-view にページング・行ごとの操作(詳細・編集・削除)、detail-view にアクセス権限の Table と `description-list-description` クラスがない |
| 名称 | タイトルと見出しが「Web UI デザインシステム」で、`make-you-chic-ui` の名前がない |

### ソースコメント

- `packages/make-you-chic-ui/src/index.ts` 103〜107 行目: @fontsource を「(this package's dependencies)」と記載(実際は利用側の依存。FR8 と矛盾)。
- `packages/make-you-chic-ui/src/theme/useTheme.ts` 40 行目: 「see NFR Requirements: fail-soft」が `docs/requirements.md` のどの項目も指していない。

## 品質クイック評価

| 観点 | 評価 | 根拠 |
|---|---|---|
| 命名の明確さ | good | 動詞+名詞の関数名、`is*` / `has*` の真偽値、`mycui-` 接頭辞 |
| 関数サイズ | fair | 大半は小さいが、`Table.tsx`(495 行)、`Sidebar.tsx`、`Dropdown.tsx` は大きめ |
| エラーハンドリング | good | localStorage アクセスは try/catch で安全化、Provider 不在は fail-soft、`main.tsx` は `#root` 不在で明示的に throw |
| テストの存在 | good | 全コンポーネントにテストあり(html-demo はなし) |
| 重複 | fair | html-demo のトークン CSS とコンポーネント CSS がライブラリ版の手動コピー・手書きで内容が乖離。sample-app の alias 設定が 3 箇所に重複(コメントで明示) |
| デッドコード | good | 目立った未使用コードなし(`@` エイリアスは設定のみで未使用) |
| ドキュメントの追従 | poor | 前節のとおり、docs と html-demo が公開 API に追従していない |

## 技術的負債

1. **ドキュメント負債**(上記): 本インテントの対象。
2. **公開型の抜け**: `useAppShell()` の戻り値型 `AppShellContextValue`、`ToastProvider` / `ModalStackProvider` の props 型が export されていない。`ToastItem` は export されているが公開 API から返されない。
3. **TypeScript 6.0 据え置き**: `@typescript-eslint/parser` の peer 上限 `<6.1.0`。
4. **`engines` 未宣言**: 開発ツールは Node 22.22.2 以上(または 24.15 以上、26 以上)を要求するが、ルートに `engines` がない。
5. **vitest-axe 0.1.0**: 0.x のまま更新が止まっている。
6. **forwardRef の多用**(10 ファイル): React 19 では ref を通常 prop として受け取れる。
7. **Tooltip / Dropdown の cloneElement**: 子要素の同名ハンドラ(`onMouseEnter` / `onFocus` / `onClick` 等)を上書きする。
8. **カバレッジ計測なし**、**CI なし**。
