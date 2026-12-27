# 要件 — make-you-chic-ui

他プロジェクトでWEB UIの部品として再利用できる、React + TypeScript製のデザインシステムの要件をまとめたものです。各要件のID(`FR*`・`NFR*`)は、組み込みガイドやソースコードのコメントから参照されています。

## 位置づけ

- 本リポジトリは**検証・サンプル用のプロトタイプ**です。将来的に本番用リポジトリへ移植することを前提としています。
- npm registryへの発行など、配布パッケージ化は行いません。
- ライセンスはApache License 2.0です(リポジトリ直下の`LICENSE`)。

## 機能要件

- **FR1 コンポーネント一式**: 以下のコンポーネントをReactで実装する。
  - Button(variant: primary/secondary/danger/ghost、size: sm/md/lg、loading状態は`aria-busy`。loading中は`disabled`にせず`aria-disabled`を付け、フォーカスを保ったままクリックを無視する)
  - FormField + TextInput / Textarea / Select / Checkbox / Radio・RadioGroup / Switch(`forwardRef`対応)
    - RadioGroup: `legend`を指定すると`<fieldset>` + `<legend>`で描画する(省略時はFormField内での利用向けの`role="radiogroup"`)。選択肢ごとに、ラベルの言語タグ(`lang`)を指定できる。必須であることを`aria-required`で支援技術に伝えられる
  - Table(3段階トグルソート、ページネーション、行選択(`Set`で管理する制御コンポーネント)、列幅調整(ドラッグ終了時のみstateを更新)、セルクリックによるインライン編集)
    - セル編集のエディタは列ごとに差し替えられる(`editComponent`。省略時は文字列用の`DefaultCellEditor`)
    - 行の開閉: 行の下に詳細(`renderDetail`)を表示する。展開中の行も`Set`で管理する制御コンポーネント
    - ページ送り・行選択・行の開閉などのUI文言は`labels`で上書きできる
  - Modal(`createPortal`でbody直下に配置、フォーカストラップ、Escキー・背景クリックで閉じる)
    - サイズ(sm/md/lg)、`role="alertdialog"`(破壊的・取り消せない操作の確認用)、背景クリックで閉じるかどうか(`closeOnBackdropClick`)
    - 開いたときにフォーカスする要素(`initialFocusRef`)と、閉じた後にフォーカスを戻す要素(`finalFocusRef`)を指定できる
  - Toast(Context + `useToast`フック、`aria-live="polite"`、複数同時表示。variant: info/success/warning/danger。マウスを重ねている間は自動で消えない)
  - Avatar(画像が未指定、または読み込めないときは、名前のイニシャルに切り替わる)
  - Tabs
  - Dropdown/Menu(押せない項目(`disabled`)、項目の下の説明文(`description`)、リンクとして描画する項目(`href`)。メニュー要素の見た目は`menuClassName`/`menuStyle`で調整できる)
  - Badge(件数が上限(`maxCount`、既定99)を超えると`99+`のように表示する)
  - Icon(各部品が内部で使う共通アイコン。24種)
  - Tooltip(表示位置: 上/下/左/右。はみ出す場合は反対側へ切り替える)
  - Card
  - Alert/Banner(フォームのエラーサマリー等の、常時表示・非モーダルの通知。variant: info/success/warning/danger。閉じるボタンとアクションリンクは任意。閉じるボタンの読み上げ文言は`dismissLabel`で上書きできる)
  - **AppShell**: Sidebar(折り畳み可能、状態は`localStorage`に永続化)+ Topbar(ユーザーメニュー、パンくずなし)+ Contentスロットを束ねる、全画面の最上位のレイアウトコンポーネント。Sidebar/Topbarは単独のコンポーネントとしては公開しない。通知アイコン等の既製品は持たず、`logo`/`topbarStart`/`topbarEnd`の拡張ポイントで任意の要素を追加できる。
    - Sidebarのメニューは、平らな一覧(`navItems`)に加えて、見出し付きのN階層(`navSections`)で定義できる。子を持つ項目は開閉ボタンで展開する
    - 現在地の項目(`current`)に、`aria-current="page"`と色以外の印を付ける。Sidebarを畳んだ状態では、子孫に現在地を含む第1階層の項目に印を付ける
    - Sidebar・TopbarのUI文言は`navLabels`/`topbarLabels`で上書きできる
    - 折り畳み状態は`useAppShell`フックで読み書きできる
  - 汎用的な複数カラムのGridレイアウトと、ラベル+値の表示(Description List)は、独立したコンポーネントにしない(Description ListはFR2を参照)。
- **FR2 画面パターン**: List View、Detail View、編集Modal(新規・編集共用)、削除確認(簡易/確認テキスト入力式)を実装する。いずれもFR1の`AppShell`のContentスロット内に描画する。Detail Viewのラベル+値の表示は、セマンティックトークンを使った`<dl>`向けのCSSクラス(`.description-list` / `.description-list-term` / `.description-list-description`)として定義する。
- **FR3 テーマ機能(4軸)**: 次の4軸を、セマンティックトークン層だけで切り替えられるようにする(コンポーネント側のCSSは変更不要)。
  - `data-theme`: ライト/ダーク。`localStorage`に永続化し、初回は`prefers-color-scheme`に従う
  - `data-brand`: blue/green/purple/orange
  - `data-font-family`: ゴシック/明朝
  - `data-font-size`: sm/md/lg
