# コード生成のまとめ — ドキュメント最新化

## 変更したファイル

| ファイル | 変更内容 | 要件 |
|---|---|---|
| `packages/make-you-chic-ui/src/index.ts` | @fontsource のコメントだけを変更した。「利用側が自分の依存に加える」と書いた | FR5.1 |
| `packages/make-you-chic-ui/src/theme/useTheme.ts` | JSDoc だけを変更した。存在しない要件への参照を外し、Provider がないときの振る舞いを本文で説明した | FR5.2 |
| `docs/requirements.md` | FR1 に、初回構築の後に追加した機能を書き足した。「Switch・Toggle」は「Switch」に直した。FR9 には全ルート、NFR7 には文言を上書きできる props を書いた。ID は変えていない | FR1.1〜FR1.4 |
| `docs/integration-guide.md` | 大きく書き直した。export されている値 28 個すべてについて、節・props・使用例を書いた。そのほかの変更は下の表のとおり | FR2.1〜FR2.8 |
| `README.md` | 特徴、Node のバージョン、lint の対象、sample-app の画面を更新した | FR3.1〜FR3.4 |
| `html-demo/assets/semantic.css` | React 版と同じトークンにした。不足していた 10 個を加え、名前の差を 0 にした | FR4.1 |
| `html-demo/index.html`・各ページのタイトル | 名称を `make-you-chic-ui` に変えた | FR4.9 |
| `html-demo/components/icon-demo.html` | アイコン 24 種を、レジストリの順に並べた | FR4.2 |
| `html-demo/components/basic-input-demo.html` | Button に ghost、sm/md/lg、loading、disabled を加えた | FR4.6 |
| `html-demo/components/feedback-demo.html` | Alert と Toast に 4 バリアントを加えた。Alert にはタイトル・アイコン・閉じるボタン・アクションもある | FR4.7・FR4.8 |
| `html-demo/components/nav-layout-demo.html` | 下の表のとおり | FR4.3・FR4.4 |
| `html-demo/components/table-demo.html`・`patterns/list-view.html` | 行選択(全選択と一部選択の表示を含む)、列幅を調整するハンドル、行の開閉と詳細、chevron のソートアイコンを加えた | FR4.5 |
| `html-demo/components/theme-demo.html` | primary ボタンを置いた。green・orange ブランドで文字の色を確かめるため | FR4.1 |
| `html-demo/patterns/detail-view.html` | Badge の文字色をトークンにした | FR4.1 |

`docs/integration-guide.md` のそのほかの変更:

- 名称を `make-you-chic-ui` に統一し、前提に Node 22.22.2 以上を書いた。
- 型 50 個の名前を挙げた。
- `className`/`style` を受け付けるかどうかと、それが付く要素を表にした。
- 新しい節「UI文言の上書き」と「使えるアイコン」を作った。
- テーマの節に、localStorage のキーと `data-*` 属性を書き足した。

`nav-layout-demo.html` の変更:

- Dropdown: 押せない項目と、説明文の付いた項目を加えた。
- サイドバー: 見出しと 3 階層の入れ子、開閉ボタンを加えた。現在地の印は、開いた状態と畳んだ状態の両方で表示する。アイコンは SVG にした。
- Topbar: `logo`・`topbarStart`・`topbarEnd` の位置に例を置いた。ユーザーメニューは Avatar にした。

## 判断したこと

- **ガイドの使用例の誤りを 2 つ直した。**
  - `finalFocusRef` の例は Dropdown のトリガーに `ref` を付けていた。しかし Dropdown と Tooltip はトリガーの `ref` を置き換えるので、この ref に値が入ることはない(React 19.3.1 で確認)。例を見出し要素(`tabIndex={-1}`)に向けるよう直し、トリガーの `ref` とハンドラが置き換わることを注意書きに加えた。
  - `navSections` の例は、`href` のないまとまりに `current` を付けていたため、サイドバーを開いた状態では印が出なかった。`current` を末端のリンクに付け直し、印は `href` のある項目にだけ出ることを書いた。
- **html-demo の CSS で、デモだけの工夫をした。** どれも CSS のコメントにデモ専用であることを書いた。
  - アイコンの線の設定(stroke)は、SVG の各図形ではなく `.mycui-icon` の CSS にまとめた。形は React 版と同じ。
  - Dropdown のメニューは、トリガーの下に CSS で配置した(React 版は位置を計算している)。
  - 畳んだサイドバーは、もう 1 つの `<nav>` を JS で出し入れして表現した。
- **クラス名を合わせた。** React 版にない `mycui-tooltip-wrap` を `demo-tooltip-anchor` に改名した。これで html-demo の `mycui-*` クラスは、すべて React 版に実在する。

## テストと検証(作業前 → 作業後)

| 確認 | 作業前 | 作業後 |
|---|---|---|
| format:check・lint・lint:css | エラー 0 件 | エラー 0 件 |
| テスト | 291 件 + 17 件、すべて成功 | 291 件 + 17 件、すべて成功 |
| ライブラリと sample-app のビルド | 成功 | 成功 |
| README・docs の相対リンク | — | 5 件、すべて実在する |
| `obsolete` への言及 | なし | なし |
| 「Web UI デザインシステム」の表記 | 3 か所 | 0 か所 |
| 要件 ID | 18 個 | 同じ 18 個 |
| `packages/` の変更 | — | `index.ts` と `useTheme.ts` のコメント行だけ |

html-demo は、jsdom で全ページを読み込んで確かめた。

- スクリプトのエラーはなく、id の重複もない。`getElementById` で探す要素はすべて存在する。
- クリックの動作(選択、開閉、ソート、サイドバーと入れ子の開閉、Dropdown、Toast、Alert を閉じる)も確かめた。

実行していない確認: html-demo を実際のブラウザで開いて見た目を確かめることは、まだしていない。green・orange ブランドでの primary ボタンの文字色も含め、ビルドとテストのステージで行う。

## 計画からの変更

- なし。新しいテストファイルは、計画どおり作っていない。

## 既知の制限

- table-demo の列幅のハンドルは、カーソルの形だけを変える。JS を最小にするため、ドラッグの処理は入れていない。
- 対象外にしたもの(要件定義のとおり): Checkbox・Switch・Radio の独自の見た目、Select の chevron、FormField の helperText と disabled、Avatar の画像、Badge の success とドット、Modal のサイズと閉じるボタンのアイコン、Tooltip の向き、Tabs の切り替え、画面パターンのページングと行ごとの操作。
