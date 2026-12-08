# 要件定義 — ドキュメント最新化

## 意図の分析

- **依頼(原文)**: 「ドキュメント最新化: 初回構築後に追加した機能(Modal/Alert/RadioGroup/Table/Dropdown/Button/AppShell/Icon/sample-appログイン画面)を docs/requirements.md・docs/integration-guide.md・README.md に反映し、HTML版デモ(html-demo/)には見た目に関わるもの(アイコン24種、Dropdownの押せない項目と説明文、N階層サイドバー、Tableの行の開閉など)だけを移す。コードの動作は変えない。」
- **目的**: ドキュメントと HTML 版デモを、現在のライブラリの API と見た目に合わせる。利用者が組み込みガイドだけを見て、全コンポーネントを使えるようにする。
- **種類**: ドキュメントの保守。対象は `docs/`・`README.md`・`html-demo/`、およびソースコメント 2 か所。ライブラリと sample-app の動作は変えない。
- **差の根拠**: コード知識ベース `aidlc/spaces/default/codekb/make-you-chic-ui/` の次の節。
  - `api-documentation.md`: 公開 API の一覧
  - `code-quality-assessment.md`: ドキュメント負債
  - `code-structure.md`: html-demo の内容
- **回答で決まった範囲**: `requirements-analysis-questions.md` の回答による(Q1 = C、Q2 = A、Q3 = B、Q4 = A)。

## 機能要件

### FR1 要件ドキュメント(`docs/requirements.md`)の更新

- **FR1.1** FR1(コンポーネント一式)に、初回構築の後に追加した機能と、現在の主な仕様を書き足す。
  - Table: 行の開閉(`renderDetail`)、セル編集のカスタムエディタ(`editComponent`)、文言の上書き(`labels`)
  - Modal: サイズ、`role="alertdialog"`、背景クリックで閉じるかどうか、初期フォーカスと閉じた後のフォーカスの指定
  - Dropdown: 押せない項目と説明文、リンク項目(`href`)
  - AppShell: N 階層のサイドバーメニュー(`navSections`)、現在地の印、文言の上書き(`navLabels` / `topbarLabels`)、`useAppShell`
  - RadioGroup: `legend` と `lang`
  - Tooltip: 表示位置
  - Toast: 4 バリアントと、ホバー中は消えないこと
  - Alert: 閉じるボタンの文言(`dismissLabel`)
  - Avatar: 画像が読めないときはイニシャルに切り替わること
  - Badge: 上限件数(`maxCount`)
  - Icon: 24 種
  - Switch: 「Switch・Toggle」を、実在する「Switch」に直す
  - 合否: `code-quality-assessment.md` の「docs/requirements.md」表のうち FR1 の行に挙げた項目が、すべて記載されている。
- **FR1.2** FR9(サンプルアプリケーション)を現状に合わせる。カタログ・ユーザー管理(一覧と詳細)・テーマ設定に加え、AppShell の外に置いたログイン画面があることを書く。
  - 合否: sample-app の全ルート(`/login`、`/catalog`、`/users`、`/users/:id`、`/theme`)が記載されている。
- **FR1.3** NFR7(国際化への配慮)に、文言を上書きできる props の範囲を明記する。
  - 合否: `api-documentation.md` に載っている文言の上書き用 props が、すべて挙がっている。
- **FR1.4** 既存の ID(FR1〜FR9、NFR1〜NFR9)は変えない。新しい ID も作らない(Q3 = B のため、fail-soft は要件にしない)。
  - 合否: 変更の前後で ID の一覧が同じ。

### FR2 組み込みガイド(`docs/integration-guide.md`)の更新(Q2 = A: 全コンポーネントを網羅)

- **FR2.1** 公開されている全コンポーネントと全フックについて、使い方の例と主な props を書く。対象は `src/index.ts` が export するすべての値で、`DefaultCellEditor`・`getInitials`・`useToast`・`useAppShell`・`useTheme` を含む。
  - 合否: export されている値の一覧の各項目について、ガイドに節または記載がある。
- **FR2.2** 初回構築の後に追加した機能を、各コンポーネントの節に書く。
  - Table: ソート、行選択、セル編集、行の開閉、`labels`、列幅の調整
  - Modal: `size`、`initialFocusRef`、`closeLabel`、`closeOnBackdropClick`、`role="alertdialog"`
  - Dropdown: `href`、`placement`、キーボード操作
  - その他: RadioGroup の `legend` / `lang`、Alert の `dismissLabel`、Button の loading 中のフォーカス保持
- **FR2.3** 誤った記述を直す。「全コンポーネントは `className`/`style` を受け付けます」を、実際に受け付けるコンポーネントと、どの要素に付くかの説明に置き換える。
  - 合否: 記述が `api-documentation.md` と一致する。
- **FR2.4** 「UI 文言の上書き」の節を新しく作る。文言を上書きできる props の一覧と、それぞれの既定の文言を表にする。
- **FR2.5** 「使えるアイコン」の節を新しく作る。24 種の名前と、`label` の有無による扱い(意味のある画像か、装飾か)を書く。
- **FR2.6** テーマ節に、localStorage のキー名、初回は `prefers-color-scheme` に従うこと、`<html>` の `data-*` 属性を書き足す。AppShell 節に、折り畳み状態の localStorage キーと、`onClick` を使ったルーターとの連携を書き足す。
- **FR2.7** パッケージ名の表記を `make-you-chic-ui` に統一する(「`<パッケージ名>`」と混在させない)。見出しの「Web UI デザインシステム」も `make-you-chic-ui` にする。
- **FR2.8** 前提として、必要な Node のバージョン(22.22.2 以上)を書く(Q4 = A)。
- 合否(FR2 共通): ガイドに書いた props 名・型名・既定値が、すべて公開 API に実在し、値も一致する。

