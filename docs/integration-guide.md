# 組み込みガイド — make-you-chic-ui

このガイドは、他プロジェクト(MasterMeister等)でこのデザインシステム(パッケージ名`make-you-chic-ui`)をWEB UIの部品として利用する際の手順をまとめたものです。

> **本リポジトリの位置づけ**: 本プロジェクトは検証・サンプル用のプロトタイプです(`docs/requirements.md`参照)。本番プロジェクトへの移植を前提としており、npm registryへの発行は行っていません。ライセンスはリポジトリ直下の`LICENSE`(Apache License 2.0)に従います。

## 1. インストール・セットアップ

### 前提となる環境

- **Node.js**: 22.22.2以上(22系は22.22.2以上、24系は24.15.0以上、または26以上)。本リポジトリで`npm install`・`npm run build`を実行するときに必要です(テスト・lintに使う開発ツールがこのバージョンを要求します)。
- **React**: 利用側プロジェクトに`react` / `react-dom`の19系が必要です(後述の「必須の依存ライブラリ」を参照)。

npm発行は行っていないため、本リポジトリを利用側プロジェクトの依存として直接参照する形になります。将来npm registryへ発行する場合は、以下のようなコマンドに置き換わります。

```bash
npm install make-you-chic-ui
```

**`src/`をコピーする方式は推奨しません**。`dist/`のビルド成果物(ESM/CJS/CSS/型定義一式)を利用側プロジェクトが素通しで消費できるようにするのがこのパッケージ構成の前提であり、`src/`にはテストファイル(`*.test.tsx`)等の非公開ファイルも含まれます。コピーすると、利用側で本リポジトリと同じビルド設定(Vite libraryモード・`vite-plugin-dts`・TypeScript設定)を再構築しない限りコンパイルできず、将来の更新も手動diff/マージが必要になります。

### 手順A: git submodule + ローカルpackage参照(推奨)

本リポジトリはnpm workspacesのモノレポ構成です(ワークスペースルートは非公開、実際に配布するパッケージは`packages/make-you-chic-ui/`)。`npm install`はワークスペースルートで実行しますが、利用側プロジェクトが依存として参照するのは`packages/make-you-chic-ui`サブディレクトリである点に注意してください。

```bash
# 1. 利用側プロジェクトのルートでsubmoduleとして取り込む
git submodule add <このリポジトリのURL> vendor/make-you-chic-ui
cd vendor/make-you-chic-ui
npm install      # workspaces全体の依存解決(ルートで実行)
npm run build    # packages/make-you-chic-ui/dist/ に ESM/CJS/CSS/.d.ts 一式を生成
cd ../..

# 2. 利用側プロジェクトの依存として追加(package.jsonのdependenciesに
#    "make-you-chic-ui": "file:vendor/make-you-chic-ui/packages/make-you-chic-ui" が追記される)
npm install ./vendor/make-you-chic-ui/packages/make-you-chic-ui
```

以降、`import { Button } from 'make-you-chic-ui'`のように、パッケージ名でそのままimportできます。

**更新時の手順**:

```bash
cd vendor/make-you-chic-ui
git pull origin main
npm install
npm run build
cd ../..
npm install   # file: 参照を再解決させ、更新後のdist/を反映させる
```

`npm install`のfile:参照がnode_modules配下にsymlink/コピーどちらとして配置されるかはnpmのバージョンに依存するため、`dist/`再ビルド後は必ず利用側で`npm install`を再実行し、反映されたことを確認してください。

### 手順B: npm pack によるtarball参照

git submoduleを使いたくない場合は、ビルド成果物をtarball化して参照する方法もあります。

```bash
# このリポジトリのワークスペースルートで
npm run build
npm pack -w make-you-chic-ui   # make-you-chic-ui-0.0.0.tgz を生成

# 利用側プロジェクトで
npm install /path/to/make-you-chic-ui-0.0.0.tgz
```

こちらは更新のたびに`npm pack`をやり直し、利用側で`npm install`し直す必要があります。submoduleより追跡は手間ですが、利用側リポジトリにgit submoduleを持ち込みたくない場合の選択肢です。

`npm run build`は`dist/`に型定義(`.d.ts`、`package.json`の`types`フィールドが指す`dist/index.d.ts`から各コンポーネントの型を再export)も出力します。利用側では追加設定なしでTypeScriptの型補完・型チェックが効きます。

