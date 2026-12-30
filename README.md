# make-you-chic-ui

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js 22.22.2+ | 24.15+ | 26+](https://img.shields.io/badge/Node.js-22.22.2%2B%20%7C%2024.15%2B%20%7C%2026%2B-417e38?logo=nodedotjs&logoColor=white)](#セットアップ)

他プロジェクト(MasterMeister等)でWEB UIの部品として再利用できる、React + TypeScript製のデザインシステムです。

> **本リポジトリの位置づけ**: 検証・サンプル用のプロトタイプです。将来的な本番リポジトリへの移植を前提としており、npm registryへの発行は行っていません。他プロジェクトへの組み込み手順は[docs/integration-guide.md](docs/integration-guide.md)を参照してください。詳しい要件は[docs/requirements.md](docs/requirements.md)にまとまっています。

## 特徴

- **コンポーネント一式**: Button / FormField・TextInput・Textarea・Select・Checkbox・Switch・RadioGroup / Table / Modal / Toast / Avatar / Tabs / Dropdown / Badge / Icon / Tooltip / Card / Alert / AppShell(Sidebar+Topbar+Contentのレイアウトシェル)
  - **Table**: 並べ替え・ページ送りに加え、行の選択(全選択を含む)、セルのその場編集(編集部品の差し替えも可能)、行の開閉による詳細の表示、列幅のドラッグ調整
  - **AppShell**: 見出し付きのN階層のサイドバーメニュー(開閉・現在地の印)、折り畳み状態の保存、Topbarの拡張ポイント(`logo`/`topbarStart`/`topbarEnd`)
  - **Modal / Dropdown / Alert / Toast**: Modalのサイズ・`alertdialog`・フォーカスの戻し先の指定、Dropdownの押せない項目・説明文・リンク項目、Alert・Toastの4バリアント
  - **Icon**: 24種のSVGアイコンを同梱
- **UI文言の上書き**: Table・AppShell・Modal・Alertが持つ既定の日本語の文言(ページ送り・読み上げ用の名前など)を、propsですべて差し替え可能
- **画面パターンの参考実装**: List View・Detail View・編集Modal・削除確認(`packages/sample-app/src/screen-patterns/`、配布パッケージには含まれません)
- **テーマ機能4軸**: ライト/ダーク、ブランドカラー(blue/green/purple/orange)、フォント(ゴシック/明朝)、文字サイズ(sm/md/lg)を`data-*`属性とセマンティックトークン層のみで切り替え
- **デザイントークン**: プリミティブ/セマンティックの2層構造のCSS変数
- **Vanilla CSS**: コンポーネントごとに`.css`ファイルを分割(CSS Modules・CSS-in-JSは不使用)
- **アクセシビリティ**: 単体テストに加え、axeによる自動アクセシビリティテストを実施
- **Webフォントの自己ホスティング**: Noto Sans JP / Noto Serif JPを`@fontsource`経由でセルフホスティング(CDN非依存)
- **Node.js不要のHTML版デモ**(`html-demo/`): ブラウザで直接開いてデザインを確認できる静的デモページ

## ディレクトリ構成

npm workspacesによるモノレポ構成です。

```
packages/
  make-you-chic-ui/    デザインシステム本体(React + TypeScript、npm distの元)
    src/
      components/       各UIコンポーネント
      theme/            テーマ状態管理(ThemeProvider / useTheme)
      utils/            共通ユーティリティ
      index.ts          単一バレルエクスポート
    dist/               `npm run build`のビルド成果物(ESM/CJS/CSS/型定義)
  sample-app/          動作確認用サンプルアプリ(配布パッケージには含まれない、"make-you-chic-ui"をworkspace参照)
    src/
      pages/            ログイン・コンポーネントカタログ・ユーザー管理(一覧/詳細)・テーマ設定の各ページ
      screen-patterns/  List/Detail View等の画面パターン参考実装
html-demo/             Node.js不要のHTML+CSS静的デモ(配布パッケージには含まれない)
docs/                  要件・組み込みガイド・利用側向けSkill等のドキュメント
```

## セットアップ

Node.js 22.22.2以上(22系は22.22.2以上、24系は24.15.0以上、または26以上)が必要です。テスト・lintに使う開発ツールがこのバージョンを要求します。

```bash
npm install
```

## 開発

```bash
npm run dev            # サンプルアプリ(packages/sample-app/)を開発サーバーで起動
```

サンプルアプリでは、次の画面でデザインシステムの動きを確かめられます。画面の切り替えはreact-routerによるURLベースです。

- **ログイン**(`/login`): AppShellの外に置いた、独自のレイアウトの画面です。認証は行わず、メールアドレスとパスワードを入力するとカタログへ進みます。
- **コンポーネントカタログ**(`/catalog`): 主なコンポーネントの代表的なバリエーションの一覧です。
- **ユーザー管理**(`/users`、`/users/:id`): サンプルデータを使って、一覧・詳細・編集Modal・削除確認を一連の操作として試せます。
- **テーマ設定**(`/theme`): テーマの4軸を切り替えるパネルです。

ログイン以外の画面は、AppShellのSidebarから行き来できます。

## ビルド

```bash
npm run build           # デザインシステム本体を packages/make-you-chic-ui/dist/ にビルド(ESM/CJS/CSS/.d.ts)
npm run sample-app:build # サンプルアプリを packages/sample-app/dist/ にビルド
```

## テスト・静的検証

```bash
npm test                 # 単体テスト(各パッケージのvitestをworkspaces経由で実行、アクセシビリティテスト含む)
npm run lint              # oxlint + eslint(packages/ 配下のコード。html-demo/ は対象外)
npm run lint:css          # stylelint(packages/make-you-chic-ui/src/ html-demo/ packages/sample-app/)
npm run format:check      # prettierフォーマットチェック
npm run format            # prettierフォーマット適用
```

各パッケージ単体でwatchモードのテストを実行する場合は`npm run test:watch -w make-you-chic-ui`のように`-w`(workspace)フラグを指定してください。

## 使い方(他プロジェクトへの組み込み)

```tsx
import { Button, ThemeProvider } from 'make-you-chic-ui'
import 'make-you-chic-ui/style.css'

function App() {
  return (
    <ThemeProvider>
      <Button variant="primary">保存</Button>
    </ThemeProvider>
  )
}
```

インストール手順(git submodule / `npm pack`)、必須Provider、テーマ設定、スタイルカスタマイズの指針など詳細は[docs/integration-guide.md](docs/integration-guide.md)を参照してください。

## ライセンス

[Apache License 2.0](LICENSE)
