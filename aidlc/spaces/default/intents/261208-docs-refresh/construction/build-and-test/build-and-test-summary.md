# ビルドとテストのまとめ — ドキュメント最新化

## 全体の状況

- **ビルド**: ライブラリと sample-app の両方が成功した。
- **テスト**: 308 件すべて成功(291 件 + 17 件)。作業前と同じ。
- **静的検査**: format:check・lint・lint:css のいずれもエラー 0 件。
- **コードの動作**: `packages/` の変更は、コメント 2 か所だけ。
- **HTML 版デモ**: 実際のブラウザ(Chrome)で全ページを開き、見た目と主な操作を確かめた。コンソールにエラーは出なかった。

## 作ったテスト手順

- テストの方針が Minimal なので、追加のテスト手順書(結合・性能・セキュリティ)は作っていない。
- コード生成で作った `unit-test-instructions.md` のコマンドと、ブラウザでの目視の確認を使った。

## カバレッジ

- 閾値は設定されていない(express スコープ、Minimal)。
- コードの動作は変えていないので、既存のテスト 308 件がすべて通ることを回帰の基準とした。

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| NFR1 | requirements.md#非機能要件 | ドキュメントの props 名・型・既定値が公開 API と一致する | ガイドの props 名はすべてソースに実在する。使用例の誤り 2 件(finalFocusRef、navSections)を直した | code-summary.md(Step 10・Step 18 の照合) | build-and-test | Met |
| NFR2 | requirements.md#非機能要件 | packages の変更はコメント 2 か所だけで、テストとビルドが成功する | 2 ファイルのコメント行だけ。テスト 308 件すべて成功、両ビルド成功 | `git diff 140f499 --stat -- packages`、test-results.md | build-and-test | Met |
| NFR3 | requirements.md#非機能要件 | format:check・lint・lint:css がエラー 0 件 | 3 つとも 0 件 | test-results.md | build-and-test | Met |
| NFR4 | requirements.md#非機能要件 | 相対リンクがすべて実在し、`.obsolete` を参照しない | リンク 5 件すべて実在する。`obsolete` の参照は 0 件 | test-results.md | build-and-test | Met |
| NFR5 | requirements.md#非機能要件 | 日本語・です・ます調で書かれている | ガイド・要件・README を変更した箇所は日本語のです・ます調 | docs/integration-guide.md | build-and-test | Met |
| FR4-visual | requirements.md#FR4 | html-demo の追加分がブラウザで確認できる | Chrome で全ページの表示と主な操作を確認し、green/orange のボタン文字色も確かめた | test-results.md「ブラウザでの確認」 | build-and-test | Met |
| TC-CI | code-generation-plan.md#Testing Contract | CI での実行 | — | — | — | N/A(この計画には CI Pipeline のステージがない) |

## 準備の状況

- **ビルド**: 準備完了。
- **テスト**: 準備完了。
- **デプロイ**: 準備完了。パッケージは private で、公開の手順はない。

## 既知の制限と残っていること

- table-demo の列幅のハンドルは、カーソルの形が変わるだけで、ドラッグはできない(JS を最小にするため)。
- HTML 版デモでは、要件定義で対象外とした見た目の差が残っている。具体的には、入力部品の独自の見た目、Tooltip の向き、Tabs の切り替えなど。
- `package.json` の `engines` は追加していない(Q4 = A)。
