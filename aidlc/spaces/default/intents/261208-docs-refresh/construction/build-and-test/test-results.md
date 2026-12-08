# テスト結果 — ドキュメント最新化

実行日: 2026-12-09。環境: macOS、ワークスペースのルート(コミット 043a67f の時点)。

## ビルド

| コマンド | 終了コード | 結果 |
|---|---|---|
| `npm run build` | 0 | 成功 |
| `npm run sample-app:build` | 0 | 成功 |

## テスト(`unit-test-instructions.md` のコマンドを各 1 回実行)

| コマンド | 終了コード | ファイル | 合計 | 成功 | 失敗 |
|---|---|---|---|---|---|
| `npm run test -w make-you-chic-ui` | 0 | 26 | 291 | 291 | 0 |
| `npm run test -w sample-app` | 0 | 4 | 17 | 17 | 0 |

テストは jsdom(DOM エミュレータ)で実行した。テストの件数と結果は、作業前と同じ。

## 要件ごとの確認

| 要件 | 方法 | 結果 |
|---|---|---|
| NFR3 | `npm run format:check`・`npm run lint`・`npm run lint:css` | 3 つともエラー 0 件 |
| NFR2・FR5 | `git diff 140f499 --stat -- packages` | 変更は 2 ファイル(`src/index.ts`・`src/theme/useTheme.ts`)だけで、どちらもコメント行のみ |
| NFR4 | `grep -rn obsolete README.md docs html-demo` | 該当なし |
| NFR4 | README・docs の相対リンクを、それぞれファイルの存在で確認した | 5 件すべて実在する |
| FR4.1 | React 版と html-demo の `semantic.css` のトークン名を比較した | 差 0 件 |
| FR4.2 | `icon-demo.html` の SVG の数と、`registry.ts` の登録数を比較した | どちらも 24 |
| FR4.9 | `grep -rn "Web UI デザインシステム" README.md docs html-demo` | 該当なし |
| FR1.4・FR2・NFR1 | コード生成の Step 10 と Step 18 の照合結果(`code-summary.md`) | ID は変わらない。ガイドの props 名は、すべてソースに実在する |

## ブラウザでの確認(FR4 共通)

html-demo をローカルで配信し(`http://127.0.0.1:8765`)、Chrome で各ページを開いて、見た目と操作を確かめた。

| ページ | 確かめた内容 | 結果 |
|---|---|---|
| `components/nav-layout-demo.html` | サイドバーの見出しと入れ子、開閉ボタン、現在地の印(開いた状態と畳んだ状態)、SVG アイコン、Topbar の logo・拡張ポイント・Avatar。Dropdown の押せない項目と説明文 | 表示も操作も問題なし |
| `components/table-demo.html` | 並べ替え(chevron の向き)、行選択と選択件数の表示、行の開閉と詳細の表示 | 表示も操作も問題なし |
| `components/feedback-demo.html` | Alert の 4 バリアント(タイトル、アイコン、閉じるボタン、アクション)、Toast を出すボタン | 表示に問題なし |
| `components/basic-input-demo.html` | Button の primary・secondary・danger・ghost の各バリエーション | 表示に問題なし |
| `components/icon-demo.html` | 24 種のアイコンが名前とともに並ぶこと | 表示に問題なし |
| `components/theme-demo.html` | 下の 3 点 | 表示に問題なし |
| `patterns/list-view.html`・`patterns/detail-view.html`・`index.html` | 名称が make-you-chic-ui になっていること、Table と Badge の見た目 | 表示に問題なし |

`theme-demo.html` で確かめた 3 点:

- green ブランドで、primary ボタンの文字が濃い色になる(コントラストの修正)。
- orange ブランドとダークテーマで、primary ボタンの文字色が `rgb(17, 24, 39)` になる(計算値で確認)。
- blue ブランドでは、文字が白のまま。

ブラウザのコンソールに、エラーや例外は出なかった。

## 失敗

なし。

## Target Verification Matrix

`build-and-test-summary.md` を参照。
