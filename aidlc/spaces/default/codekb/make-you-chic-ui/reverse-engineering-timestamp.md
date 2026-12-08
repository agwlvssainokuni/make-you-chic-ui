# Reverse Engineering Timestamp

## Run Record

- Date: 2026-12-09
- Commit: 496fccb26b6b9a3b3678ed92bae745f800de6623
- 実施内容: インテント「ドキュメントの最新化」(docs-refresh)のためのリポジトリ全体(`./`)のフルリスキャン。9 ファイルをすべて置き換え、範囲は今回のスキャンだけから記録した。公開 API(`packages/make-you-chic-ui/src/index.ts` の全エクスポートと全 props)、docs、html-demo の各ページを重点的に読んだ。`node_modules/`・`dist/`・`coverage/` などのビルド出力・依存、および AI-DLC 自身の `.claude/`・`aidlc/` は開いていない。`.idea/` は概観のみ。テスト・ビルド・lint は実行せず、deps-update の Build and Test の記録を引用した。

## Scope of Analysis

```yaml
scope_version: 1
kind: full
intent: docs-refresh
fingerprint: 335807f2953d56332774213e07c771e6f4f50536
analyzed:
  paths:
    - ./
  components:
    - make-you-chic-ui
    - sample-app
    - screen-patterns
    - html-demo
    - docs
    - theme
    - utils
    - Icon
    - Button
    - FormField
    - TextInput
    - Textarea
    - Select
    - Checkbox
    - Switch
    - RadioGroup
    - Avatar
    - Badge
    - Card
    - Modal
    - Toast
    - Alert
    - Tooltip
    - Tabs
    - Dropdown
    - AppShell
    - Table
shallow:
  paths:
    - .idea/
```