### 必須の依存ライブラリ

本パッケージは`react`(`^19.0.0`) / `react-dom`(`^19.0.0`)を`peerDependencies`として要求します。利用側プロジェクトが既に保持しているReact/ReactDOMをそのまま利用する構成のため、利用側のpackage.jsonにこの2つを対応バージョンで用意してください(`ThemeProvider`等はContext/hooksベースで実装されているため、Reactが二重にインストールされるとフックエラーやContextの不整合が発生します)。手順A/Bいずれの方法でインストールした場合も、npmがpeerDependenciesの充足を検証します(バージョン不一致時は警告またはエラーになります)。

> **注記(手順A + Viteの場合)**: 手順Aの`file:`参照はnode_modules配下にsymlinkとして配置されるため、Viteはimport元の実体パス(`vendor/make-you-chic-ui/packages/make-you-chic-ui/`)を起点にモジュール解決を行うことがあります。この場合、peerDependenciesを満たすために利用側へ用意したreact/react-domではなく、本パッケージ自身のビルド/テスト用`devDependencies`のreact/react-dom(`vendor/make-you-chic-ui/node_modules/react`)を誤って解決し、Reactが二重にロードされてフックエラーになることがあります。Viteの`resolve.dedupe`で利用側のreact/react-dom解決に強制的に一本化してください。
>
> ```ts
> // vite.config.ts
> export default defineConfig({
>   resolve: {
>     dedupe: ['react', 'react-dom'],
>   },
> })
> ```

### 必須のセットアップ

アプリケーションのルート(エントリポイント)で、以下の3つのProviderを組み合わせて配置してください。いずれも省略可能です(省略した場合の挙動は各コンポーネントのfail-soft設計により、開発時の警告のみでクラッシュはしません)。

```tsx
import { ThemeProvider, ToastProvider, ModalStackProvider } from 'make-you-chic-ui'
import 'make-you-chic-ui/style.css' // ビルド成果物のCSS(トークン・セマンティックトークン)。package.jsonのexportsで公開されたサブパス

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ModalStackProvider>{/* アプリケーション本体 */}</ModalStackProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
```

- `ThemeProvider`: テーマ4軸(dark/light、ブランド、フォント、文字サイズ)の状態管理・永続化(省略時はCSSのデフォルト値が適用されるのみで、切り替えUIとの連携ができなくなります)
- `ToastProvider`: `useToast()`によるトースト通知機能に必要です
- `ModalStackProvider`: 複数の`Modal`を同時に開く場合のスタック管理・背景の`inert`制御に必要です(単一の`Modal`のみを使う場合は省略可能)

### Webフォント(自己ホスティング)の追加セットアップ

デザインシステム自体はNoto Sans JP / Noto Serif JPのフォント本体を同梱・importしません(1ウェイトあたり約1MBあり、コンポーネントCSSと同じバンドルに含めるとサイズが膨れ上がるため)。本パッケージの`dependencies`にも含まれていないため、利用側プロジェクトの`package.json`に`@fontsource/noto-sans-jp` / `@fontsource/noto-serif-jp`を明示的に追加してください(実際にimportするパッケージは利用側が自身の依存として宣言する、という方針です)。

```bash
npm install @fontsource/noto-sans-jp @fontsource/noto-serif-jp
```

追加後、利用側プロジェクトのエントリポイントで直接importしてください(NFR7: UIは日本語のみが対象のため`japanese`サブセットのみで十分です)。

```tsx
import '@fontsource/noto-sans-jp/japanese-400.css'
import '@fontsource/noto-sans-jp/japanese-500.css'
import '@fontsource/noto-sans-jp/japanese-600.css'
import '@fontsource/noto-sans-jp/japanese-700.css'
import '@fontsource/noto-serif-jp/japanese-400.css'
import '@fontsource/noto-serif-jp/japanese-500.css'
import '@fontsource/noto-serif-jp/japanese-600.css'
import '@fontsource/noto-serif-jp/japanese-700.css'
```

`@fontsource`はGoogle FontsのフォントをOFL(SIL Open Font License 1.1)のもとnpmパッケージとして再配布したもので、CDNへのランタイム依存なしに自己ホスティングできます(ライセンス全文もパッケージに同梱されています)。上記のimportを省略した場合はシステムフォント(`--font-family-sans-raw`/`--font-family-serif-raw`のフォールバック)で表示されます。`packages/sample-app/src/main.tsx`が実装例です。

