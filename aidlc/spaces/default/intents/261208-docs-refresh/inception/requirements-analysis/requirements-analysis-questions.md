# 要件定義の質問 — ドキュメント最新化

依頼: 「ドキュメント最新化: 初回構築後に追加した機能(Modal/Alert/RadioGroup/Table/Dropdown/Button/AppShell/Icon/sample-appログイン画面)を docs/requirements.md・docs/integration-guide.md・README.md に反映し、HTML版デモ(html-demo/)には見た目に関わるもの(アイコン24種、Dropdownの押せない項目と説明文、N階層サイドバー、Tableの行の開閉など)だけを移す。コードの動作は変えない。」

コード調査で、ドキュメントと現在のコードの差を洗い出しました。差の一覧は `aidlc/spaces/default/codekb/make-you-chic-ui/code-quality-assessment.md` の「ドキュメント負債」にあります。その結果、初回構築の後に追加した機能だけでなく、初回構築の時点から書かれていなかったもの(または移されていなかったもの)も多いことが分かりました。どこまで対応するかを決めるための質問です。

## Q1. [プロダクト] HTML版デモで解消する差の範囲

html-demo には、初回構築の後に追加した機能のほかにも、初回構築の時点から React 版と見た目が違う箇所があります。例えば、Button の ghost・lg・loading、Alert・Toast のバリアント、Checkbox・Switch・Radio の独自の見た目、Tooltip の向きです。また、色トークンが 10 個足りないため、green・orange ブランドで入れたコントラストの修正(WCAG AA)が反映されていません。

A. 初回構築の後に追加した機能と、色トークンの不足だけを直す(アイコン 24 種、Dropdown の押せない項目と説明文、AppShell の N 階層メニュー・現在地の印・拡張ポイント、Table の行選択・列幅調整・行の開閉、トークン 10 個)
B. A に加えて、初回構築の時点からある見た目の差もすべて解消し、React 版と見た目を揃える
C. A に加えて、主要なものだけ解消する(Button・Alert・Toast のバリアントと、名称を make-you-chic-ui に変えること)
X. Other (please specify)

[Answer]: C

## Q2. [プロダクト] 組み込みガイドの書き方の範囲

組み込みガイドに使い方の説明があるのは、9 種類のコンポーネント(Button、FormField + TextInput、Table、AppShell、Dropdown、Modal、useTheme ほか)だけです。Textarea・Select・Checkbox・Switch・RadioGroup・Avatar・Badge・Card・Toast・Alert・Tooltip・Tabs・Icon には説明がありません。また、「全コンポーネントは className/style を受け付けます」という誤った記述があります。

A. 全コンポーネントの使い方と主な props を書き、利用者がガイドだけで使えるようにする(誤りの修正、文言を上書きできる props の一覧、アイコンの一覧を含む)
B. 初回構築の後に追加した機能と誤りの修正だけを書き、説明のないコンポーネントは今回は対象外にする
X. Other (please specify)

[Answer]: A

## Q3. [開発者] 古くなったソースコメント 2 か所と「fail-soft」の扱い

- `src/index.ts` には、@fontsource を「このパッケージの依存」と書いたコメントがあります。実際は利用側の依存なので、FR8 と食い違っています。
- `src/theme/useTheme.ts` には、存在しない要件「NFR Requirements: fail-soft」を参照するコメントがあります。
- fail-soft とは、Provider がない場合でも例外にせず何もしない、という方針です。この方針は、組み込みガイドの「必須のセットアップ」にしか書かれていません。

A. 2 か所のコメントを直し、fail-soft を非機能要件として `docs/requirements.md` に加える(コメントはそれを参照する)
B. 2 か所のコメントを直すだけにする(fail-soft への言及はコメントから外す)
C. この作業では触らない
X. Other (please specify)

[Answer]: B

## Q4. [開発者] 必要な Node のバージョンの明記

開発ツール(jsdom 31、stylelint 18 など)は Node 22.22.2 以上を要求しますが、README にもガイドにも書かれておらず、package.json の `engines` もありません。

A. README と組み込みガイドに必要な Node のバージョンを書く
B. A に加えて、ルートの package.json に `engines` を追加し、npm に古い Node を検知させる
C. この作業では触らない
X. Other (please specify)

[Answer]: A