- **FR4 デザイントークン**: プリミティブ/セマンティックの2層構造をCSS変数で実装する。コンポーネントのCSSはセマンティックトークンだけを参照する。
- **FR5 React + TypeScript**: 他プロジェクトから部品として利用する本体は、React + TypeScriptで実装する。
- **FR6 Node.js不要のHTML版デモ**: Node.js環境がなくてもブラウザで直接開いてデザインを確認できる、HTML + CSS(+必要に応じてJS)の静的デモを、FR1〜FR3の全対象について用意する(`html-demo/`)。
- **FR7 組み込みガイド**: 他プロジェクトで利用するための手順書(インストール方法、importの方法、テーマ設定の方法等)を用意する(`docs/integration-guide.md`)。
- **FR8 Webフォントの自己ホスティング**: Noto Sans JP / Noto Serif JPを自己ホスティングし、CDN(Google Fonts等)に依存しない。
  - React版: 利用側プロジェクトが`@fontsource/noto-sans-jp` / `@fontsource/noto-serif-jp`を自身の`package.json`に追加し、自身のバンドルに組み込む。デザインシステム側の依存には含めない(フォントの実体をライブラリのCSSに含めると、ビルド時にbase64でインライン化されてCSSが肥大化するため)。
  - HTML版(FR6): ビルドの仕組みを持たないため、woff2の実体とOFLライセンス全文を`html-demo/assets/fonts/`に同梱する。
- **FR9 サンプルアプリケーション**: デザインシステムを実際に組み込んで動作を確認できるReactアプリを用意する(`packages/sample-app/`)。画面はreact-routerによるURLで切り替える。
  - `AppShell`のSidebarメニューから、次の3つを行き来できる(`/`は`/catalog`へ転送する)。
    - コンポーネントカタログ(`/catalog`): FR1の主要コンポーネントの代表的なバリエーションの一覧
    - ユーザー管理(一覧`/users`と詳細`/users/:id`): FR2のList View / Detail View / 編集Modal / 削除確認を、サンプルデータで一連の操作として試せる
    - テーマ設定(`/theme`): FR3の4軸を切り替えるパネル
  - ログイン画面(`/login`): `AppShell`の外に置いた、独自のレイアウトの画面。認証は行わず、メールアドレスとパスワードを入力するとカタログへ進む。ユーザーメニューの「ログアウト」から戻れる。
  - サンプルアプリは配布パッケージ(ライブラリビルド)に含めない。`npm run dev`で起動し、専用のスクリプトでビルドできる。

## 非機能要件

- **NFR1 ビルド構成**: Vite + npmを使用する。
- **NFR2 スタイリング方式**: Vanilla CSS。コンポーネントごとに`.css`ファイルを分け、セマンティックトークンはグローバルに定義する(CSS Modules・CSS-in-JSは使用しない)。
- **NFR3 コンポーネントカタログ**: Storybookは導入しない。HTML版デモ(FR6)とサンプルアプリのカタログページ(FR9)で代替する。
- **NFR4 テスト**: 単体テスト(コンポーネントのロジック)と、アクセシビリティの自動テスト(axe)を行う。
- **NFR5 ブラウザ対応**: モダンブラウザの最新2バージョン(Chrome/Edge/Firefox/Safari)のみ。`color-mix()`等のモダンなCSS機能を使ってよい。
- **NFR6 アクセシビリティ**: WCAG 2.1 Level AA準拠を目標とする。加えて、フォーカスリングの維持、モーダルのフォーカストラップ+`inert`、`aria-describedby`によるエラーの紐付け、キーボードだけで完結する操作、`useId`によるラベルの紐付けを満たす。
- **NFR7 国際化への配慮**: UIは日本語のみを前提とするが、UI文言をコンポーネント内にハードコードせず、外から差し替えられる構造にする。コンポーネントが既定の文言を持つ箇所は、すべて次のpropsで上書きできる。
  - Table: `labels`(`previousPage`・`nextPage`・`selectAllRows`・`selectRow`・`emptyStatus`・`pageStatus`・`toggleRowDetail`)
  - AppShell: `navLabels`(Sidebarの`navigationLabel`・`expandGroup`・`collapseGroup`・`containsCurrent`)、`topbarLabels`(Topbarの`expandSidebar`・`collapseSidebar`・`userMenu`)
  - Modal: `closeLabel`
  - Alert: `dismissLabel`
  - これ以外の利用者向けの文言(Iconの`label`、Tabs・Tableの`aria-label`、各部品の見出しや本文)は、利用側が渡す。
- **NFR8 ライセンス表記**: ソースコードにライセンス表記のコメント(Apache License 2.0)を付ける。
- **NFR9 レスポンシブ**: デスクトップブラウザのウィンドウ幅の伸縮に追従する。タブレット・モバイル幅への最適化(Sidebarのドロワー化、Tableの表示切り替え等)は対象外。`AppShell`とTableは、デスクトップの想定範囲でのウィンドウ幅の変化に対して崩れないこと。