## 2. コンポーネントのimportと基本的な使い方

すべてのコンポーネントは単一のバレルエクスポートから利用できます。

```tsx
import { Button, FormField, TextInput, Table, AppShell } from 'make-you-chic-ui'
```

以降の節では、コンポーネントごとに使い方の例と主なpropsを示します。表の「既定」欄の「—」は既定値なし、「必須」は省略できないpropを表します。props名・型は`make-you-chic-ui`が公開する型定義(`ButtonProps`等)と同じです。

### Button

| prop      | 型                                                | 既定        | 説明                                                                                                                |
| --------- | ------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `variant` | `'primary' \| 'secondary' \| 'danger' \| 'ghost'` | `'primary'` | 見た目の種類                                                                                                        |
| `size`    | `'sm' \| 'md' \| 'lg'`                            | `'md'`      | 大きさ                                                                                                              |
| `loading` | `boolean`                                         | `false`     | スピナーを表示し、クリックを無視します                                                                              |
| その他    | `<button>`のHTML属性                              | —           | `disabled`・`onClick`・`type`等は`<button>`にそのまま渡ります。`type`の既定は`'button'`です(`submit`ではありません) |

```tsx
<Button variant="primary" size="md" onClick={() => console.log('clicked')}>
  保存
</Button>

<Button variant="primary" loading={saving} onClick={handleSave}>
  保存
</Button>
```

`loading`中のボタンは`disabled`にはせず、`aria-disabled="true"`と`aria-busy="true"`を付けてクリックを無視します。ブラウザによっては、フォーカスのある要素が`disabled`になるとフォーカスが外れるため、保存処理中にキーボード操作の位置が失われないようにしています。`ref`は`<button>`に渡ります。

### FormFieldと入力コンポーネント(TextInput / Textarea / Select / Checkbox / Switch)

`FormField`は入力コンポーネント1つを包み、ラベル・補助テキスト・エラー文言を付けます。中の入力コンポーネントには、`id`(`<label htmlFor>`との紐付け)・`aria-describedby`(補助テキストまたはエラー文言)・`aria-invalid`が自動で付きます。

```tsx
<FormField label="名前" required error={errors.name} helperText="姓と名の間は空白で区切ります">
  <TextInput value={name} onChange={setName} />
</FormField>
```

| prop (`FormField`) | 型          | 既定 | 説明                                                                           |
| ------------------ | ----------- | ---- | ------------------------------------------------------------------------------ |
| `label`            | `string`    | 必須 | ラベル文言                                                                     |
| `error`            | `string`    | —    | エラー文言。指定するとエラー状態になり、文言は`role="alert"`で読み上げられます |
| `helperText`       | `string`    | —    | 補助テキスト。`error`がないときだけ表示されます                                |
| `required`         | `boolean`   | —    | 必須マーク`*`を表示します(見た目のみで、入力値の検証は行いません)              |
| `children`         | `ReactNode` | 必須 | 入力コンポーネント1つ                                                          |

入力コンポーネントは、イベントではなく**値そのもの**を`onChange`に渡します。`value`(`checked`)を渡すと制御コンポーネント、渡さなければ`defaultValue`(`defaultChecked`)を初期値とする非制御コンポーネントになります。いずれも`forwardRef`に対応し、`ref`は中の`<input>` / `<textarea>` / `<select>`に渡ります。

| コンポーネント | 値のprops                                                                                             | 固有のprops                                                                         | 備考                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `TextInput`    | `value?: string`、`defaultValue?: string`(既定`''`)、`onChange?: (value: string) => void`             | —                                                                                   | 1行入力。`type`の既定は`'text'`                               |
| `Textarea`     | 同上                                                                                                  | `rows?: number`(既定`3`)                                                            | 複数行入力。縦方向にリサイズできます                          |
| `Select`       | 同上                                                                                                  | `options: SelectOption[]`(必須。`SelectOption`は`{ label: string; value: string }`) | ネイティブの`<select>`に、chevronのアイコンを重ねて表示します |
| `Checkbox`     | `checked?: boolean`、`defaultChecked?: boolean`(既定`false`)、`onChange?: (checked: boolean) => void` | `label?: string`                                                                    | `label`は、`FormField`を使わずに横に並べる簡易ラベルです      |
| `Switch`       | 同上                                                                                                  | `label?: string`                                                                    | `<input type="checkbox" role="switch">`として描画します       |

