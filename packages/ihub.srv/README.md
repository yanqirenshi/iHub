# @yanqirenshi/ihub.srv

iHub の API サーバーです。
`data/` の JSON を、スキーマとルールで検証しながら読み書きします。
iHub の画面 (`@yanqirenshi/ihub.core`) は、起動時にこの API サーバーから全データを読み込み、編集した内容を API サーバーへ保存します。

親の issue: [#65](https://github.com/yanqirenshi/iHub/issues/65)

## 構成

|   |            |                                                                     |
|---|------------|---------------------------------------------------------------------|
| - | bin/ihub-srv.mjs | CLI (起動・check・init・convert-legacy・migrate-er)           |
| - | src/index.mjs    | 公開するもの (createApp・serve・validateData・validateDataDir・COLLECTIONS) |
| - | src/app.mjs      | API のルート (createApp)                                      |
| - | src/serve.mjs    | 127.0.0.1 で待ち受ける                                        |
| - | src/guard.mjs    | ほかのサイトからの要求を断る (Host・Origin・Content-Type の確認) |
| - | src/watcher.mjs  | data/ の変更を見張る (エディタや git での変更を、画面へ知らせるため) |
| d | src/services     | 読み書きの手順 (検証・採番・競合の検出)                       |
| d | src/stores       | data/ の JSON ファイルの読み書き                              |
| d | src/schemas      | コレクションごとの JSON Schema ({domain}/{collection}.schema.json) |
| d | src/validation   | スキーマと、コレクションをまたぐルール (id の重複・参照の整合性) による検証 |
| d | src/tools        | `convert-legacy`・`migrate-er` の変換 (古い形式のデータを、新しい形式に変換する) |
| d | test             | テスト                                                        |

## CLI

```
ihub-srv [--data <dir>] [--static <dir>] [--port <n>] [--app-name <name>] [--schemas <dir>]
ihub-srv check <dir>... [--schemas <dir>]
ihub-srv init [dir]
ihub-srv init --app [dir] [--force | --skip-existing | --only <path>...]
ihub-srv convert-legacy <古い src/data のフォルダ> <data のフォルダ> [--force]
ihub-srv migrate-er <data のフォルダ>
```

### 起動

```
ihub-srv --data data
```

| オプション | 内容 | 既定 |
|---|---|---|
| `--data <dir>`   | データのフォルダ | `data` |
| `--static <dir>` | ビルドした画面のフォルダ。指定すると、API と画面を一緒に出す | 無し (API だけ) |
| `--port <n>`     | 待ち受けるポート | 環境変数 `IHUB_API_PORT`、無ければ 4000 |
| `--app-name <name>` | `createApp` の `app_name`。画面の設定の `app.name` と同じ名前にする | `iHub` |
| `--schemas <dir>` | `createApp` の `extensions.schemas_dir`。アプリが足したスキーマのフォルダ (足したコレクションの `*.schema.json` と、[WBS のノードに足す項目](#wbs-のノードに項目を足す) の `*.extension.json`)。(0.14.0 以降) フォルダが無いとき・拡張が決まりに合わないときは、理由を出して 1 で終わる | 無し |

127.0.0.1 で待ち受けます。
作業フォルダの `.env.local` があれば、環境変数として読み込みます。(すでにある環境変数は上書きしません)
`data` のフォルダの JSON の変更も見張り、エディタや git で変えたときも画面へ知らせます。

### check

```
ihub-srv check data
ihub-srv check data packages/ihub.core/examples/data
```

指定したデータのフォルダを、スキーマとルールで検証します。
問題があれば、場所と理由を表示して、1 で終わります。
`--schemas` には、アプリが足したスキーマのフォルダ (`createApp` の `extensions.schemas_dir`) を指定します。(起動と同じもの)

図のルールは、図ごとの `@yanqirenshi/model.*` の `check` です。
ER には、そのあとに、iHub が ER 図を d3.er で描くための検査を 1 つ足しています。(0.13.2 以降。yanqirenshi/iHub#276)

- 結線の端 (`from.entity`・`to.entity`) のエンティティに、カラム (`identifiers`・`attributes` の行) が 1 つ以上あること。d3.er は結線をカラムに付けるので、カラムの無いエンティティを端にすると、ER 図の全体が描けません。
  - 誤りの文: `er/relationships: to.entity のエンティティにカラム (identifiers・attributes) がありません。ER 図は、結線をカラムに付けるので、描けません。(id=<結線の id>, to.entity=<エンティティの id>)` (`from` の端も同じ。両方の端が当たるときは、2 つ出ます)
  - 直し方は、そのエンティティにカラムを 1 つ足すか、その結線を消すかです。
  - 結線の端でない、カラムの無いエンティティは、誤りにしません。(名前だけの箱で描けます)
  - API サーバーは、この誤りを新しく作る書き込みを、断ります。(400) もとからこの誤りがあるデータでも、ほかの書き込み (エンティティのドラッグなど) は止めません。
  - model.er の `check` には、ありません。(model の決まりではなく、d3.er の描き方の都合なので。Foolsgolds/Assholes#289)

### init

```
ihub-srv init data
```

雛形 (`@yanqirenshi/ihub.core` の `examples/data`) から、データのフォルダを作ります。
フォルダに同じ名前のファイルがあるときは、何も書かずに 1 で終わります。

### init --app

```
ihub-srv init --app [dir]
```

雛形 (`@yanqirenshi/ihub.core` の `examples/app`) から、アプリのファイル (`src/index.js`・`src/Router.js`・`src/config/`・`src/operators/`・`src/wbs/`・`src/setupProxy.js`・`public/`・`.gitignore`・`.env.local.template` など) を作ります。
`dir` の既定は、作業フォルダです。

| オプション | 内容 |
|---|---|
| (なし) | 同じ名前のファイルがあるときは、何も書かずに 1 で終わります。 |
| `--force` | 上書きします。 |
| `--skip-existing` | すでにあるファイルはそのままにして、無いものだけを作ります。 |
| `--only <path>` | 雛形のうち、`path` (ファイル、またはフォルダ。例: `src/index.js`) だけを、上書きして作ります。何度でも指定できます。`package.json` は変えません。 |

`package.json` があるときは、足りない項目 (`dependencies`・`scripts`・`overrides`・`eslintConfig`・`browserslist`) だけを足します。(すでにある項目は変えません。`--only` のときは、触りません) 無いときは、雛形から作ります。
作ったあとは、`npm install` を実行してください。

### convert-legacy

```
ihub-srv convert-legacy src/data data
```

データが `src/data/*.js` だったころ ([#21](https://github.com/yanqirenshi/iHub/pull/21) より前) の iHub をコピーしたアプリのデータを、`data/` の JSON に変換します。

- 書き出し先に同じ名前のファイルがあるときは、何も書かずに 1 で終わります。(上書きするときは `--force` を付けます)
- `src/data/` の `ACCOUNT_MENUS.js`・`ICONS.js`・`OPERATOR_ITEMS.js` は変換しません。`src/config/` に移します。
- ER は、階層形式にして書きます。

### migrate-er

```
ihub-srv migrate-er data
```

`data/er/` を、フラット形式 (`columns.json`・`column_instances.json`・`ports.json` がある形) から、階層形式 (`identifiers.json`・`attributes.json` など。`@yanqirenshi/model.er` のレコード) に変換します。
変換したデータを検査して (問題があれば、何も書かずに 1 で終わります)、書き換えます。
変換済みのときは、止まります。

フラット形式の項目のうち、階層形式に写し先が決まっていないもの (TABLE の `color` など、アプリが足した項目) は、そのまま entity (COLUMN は identifiers / attributes) に写します。

カラムのインスタンスの名前 (`logical_name`・`physical_name`・`description`) と `data_type` は、COLUMN と違うときは、名前の違うインスタンスごとに、別のマスタ (identifiers / attributes) を作って指します。(階層形式では、名前はマスタだけが持つため。同じ COLUMN で同じ名前のインスタンスは、1 つのマスタを指す。最初の名前のマスタが COLUMN の `_id` を引き継ぎ、2 つ目からは、ER のどの `_id` とも重ならない値を振る) 変換のあとに、マスタの数 (COLUMN から作った数・名前の違いで増えた数) を表示します。
0.2.2 以前の `migrate-er` は、インスタンスの名前を、COLUMN の `name`・`code` に替えていました。0.2.3 以降で、元のフラット形式のデータから変換し直すと、名前が戻ります。

主キーのインスタンス (`column_type` が `IDENTIFIER` か `ID`) が指すマスタは、識別子 (`identifiers.json`)、それ以外のインスタンス (外部キーなど) が指すマスタは、属性 (`attributes.json`) です。識別子か属性かは、COLUMN ごとではなく、インスタンスごとに決めます。(同じ COLUMN が、あるテーブルでは主キー、ほかのテーブルでは外部キーのときは、識別子のマスタと属性のマスタに分かれます。0.2.4 以前は、`IDENTIFIER` だけが識別子で、`ID` の主キーは属性になっていました。0.2.5 以降で、元のフラット形式のデータから変換し直すと、主キーが識別子になります)

## createApp

```js
import { createApp, serve } from '@yanqirenshi/ihub.srv';

const app = createApp({
    data_dir:   'data',
    static_dir: 'build',          // 省略すると、API だけ
    watch:      true,
    app_name:   'iHub',
    extensions: {
        schemas_dir: 'server/schemas',
        rules:       { mydomain: (data)=> [] },
        routes:      (app)=> {},
    },
});

serve(app, { port: 4000, app_name: 'iHub' });
```

| 引数 | 内容 | 既定 |
|---|---|---|
| `data_dir`   | データのフォルダ | (必須) |
| `static_dir` | ビルドした画面のフォルダ。指定したときだけ配信する | `null` |
| `watch`      | `data_dir` の変更を見張って、画面へ知らせるか | `false` |
| `app_name`   | ログの名前と、書き込んだ画面の id を送るヘッダー名 (`X-{app_name}-Client`) | `iHub` |
| `extensions.schemas_dir` | アプリが足すスキーマのフォルダ (`{domain}/{collection}.schema.json`)。パッケージのスキーマと同じ名前のコレクションは足せない。WBS の 3 つのコレクションに足す項目 (`wbs/{projects,wbs,workpackages}.extension.json`) も、ここに置く (0.14.0 以降。[WBS のノードに項目を足す](#wbs-のノードに項目を足す)) | 無し |
| `extensions.rules`       | アプリが足す整合性ルール。`{ ドメイン: (そのドメインのコレクション)=> エラーのメッセージの配列 }`。パッケージのルールと同じドメインのときは、両方を検査する | 無し |
| `github`     | GitHub の OAuth の設定 `{ client_id, client_secret }`。省略すると、環境変数 `GITHUB_OAUTH_CLIENT_ID`・`GITHUB_OAUTH_CLIENT_SECRET` から読む。どちらも無いときは、`/api/github/token` が `configured: false` を返すだけ | 環境変数 |
| `extensions.routes`      | 追加のルート。`(app)=> {}` で Hono のアプリを受け取る。`/api/{domain}/{collection}` より先に登録する | 無し |

`app_name` が `iHub` のときは `X-iHub-Client`、`iwo Studio` のときは `X-iwo-Studio-Client` です。
英数字とハイフン以外の文字は `-` にします。
ヘッダー名の規則は、`x-{app_name の英数字とハイフン以外を - にして、小文字にしたもの}-client` です。
画面 (`@yanqirenshi/ihub.core`) は、設定の `app.name` から、同じ規則でヘッダー名を作ります。(`packages/ihub.core/src/config.js` の `clientHeaderName`。規則を変えるときは、両方を合わせてください)

コレクションの一覧 (`COLLECTIONS`) は、パッケージの `src/schemas/` と `extensions.schemas_dir` の両方から作ります。
スキーマでは、`format` (`date`・`date-time` など。`ajv-formats`) を使えます。(0.14.0 以降)

## API

| メソッド | パス | 内容 |
|---|---|---|
| GET    | /api/data                         | 全データと、コレクションごとの ETag |
| GET    | /api/events                       | 変更の通知 (Server-Sent Events) |
| GET    | /api/{domain}/{collection}        | コレクション |
| PUT    | /api/{domain}/{collection}        | コレクション全体を書き換える (If-Match が必要) |
| PATCH  | /api/{domain}/{collection}        | オブジェクトのコレクションを、JSON Merge Patch で書き換える |
| POST   | /api/{domain}/{collection}        | レコードを追加する (id が無ければ振る) |
| PATCH  | /api/{domain}/{collection}/{id}   | レコードを、JSON Merge Patch で書き換える |
| DELETE | /api/{domain}/{collection}/{id}   | レコードを削除する (参照されていれば 409) |

- 書き込む前に、ドメインのデータ全体をスキーマとルールで検証します。合わないときは 400 で理由を返します。
- If-Match に ETag を指定すると、読み込んだあとにほかで変更されていたときは 412 を返します。
- 書き込みは 1 つずつ順に行い、一時ファイルに書いてから置き換えます。
- 書き込むときに `X-{app_name}-Client` ヘッダー (既定は X-iHub-Client) で画面 (タブ) の id を送ると、変更の通知にその id が付きます。
- `{id}` が記号を含む文字列のとき (クラス図の `Plan->Workpackage` など) は、`encodeURIComponent` で符号化して送ります。
- URL の `{id}` は、数字だけなら数値として探します。見つからないときは、文字列としても探します。(id が `"123"` のような文字列のレコードも引けます。0.6.0 以降)

## GitHub の OAuth

GitHub の OAuth App (Web アプリケーションフロー) で、画面が GitHub に接続するためのトークンを得ます。
コードとトークンの交換は、client secret を画面に出さないため、API サーバーが行います。
トークンは、API サーバーのメモリにだけ持ちます。(ファイルには書きません。API サーバーを起動し直したら、認証し直します)

| メソッド | パス | 内容 |
|---|---|---|
| GET    | /api/github/token               | `{ configured, token }`。configured は OAuth App が設定されているか、token は OAuth で得たトークン (無ければ null) |
| GET    | /api/github/oauth/login         | GitHub の認可画面へ送り出す。`return_to` に、認証のあとに戻る画面のパス (この画面の中のパスだけ) を指定する |
| GET    | /api/github/oauth/callback      | GitHub から戻ってくる。コードをトークンに替えて、`return_to` へ戻す |
| DELETE | /api/github/token               | OAuth のトークンを捨てる (接続を切る) |

- OAuth App の Client ID と Client secret は、`createApp` の `github` か、環境変数 `GITHUB_OAUTH_CLIENT_ID`・`GITHUB_OAUTH_CLIENT_SECRET` で渡します。どちらも無いときは、`configured: false` を返すだけで、ほかは変わりません。
- OAuth App の Authorization callback URL は、画面を開く URL の `/api/github/oauth/callback` にします。(例: 開発サーバーなら `http://localhost:3000/api/github/oauth/callback`、`ihub-srv --static` なら `http://localhost:4000/api/github/oauth/callback`)
- 求める権限は `repo`・`project`・`read:org`・`read:user` です。(`read:user` は、画面が接続の確認に使う viewer の問い合わせが、`email` を読むために要ります。無いと、認証できても「GitHub に接続していません。」のままになります)
- `/api/{domain}/{collection}` より先に登録するので、`/api/github/token` がコレクションと見なされることはありません。
- `/api/github/token` が、トークンを画面に返せるのは、API サーバーが、`guard` (`Host`・`Origin` の確認) で、このパソコンの中からの要求だけを受け付けているためです。この確認を外して公開しないでください。
- callback URL は、要求の `Host` から、`http://` 固定で作ります。`https` の後ろ (リバースプロキシなど) に置く構成は、想定していません。

## 変更の通知

GET /api/events に接続すると、次の通知が届きます。

| 通知 | 内容 |
|---|---|
| ready   | 接続したときに送る。全コレクションの ETag |
| changed | コレクションが変わった。(name・etag・client) API での書き込みのほか、エディタや git でファイルを変えたときも送る |
| invalid | ファイルが変わったが、フォーマットやルールに合っていない。(name・errors) |

画面は、changed を受けたら、そのコレクションを読み直します。

## id の振り方

コレクションの最大の id + 1 から、ドメインの中で使われていない id まで進めます。
コレクションが空のときは、スキーマの x-id-start から振ります。(無ければ 1)

## 個人の設定

domain が local のコレクション (例: local/account_menus) は、個人の設定です。
data/local/ に保存し、git では共有しません。
ファイルが無いときは、スキーマの default を返します。

## 画面の定義 (ui/pages)

`data/ui/pages.json` (ドメイン `ui`・コレクション `pages`) は、画面 (`@yanqirenshi/ihub.core`) のページのタブ・パネル・URL を決める定義です。(0.16.0 以降。`path`・`frame: "component"` は 0.17.0 以降。yanqirenshi/iHub#310・#316)
ページの id (`PAGE_` で始まる大文字・数字・`_`) を鍵にしたオブジェクトで、各ページに `frame` (`"tabs"` か `"component"`。0.17.0 以降)・`path` (0.17.0 以降)・`component` (0.17.0 以降)・`tabs.selected`・`tabs.list[]` (`code` が必須。`label`・`panel`・`props`・`hidden`) を書きます。
形は、`src/schemas/ui/pages.schema.json` で決めています。
`additionalProperties: false` なので、書き間違いは止まります。

- ファイルが無いときは、`{}` を返します。(`default` があるため。`ihub-srv check` も通ります。雛形の `data/` にも、置きません)
- ルール: 1 つのページの中で、タブの `code` が重ならないこと。(別のページの同じ `code` は、かまいません。`ihub-srv check` と、書き込みの検証の、どちらも)
- `path` (0.17.0 以降): 文字列か、空でない配列。`/` で始まり、区切りごとに、小文字・数字・`-`・`.` か `:パラメータ`。`/api/` で始まるもの・末尾の `/` は、スキーマが止めます。
- ルール (0.17.0 以降): `path` の重なり (ページをまたぐものも、配列の中のものも)。`frame: "component"` で `component` が無い・`tabs` がある。`frame` が `"component"` でないのに `component` がある。
- `path` が、既定のページ (ihub.core の `PAGE_DEFS`) と重ならないかは、確かめません。(既定のページの一覧は、画面にしか無いため。画面が、警告を出して、既定のページを残します)
- `panel`・`component` の名前が、画面の登録表にあるかは、確かめません。(登録表は、画面にしか無いため。無い名前は、画面に「パネル "X" がありません。」「ページの部品 "X" がありません。」と出ます)
- 読み書きは、汎用の API (`GET /api/data`・`GET`・`PATCH`・`PUT /api/ui/pages`) です。新しい API はありません。`PATCH` は JSON Merge Patch なので、ページを消すときは `{ "PAGE_MY": null }` を送ります。
- 使い方と、画面での重ね方は、[カスタマイズ](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/customize.md) の「data/ でタブとパネルを変える」「ページの URL (path) とルート」にあります。

## ファイルが無くてもよいコレクション

スキーマに `default` があるコレクションは、ファイルが無くても起動できます。(0.6.0 以降)
ファイルが無いときは、`default` を返し、`default` のデータとしてルールも検査します。
最初に書き込んだときに、ファイルを作ります。

いまは、local のコレクションと、画面の定義 (`ui/pages`。`default` は `{}`。0.16.0 以降)、クラス図 (`classes/classes`・`classes/relationships`。`default` は `[]`)、マスタースケジュール (`master_schedule/projects`・`master_schedule/wbs`・`master_schedule/workpackages`・`master_schedule/milestones`。`default` は `[]`) が当てはまります。
クラス図は 0.6.0 で、マスタースケジュールは 0.7.0 (マイルストーンは 0.10.0) で足したので、`data/classes/`・`data/master_schedule/` の無いアプリでも、今までどおり動くようにしています。

## マスタースケジュール (艦橋の Schedule タブ)

`master_schedule/projects` (プロジェクト)・`master_schedule/wbs` (WBS)・`master_schedule/workpackages` (ワークパッケージ) は、艦橋の Schedule タブの矢羽根のデータです。(0.7.0 以降。0.8.0 から、d3.yabane の入力と同じ 3 つ。書き方は、ihub.core の README の「艦橋の Schedule タブ」)
`master_schedule/milestones` (マイルストーン) は、同じタブで、WBS かプロジェクトの行に △ で描くデータです。(0.10.0 以降。d3.yabane 0.9.0 の入力と同じ形)
項目は `id`・`name`・`date` (必須) と、`parent` (WBS の id)・`project` (プロジェクトの id)・`description`・`background`・`stroke`・`font` です。
`date` を必須にしていること・`description` を持つこと・`order` を持たないことのほかは、model.yabane 0.2.0 の `SCHEMAS.milestones` と同じです。
ルールは、id がマイルストーンの中で重ならないこと・`parent` か `project` があること・その先があること・`date` が実在する日付であることを、検査します。
0.7.0 の `rows`・`items` は、`wbs`・`workpackages` に名前が変わりました。古い名前のファイルがあると、`ihub-srv check` が、名前を変えるように知らせます。
ワークパッケージの行き先の `wbs` (`data/wbs/` の WBS のノードの id) が `data/wbs/` にあるかは、データ全体の検証 (`ihub-srv check`) だけが検査します。API サーバーは、ドメインごとに検証するので、書き込むときは、この検査を飛ばします。
(ルールの関数は、2 つ目の引数に、データ全体を受け取れます。渡らないときは、ドメインをまたぐ検査を飛ばす書き方にしてください)
0.6.x までの、ワークパッケージ (`data/wbs/workpackages`) の `plan` は、使えません。(書くと、スキーマに無い項目として、誤りになります)

## テスト

```
npm test -w @yanqirenshi/ihub.srv
```

iHub のリポジトリのルートで `npm run test:data` を実行すると、`data/` と雛形のデータの検証 (`ihub-srv check`) に続けて、このテストも動きます。

## コレクションを追加するとき

パッケージのコレクション (iHub 本体のもの) を足すとき:

1. `src/schemas/{domain}/{collection}.schema.json` を作ります。
   - すでにあるアプリが、ファイルを足さなくても動くようにするときは、スキーマに `default` を書きます。([ファイルが無くてもよいコレクション](#ファイルが無くてもよいコレクション))
2. `data/{domain}/{collection}.json` と、雛形のデータ (`packages/ihub.core/examples/data/{domain}/{collection}.json`) を作ります。
3. コレクションをまたぐ検査が必要なときは、`src/validation/rules.mjs` に書きます。

アプリ固有のコレクションを足すとき:

1. `extensions.schemas_dir` のフォルダに、`{domain}/{collection}.schema.json` を作ります。
2. `data/{domain}/{collection}.json` を作ります。
3. コレクションをまたぐ検査が必要なときは、`extensions.rules` に書きます。
4. `ihub-srv check data --schemas <extensions.schemas_dir のフォルダ>` で確かめます。

## WBS のノードに項目を足す

WBS の 3 つのコレクション (`wbs/projects`・`wbs/wbs`・`wbs/workpackages`) には、アプリが項目を足せます。(0.14.0 以降。yanqirenshi/iHub#281)
基本形は iHub が決めます。
アプリは、足す項目だけを書きます。

`extensions.schemas_dir` (CLI では `--schemas`) のフォルダに、`wbs/{collection}.extension.json` を置きます。

```json
// server/schemas/wbs/workpackages.extension.json
{
    "properties": {
        "status": { "enum": ["todo", "doing", "done"] },
        "due":    { "type": "string", "format": "date" },
        "labels": { "type": "array", "items": { "$ref": "#/$defs/label" } }
    },
    "$defs": {
        "label": { "type": "string", "minLength": 1 }
    }
}
```

iHub は、レコードのスキーマ (`items`) の `properties` に、この `properties` を重ねます。
`$defs` は、スキーマの `$defs` に足します。
重ねたスキーマで、`ihub-srv check` と、API サーバーの書き込みの検証をします。
拡張に書いていない項目は、これまでどおり誤りになります。(`additionalProperties: false` は、そのまま)

決まり:

1. 置けるのは、`wbs/projects`・`wbs/wbs`・`wbs/workpackages` の 3 つだけです。ほかの名前の `*.extension.json` は、エラーになります。(アプリが足したコレクションは、自分の `*.schema.json` を直してください)
2. 書けるキーは、`properties` と `$defs` だけです。`required`・`additionalProperties`・`type` などは、書けません。(追加のフォームは、足した項目を送らないので、足した項目は必須にできません)
3. `properties` に、次の名前は足せません。
   - 基本形にある名前 (`id`・`parent`・`name`・`description`・`type`。そのコレクションのスキーマにあるもの)
   - `_` で始まる名前 (`_id`・`_class`・`_core` は、画面が付けます)
   - `order` (画面が、兄弟の並びに使います)
4. `$defs` に、基本形と同じ名前 (`description`) は足せません。
5. 決まりに合わないとき・JSON として読めないとき・スキーマとして使えないときは、起動と `check` が、ファイルの名前と理由を出して止まります。

hub の `package.json` では、API サーバーを起動するところと `check` に、`--schemas` を足します。

```json
{
  "scripts": {
    "start:api": "ihub-srv --data data --schemas server/schemas",
    "serve": "ihub-srv --data data --static build --schemas server/schemas",
    "test:data": "ihub-srv check data --schemas server/schemas"
  }
}
```

足した項目は、画面 (WBS の表の列・追加のフォーム) には出ません。
画面は、足した項目を落とさずに持つので、アプリのページ (`src/wbs/P{id}.js` など) で読みます。

```js
import { useWbs } from '@yanqirenshi/ihub.core';

export default function P1000000 ({ wbs_node }) {
    const wbs = useWbs();
    const { status, due } = wbs.get(wbs_node.id)._core;   // wbs_node.status でも読めます

    return <p>{status} ({due})</p>;
}
```

足した項目は、API の `PATCH /api/wbs/{collection}/{id}` で書き換えられます。(`null` を渡すと、その項目を消します)
拡張を置いていないアプリでは、何も変わりません。

## 古い形式のデータを変換するとき

`ihub-srv convert-legacy` (データが `src/data/*.js` のとき) と、`ihub-srv migrate-er` (ER がフラット形式のとき) で変換できます。
コピー版のアプリを、パッケージを使う形に移す手順全体は、マニュアルの「コピー版からの移行」を見てください。
