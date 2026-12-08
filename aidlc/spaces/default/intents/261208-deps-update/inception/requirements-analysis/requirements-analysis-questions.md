# 要件定義の質問 — 依存ライブラリ最新化

依頼: 「依存ライブラリ最新化」

2026-12-09 時点で `npm outdated` と `npm audit` を実行した結果は次のとおりです。

- **範囲内(minor / patch)で新しい版があるもの**: @fontsource/noto-sans-jp・noto-serif-jp 5.3.2、@testing-library/user-event 14.6.14、@types/node 26.6.11、@types/react 19.3.3、@typescript-eslint/parser 8.75.0、@vitejs/plugin-react 6.3.1、eslint 10.16.0、fast-check 4.11.0、oxlint 1.97.0、prettier 3.10.2、react-router 8.5.3、vite 8.4.2、vitest 5.1.2
- **メジャー更新があるもの**: @testing-library/jest-dom 8.0.0、jsdom 31.0.1、stylelint 18.2.0、stylelint-config-standard 41.1.0、typescript 7.0.2
- **`npm audit`**: 2 件
  - cross-spawn 7.0.0〜7.1.0(critical)
  - minimatch 7.4.0〜11.0.7(high)。いま override で 11.0.3 に固定しているため該当しています。最新は 11.0.11 です。

## Q1. [開発者] メジャー更新をどこまで含めるか

@testing-library/jest-dom 8、jsdom 31、stylelint 18、stylelint-config-standard 41 はメジャー更新です。破壊的な変更が入っている可能性があります。TypeScript 7 は Q2 で別に聞きます。

A. 4 つともこの作業で更新する(壊れた箇所はこの作業の中で直す)
B. minor / patch の更新だけにして、メジャー更新は見送る
C. 4 つとも試す。テスト・lint・ビルドを壊さずに済まないものだけを見送る
X. Other (please specify)

[Answer]: A

## Q2. [開発者] TypeScript 7 をどう扱うか

最新の @typescript-eslint/parser 8.75.0 も、peer 指定は `typescript >=4.8.4 <6.1.0` のままです。そのため、TypeScript 7.0.2 にすると parser が実行時に拒否します。

A. `^6.0.3` に据え置く(据え置く理由を記録する)
B. parser を外す、または別の構成に変えてでも TypeScript 7 に上げる
X. Other (please specify)

[Answer]: A

## Q3. [開発者] minimatch の override をどうするか

いまの override `^11.0.3` は、もともと脆弱性対策として入れたものです。それなのに、いまは逆に high の脆弱性に該当する版(11.0.3)に固定してしまっています。上流の要求を見ると、最新の eslint は `^11.0.5`、@typescript-eslint/typescript-estree は `^11.0.1` で、どちらも 11 系に追従済みです。

A. override を削除し、上流の指定どおりに解決させる(11.0.11 になる見込み。`npm ls minimatch` と `npm audit` で確認する)
B. override を残し、`^11.0.11` に引き上げる
X. Other (please specify)

[Answer]: A

## Q4. [開発者] lint / format の除外設定の修正をこの作業に含めるか

`.prettierignore`・`eslint.config.js`・`.oxlintrc.json` の除外設定に、AI-DLC の移行で増えた `.claude/`・`aidlc/`・`.obsolete/` が入っていません。そのため、`npm run lint` や `format:check` がこれらのファイルまで調べてしまい、失敗している可能性があります。依存を更新した後の確認(lint・format が通ること)に直接響く点です。

A. この作業に含め、3 ディレクトリを除外設定に加える
B. この作業には含めない(更新前に一度実行して、その結果を比べる基準にする)
X. Other (please specify)

[Answer]: A