```tsx
<FormField label="種別">
  <Select
    options={[
      { label: '一般', value: 'general' },
      { label: '管理者', value: 'admin' },
    ]}
    value={kind}
    onChange={setKind}
  />
</FormField>

<FormField label="備考" helperText="200文字以内">
  <Textarea value={note} onChange={setNote} rows={5} />
</FormField>

<Checkbox label="利用規約に同意する" checked={agreed} onChange={setAgreed} />
<Switch label="通知を受け取る" defaultChecked onChange={(checked) => saveSetting(checked)} />
```

### RadioGroup / Radio

`RadioGroup`は、選択肢を配列(`options`)で受け取って、ラジオボタンの組を描画します。

| prop           | 型                        | 既定 | 説明                                                                             |
| -------------- | ------------------------- | ---- | -------------------------------------------------------------------------------- |
| `name`         | `string`                  | 必須 | 各ラジオの`name`(ブラウザ標準の矢印キーでの移動に使われます)                     |
| `options`      | `RadioGroupOption[]`      | 必須 | 選択肢。`RadioGroupOption`は`{ label: ReactNode; value: string; lang?: string }` |
| `value`        | `string`                  | —    | 指定すると制御コンポーネント                                                     |
| `defaultValue` | `string`                  | `''` | 非制御のときの初期値                                                             |
| `onChange`     | `(value: string) => void` | —    | 選ばれた選択肢の`value`を通知します                                              |
| `disabled`     | `boolean`                 | —    | すべての選択肢を押せなくします                                                   |
| `legend`       | `ReactNode`               | —    | 組の名前。指定すると`<fieldset>` + `<legend>`で描画します                        |

`legend`の有無で、使う場面を分けてください。

- **単独で使う場合**: `legend`を指定します。組の名前は`<fieldset>`/`<legend>`で読み上げられます。
- **`FormField`の中で使う場合**: `legend`は指定しません。`role="radiogroup"`の`<div>`で描画され、`FormField`の`label`・エラー文言と紐付きます。

選択肢の`lang`には、そのラベルの言語タグ(BCP 47)を指定できます。周りと異なる言語のラベル(例: 言語の選択肢で、各言語の名前をその言語で書く場合)を、スクリーンリーダーが正しい発音で読み上げられるようにするためのものです。

```tsx
<RadioGroup
  name="language"
  legend="表示言語"
  options={[
    { label: '日本語', value: 'ja' },
    { label: 'English', value: 'en', lang: 'en' },
  ]}
  value={language}
  onChange={setLanguage}
/>

<FormField label="優先度" error={errors.priority}>
  <RadioGroup
    name="priority"
    options={[
      { label: '高', value: 'high' },
      { label: '低', value: 'low' },
    ]}
    defaultValue="low"
  />
</FormField>
```

`Radio`は`RadioGroup`が内部で使う、ラジオボタン1つ分の部品です。`FormField`の中でラジオを1つだけ使う、まれな場合のために公開しています。`label: ReactNode`(必須)・`lang?: string`・`onChange?: (checked: boolean) => void`のほか、`name`・`value`・`checked`・`disabled`等の`<input type="radio">`の属性を受け取り、`ref`は`<input>`に渡ります。通常は`RadioGroup`を使ってください。

### Tableの例

`data`propには**現在ページの行のみ**を渡してください(大量データ・サーバーサイドページネーションに対応するため、ページの切り出しは呼び出し側で行う方式を採用しています)。

```tsx
<Table
  columns={[
    { key: 'name', header: '名前', sortable: true },
    { key: 'email', header: 'メールアドレス' },
  ]}
  data={currentPageRows}
  totalCount={totalRowCount}
  getRowId={(row) => row.id}
  page={page}
  pageSize={pageSize}
  onPageChange={setPage}
/>
```

### AppShellの例

`AppShell`はアプリケーション全体を包む最上位のレイアウトです。全画面は`children`(Contentスロット)に描画します。

```tsx
<AppShell
  navItems={[{ label: 'ダッシュボード', icon: 'menu', href: '/dashboard' }]}
  user={{ name: currentUser.name, avatarSrc: currentUser.avatarUrl }}
  userMenuItems={[{ label: 'ログアウト', onClick: handleLogout }]}
  topbarEnd={
    <Button variant="ghost" onClick={openNotifications}>
      <Icon name="bell" />
    </Button>
  }
>
  {/* List View / Detail View 等の画面 */}
</AppShell>
```