### FR3 README(`README.md`)の更新

- **FR3.1** 「特徴」に主な機能を書き足す。対象は、Table の行選択・セル編集・行の開閉、AppShell の N 階層メニュー、文言の上書き。
- **FR3.2** 必要な Node のバージョン(22.22.2 以上)を書く(Q4 = A)。
- **FR3.3** `npm run lint` の説明を、実際の対象(html-demo は対象外)に合わせて直す。
- **FR3.4** sample-app の画面(ログイン、カタログ、ユーザー管理、テーマ設定)を短く説明する。

### FR4 HTML 版デモ(`html-demo/`)の更新(Q1 = C)

React 版と同じ見た目になるよう、静的な HTML と CSS で再現する。対象は次のとおり。

- **FR4.1** 色トークン: `assets/semantic.css` に、不足している 10 個のトークンを React 版と同じ値で加える。primary ボタンの文字色の直書き(`#fff`)をトークンに置き換え、green・orange ブランドで WCAG AA のコントラストが出るようにする。
- **FR4.2** Icon: 24 種すべてを、アイコンの一覧ページに表示する。
- **FR4.3** Dropdown: 押せない項目と、説明文の付いた項目を表示する。
- **FR4.4** AppShell(nav-layout): 次の 3 点を再現する。
  - N 階層のサイドバー: 見出し、入れ子、開閉ボタン
  - 現在地の印: 開いた状態と、畳んだ状態の両方
  - Topbar の拡張ポイント: `logo` / `topbarStart` / `topbarEnd` の位置に例を置く
  - サイドバーのアイコンは、絵文字ではなく SVG にする。
- **FR4.5** Table: 次の 4 点を再現する。
  - 行選択のチェックボックス(全選択を含む)
  - 列幅を調整するハンドル
  - 行の開閉と詳細の表示
  - chevron のソートアイコン
- **FR4.6** Button: ghost、lg、loading(スピナー)を加える。
- **FR4.7** Alert: 4 バリアント、タイトル、アイコン、閉じるボタン、アクションを加える。
- **FR4.8** Toast: 4 バリアントとアイコンを加える。
- **FR4.9** 名称: ページのタイトルと見出しを、「Web UI デザインシステム」から `make-you-chic-ui` に変える。
- 合否(FR4 共通):
  - 各項目が、ブラウザで直接開いたページで確認できる。
  - 使う CSS クラス名と色トークンが、React 版の CSS と一致する。
  - html-demo の CSS が stylelint を通る。
- **対象外**: Q1 = C で選ばなかった差。具体的には、Checkbox・Switch・Radio の独自の見た目、Select の chevron、FormField の helperText と disabled の表示、Avatar の画像、Badge の success とドット、Modal のサイズ、Tooltip の向き、Tabs の切り替え、画面パターンのページングと行ごとの操作。

### FR5 古くなったソースコメントの修正(Q3 = B)

- **FR5.1** `packages/make-you-chic-ui/src/index.ts`: @fontsource を「このパッケージの依存」としている記述を、「利用側が依存に追加する」に直す(FR8 と一致させる)。
- **FR5.2** `packages/make-you-chic-ui/src/theme/useTheme.ts`: 存在しない要件「NFR Requirements: fail-soft」への参照を外し、Provider がないときの振る舞いをコメント本文で説明する。
- 合否: 変更はコメント行だけで、テスト・ビルドの結果が変わらない。

## 非機能要件

- **NFR1 正確さ**: ドキュメントに書く props 名・型・既定値・文言は、公開 API(`api-documentation.md`、元はソース)と一致する。使用例のコードは、型として成り立つ(実在する props と型だけを使う)。
- **NFR2 コードの動作は変えない**: `packages/*/src` の変更は、FR5 のコメント 2 か所に限る。合否: テスト 308 件がすべて成功し、ライブラリと sample-app のビルドが成功する。
- **NFR3 静的検査**: `npm run format:check`・`npm run lint`・`npm run lint:css` がエラー 0 件で通る。
- **NFR4 リンク**: ドキュメント内の相対リンクが、すべて実在するファイルを指す。`.obsolete/` は参照しない。
- **NFR5 表記**: ドキュメントは日本語で、既存のガイドと同じ文体(です・ます調)で書く。

## 制約

- `.obsolete/` は参照しない(廃止予定のため)。
- HTML 版デモは、Node.js なしでブラウザで直接開けること(FR6 を維持)。ビルドの仕組みや外部 CDN は使わない。

## 前提

- React 版の見た目と API の正しさは、現在のソース(コミット 496fccb 以降)とコード知識ベースを基準にする。 [assumption]
- HTML 版デモで再現する動きは、見た目の確認に必要な範囲に留める。例えば、開閉や選択をクリックで切り替えられる程度の小さな JS。React 版と同じ振る舞い(キーボード操作やフォーカスの制御など)までは再現しない。 [assumption]

## 対象外

- `package.json` への `engines` の追加(Q4 = A)
- fail-soft を要件として加えること(Q3 = B)
- FR4 の対象外に挙げた、HTML 版デモの見た目の差
- ライブラリと sample-app の機能や動作の変更

## 未解決の点

- なし