> **注記**: `AppShell`は通知アイコン等の既製品は持ちません(FR1)。ただし`logo`(Topbar左端、折り畳みボタンの左。未指定なら何も描画されず従来の見た目のまま)/`topbarStart`(Topbar左寄せ領域、折り畳みボタンの右)/`topbarEnd`(Topbar右寄せ領域、ユーザーメニューの手前)の3つの拡張ポイントに任意の`ReactNode`を渡せます。通知アイコン等が必要な場合は、`Badge`/`Icon`/`Button`を組み合わせて`topbarEnd`に渡してください。

#### サイドバーのN階層メニュー(`navSections`)

平らな一覧(`navItems`)の代わりに、見出しで束ねた入れ子のメニュー(`navSections`)を渡せます。両方指定した場合は`navSections`が優先されます(`navItems`のみを渡す従来の使い方はそのまま動作します)。

```tsx
<AppShell
  navSections={[
    {
      id: 'business',
      heading: '業務',
      items: [
        {
          id: 'users',
          label: '利用者の管理',
          icon: 'user',
          current: location.pathname.startsWith('/users'),
          children: [
            { id: 'users-list', label: '一覧', href: '/users' },
            { id: 'users-roles', label: 'ロール', href: '/users/roles' },
          ],
        },
      ],
    },
    {
      id: 'admin',
      heading: '管理',
      items: [{ id: 'admin-dsl', label: 'DSL', icon: 'edit', href: '/admin/dsl' }],
    },
  ]}
  navExpandedIds={expandedIds}
  onNavExpandedChange={setExpandedIds}
  navLabels={{ navigationLabel: 'Main navigation' }} // 言語切り替え時など、未指定の項目は既定の日本語文言のまま
  user={{ name: currentUser.name }}
>
  {/* ... */}
</AppShell>
```

- 各項目の`id`は`expandedIds`・Reactキーに使う安定識別子です(`href`は無くてもよいため必須)。深さの上限は設けていません。
- `current`は呼び出し側(ルーティング)が都度渡します。`aria-current="page"`に加え、色以外の表現(太字・左線)でも示されます。
- `href`の無い項目(「移れないまとまり」)は押せない文字として表示され、開閉ボタンだけが操作できます。
- `navExpandedIds`/`onNavExpandedChange`を省略すると、展開状態は内部で管理されます(画面遷移をまたいで保持したい場合や、現在地の祖先を自動展開したい場合は制御してください)。
- 畳んだ状態(アイコンのみ)では第1階層のアイコンだけが表示され、まとまりを選ぶとサイドバーが開いてそのまとまりが展開されます。畳んだ状態で、現在の項目が子孫にある1段目のまとまりには、開いた状態の`current`と同じ左線の印が付き、アクセシブルネームにも`SidebarLabels.containsCurrent`(既定: `` `${label}(現在のページを含む)` ``)が反映されます。
- トップバーの畳むボタン・ユーザーメニュートリガーの文言は`topbarLabels`(`AppShellProps`、`expandSidebar`/`collapseSidebar`/`userMenu(name)`)で渡せます。未指定の項目は`navLabels`と同じく既定の日本語文言のままです。

```tsx
<AppShell
  navSections={sections}
  topbarLabels={{
    expandSidebar: 'Expand sidebar',
    collapseSidebar: 'Collapse sidebar',
    userMenu: (name) => `${name}'s menu`,
  }}
  user={{ name: currentUser.name }}
>
  {/* ... */}
</AppShell>
```

**ログイン画面等、AppShellと異なるレイアウトが必要な画面がある場合**は、react-routerの「レイアウトルート」パターン(`path`なしの`<Route>`が`<Outlet/>`を描画し、ネストした子ルートだけがそのレイアウトを継承する)で分離してください。`packages/sample-app/src/App.tsx`の`AppShellLayout`/`LoginPage`が実装例です。

```tsx
<Routes>
  <Route path="/login" element={<LoginPage />} /> {/* AppShellの外 */}
  <Route element={<AppShellLayout />}>
    {/* ここに列挙したpathだけがAppShell配下になる */}
    <Route path="/dashboard" element={<DashboardPage />} />
  </Route>
</Routes>
```

### Dropdownの例

`MenuItem`の`disabled`で項目を押せない形にでき、`description`で理由等の説明文を項目の下に添えられます(説明文は`aria-describedby`で項目に結ばれます)。`disabled`な項目も矢印キーでのフォーカス移動の対象になります(WAI-ARIA メニューパターン準拠)。

```tsx
<Dropdown
  trigger={
    <Button variant="secondary" size="sm">
      操作
    </Button>
  }
  items={[
    { label: '管理者の印を外す', disabled: true, description: '自分自身の印は外せません' },
    { label: 'ロックを解除', onClick: openResetDialog },
  ]}
/>
```

一覧(`.mycui-dropdown-menu`)は既定で画面の幅から左右`var(--space-4)`ずつを引いた値を`max-width`とし、項目名が長い場合は折り返します。位置の計算(`computeFloatingPosition`、`Tooltip`と共通)も、反対側へのフリップ後になお画面からはみ出す場合は画面内へ詰め直すため、375px幅の狭い画面でも横スクロールは発生しません。既定の余白・上限を変えたい場合は`menuClassName`/`menuStyle`で一覧の要素に直接スタイルを足せます(アプリ側で内部のクラス名に頼った上書きをする必要はありません)。

```tsx
<Dropdown
  trigger={
    <Button variant="secondary" size="sm">
      作業ロール
    </Button>
  }
  items={roleItems}
  menuStyle={{ maxWidth: 320 }}
/>
```

### Modalの例(Dropdownから開く場合のフォーカス戻し)

`Modal`を閉じると、既定では開く前にフォーカスのあった要素へ自動で戻ります。ただし`Dropdown`の項目から開いた場合、その項目は選択と同時にメニューごと閉じて文書から外れるため、戻す先がありません。このようなケースでは`finalFocusRef`でアプリ側が戻す先を明示してください(`Modal`を開いた元のボタンなど)。

```tsx
const menuTriggerRef = useRef<HTMLButtonElement>(null)

<Dropdown
  trigger={<Button ref={menuTriggerRef} variant="secondary" size="sm">操作</Button>}
  items={[{ label: '削除の確認', onClick: () => setConfirmOpen(true) }]}
/>
<Modal
  open={confirmOpen}
  onClose={() => setConfirmOpen(false)}
  title="削除の確認"
  finalFocusRef={menuTriggerRef}
>
  この操作は取り消せません。
</Modal>
```

`finalFocusRef`を指定しない場合は、開く前にフォーカスのあった要素(文書内に存在する場合のみ)に戻り、どちらも無ければ何もしません。`Modal`を複数重ねた場合は、上の`Modal`を閉じると直下の`Modal`の中にフォーカスが戻ります。

### 画面パターンの参考実装

List View・Detail View・編集Modal・削除確認の組み合わせ方は、本リポジトリの`packages/sample-app/src/screen-patterns/`配下(`ListView`, `DetailView`, `EditUserModal`, `DeleteConfirmModal`)を参考にしてください。これらは配布パッケージには含まれない参考実装です。

## 3. テーマ設定

`useTheme()`フックで現在のテーマ状態の参照・変更ができます。

```tsx
import { useTheme } from 'make-you-chic-ui'

function ThemeToggle() {
  const { theme, setTheme, brand, setBrand } = useTheme()
  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      {theme === 'light' ? 'ダークモードへ' : 'ライトモードへ'}
    </button>
  )
}
```

| 軸           | 有効値                                            | 説明               |
| ------------ | ------------------------------------------------- | ------------------ |
| `theme`      | `'light'` \| `'dark'`                             | ライト/ダーク      |
| `brand`      | `'blue'` \| `'green'` \| `'purple'` \| `'orange'` | ブランドカラー     |
| `fontFamily` | `'sans'` \| `'serif'`                             | ゴシック/明朝      |
| `fontSize`   | `'sm'` \| `'md'` \| `'lg'`                        | 文字サイズスケール |

状態は`localStorage`に自動永続化され、別タブでの変更も同期されます(`ThemeProvider`のマルチタブ同期機能)。

### アクセシビリティ(WCAG 2.1 AA コントラスト)

Button/Badgeのprimaryバリアント、Avatarの頭文字、Alertのdangerバリアント、FormFieldのエラー文言・必須マークについて、4ブランド(blue/green/orange/purple)×ライト/ダークの全組み合わせでテキストコントラスト比4.5:1以上(AA)を満たすよう、内部でテキスト色を自動的に出し分けています(例: green/orangeブランドのprimaryボタンは白文字ではなく濃色文字になります)。利用側で個別にオーバーライドする必要はありません。検証には`packages/make-you-chic-ui/src/theme/contrast.test.ts`のトークン単体テストを使用しています。

## 4. スタイルカスタマイズの指針

`className`/`style`を受け付けるかどうかと、それが付く要素は、コンポーネントによって異なります。`className`は、各コンポーネントが持つ`mycui-*`クラスに追加されます(置き換えではありません)。

| コンポーネント                                                     | `className`                                             | `style`                   |
| ------------------------------------------------------------------ | ------------------------------------------------------- | ------------------------- |
| `Button`                                                           | `<button>`                                              | `<button>`                |
| `TextInput` / `Textarea` / `Select`                                | `<input>` / `<textarea>` / `<select>`                   | 同左                      |
| `Checkbox`                                                         | `<input type="checkbox">`                               | `<input type="checkbox">` |
| `Switch`                                                           | トラックの`<span>`(`mycui-switch-track`)                | `<input>`                 |
| `Radio`                                                            | 円の`<span>`(`mycui-radio-circle`)                      | `<input type="radio">`    |
| `FormField` / `RadioGroup` / `Avatar` / `Badge` / `Card` / `Alert` | ルート要素                                              | ルート要素                |
| `Icon`                                                             | `<svg>`                                                 | `<svg>`                   |
| `Dropdown`                                                         | 受け付けない(メニュー要素に付ける`menuClassName`を使う) | 受け付けない(`menuStyle`) |

`Modal`・`Tooltip`・`Tabs`・`Table`・`AppShell`・`ThemeProvider`・`ToastProvider`・`ModalStackProvider`は、`className`も`style`も受け付けません。

`className`/`style`を使う場合は、以下を推奨します。

1. **まずは`variant`/`size`等の定義済みpropsを使う**。デザインシステムとしての一貫性が最も保たれます
2. **レイアウト調整(margin、配置等)には`className`を使う**。トークンベースのCSS変数(`var(--space-*)`等)と組み合わせてください
3. **`style`propは最終手段とする**。内部のトークン参照を上書きすると、テーマ切り替え時に意図しない見た目になる場合があります

### 画面レイアウトの実装方針

複数要素の並び(flex/grid)を伴う画面固有のレイアウトについて、本デザインシステムは汎用レイアウトコンポーネント(`<Stack>`/`<Grid>`等)を意図的に提供しません。理由や具体的な書き方は[`docs/skills/layout-css/SKILL.md`](skills/layout-css/SKILL.md)にAI Coding Agent向けSkillとしてまとめてあります。利用側プロジェクトでAI(Claude Code等)にレイアウト実装を任せる場合は、`docs/skills/layout-css/`ディレクトリを利用側プロジェクトの`.claude/skills/`にコピーしてください(Skillはプロジェクトスコープのため、自動的には共有されません)。

## 5. Node.js不要のHTML版デモ / サンプルアプリケーション

`html-demo/`配下には、Node.js環境がなくてもブラウザで直接開けるデザイン確認用のデモページがあります(`html-demo/index.html`がトップページ)。React環境を用意する前のデザインレビューや、非エンジニアとの見た目共有に活用してください。ただし、これらは配布パッケージには含まれず、参考実装のみです。

実際にReactで動くアプリケーションとしての確認は`packages/sample-app/`(`npm run dev`で起動)を参照してください。コンポーネントカタログページ、List/Detail View + 編集/削除の操作フローページ、テーマ設定パネルの3画面を`AppShell`のSidebarから行き来できます(FR9)。こちらも配布パッケージには含まれません。

## 6. 既知の制約・今後の課題

- **本番運用には未対応**: 本リポジトリはプロトタイプ位置づけであり、npm発行やCI/CDパイプラインは今回のスコープ外です
- **レスポンシブはデスクトップのみ**: タブレット・モバイル幅への最適化は行っていません(NFR9)。デスクトップブラウザのウィンドウ幅の伸縮のみに対応します
- **画面パターン(`packages/sample-app/src/screen-patterns/`)は配布対象外**: List View等の組み合わせ方は参考実装として提供されますが、パッケージのAPIとしては公開されていません。利用側プロジェクトで同様のパターンを実装する際の出発点としてご利用ください
