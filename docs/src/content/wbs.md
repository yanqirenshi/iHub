# WBS

WBS (Work Breakdown Structure) で、アプリの作業や成果物を階層にまとめます。
WBS のノードごとに、ページを作れます。

## WBS のデータ

| 種類 | ファイル | 親 (`parent`) |
|---|---|---|
| プロジェクト | `data/wbs/projects.json` | なし (最上位) |
| WBS | `data/wbs/wbs.json` | プロジェクトか WBS |
| ワークパッケージ | `data/wbs/workpackages.json` | WBS |

- id は、3 つの種類をまたいで一意にします。
- `type` を書くと、ページのファイルを `src/wbs/{type}/` に置けます。(下の「ノードのページを作る」を見てください)
- 艦橋の「Schedule」タブの予定は、WBS とは別に、`data/master_schedule/` に書きます。(0.7.0 以降。[データの管理](#/data) の「Schedule の予定 (`master_schedule`)」) 0.4.0〜0.6.x で使えた、ワークパッケージの `plan` は、0.7.0 で使えなくなりました。
- アプリで、3 つの種類に項目を足せます。(0.14.0 以降。下の「ノードに項目を足す」)

```json
{
    "id": 1000,
    "parent": 1,
    "name": "ビジネス",
    "description": "説明 (省略できます)"
}
```

- `description` は、文字列か、段落ごとの文字列の配列 (`["1 段落目。", "2 段落目。"]`) で書きます。
配列のときは、WBS の表の Description 列には第 1 要素だけを、ノードのページの見出しには全部を、段落に分けて出します。(0.13.0 以降。0.12.x までは、どちらも全部の要素を続けて出していました)
WBS の表の Description 列は、0.13.1 から、はじめは出しません。(表の上の「Columns」で出せます。[WBSTable](#/components/assemblies/WBSTable))

## WBS のページ

| URL | 表示 |
|---|---|
| `/wbs` | WBS の一覧 (表) |
| `/wbs/{id}` | ノードのページ |

ノードのページは、次のように表示します。

| 状況 | 表示 |
|---|---|
| ページのファイル (`P{id}.js`) がある | そのファイルの内容 |
| データに id はあるが、ページのファイルが無い | ノードの見出しと「Not Found WBS Node Component.」、配下の WBS の表 |
| データに id が無い | 「Not Found WBS Node.」 |

## 画面からノードを追加する

ノードのページ (`/wbs/{id}`) の表の上に、子のノードを追加するフォームがあります。

1. 種類 (WBS・ワークパッケージ) を選びます。
2. 名前と説明を入力します。(説明は省略できます)
3. 「追加」を押します。

- プロジェクトの下には WBS を、WBS の下には WBS かワークパッケージを追加できます。
ワークパッケージの下には追加できません。
- id は、API サーバーが振ります。
- 追加すると、`data/wbs/` の JSON に保存され、表にもすぐ表示されます。
- アプリが足した項目 (下の「ノードに項目を足す」) は、フォームに出ず、送りません。

## ノードのページを作る

`src/wbs/P{id}.js` に、React の部品を書きます。
データに `type` があるノードは、`src/wbs/{type}/P{id}.js` に置きます。

```jsx
import React from 'react';
import Container from '@mui/material/Container';

import { FrameWbsNode as Frame } from '@yanqirenshi/ihub.core';

export default function P1000 (props) {
    const wbs_node = props.wbs_node;

    return (
        <Frame>
          <Container maxWidth="lg" sx={{pt:5}}>
            {wbs_node.name} のページです。
          </Container>
        </Frame>
    );
}
```

- `FrameWbsNode` で囲むと、ノードの見出しと、配下の WBS の表が付きます。
見出しや表が要らないときは、`Frame` (`import { Frame } from '@yanqirenshi/ihub.core'`) で囲みます。
- `FrameWbsNode` の見出し・追加のフォーム・WBS の表は、左右 111px の余白の中に置きます。(表は 0.13.1 以降、見出しと追加のフォームは 0.13.2 以降)
上の `Container` のような `children` は、余白の外に置きます。
窓が狭いとき (幅 1422px 未満) に、左のサイドメニューの下にならないようにするには、`children` の側で余白を取ります。
- `props.wbs_node` で、ノードのデータを受け取れます。
- ページのファイルを足したり消したりしたときは、画面を読み直してください。

## ノードに項目を足す

WBS の 3 つのコレクション (`wbs/projects`・`wbs/wbs`・`wbs/workpackages`) には、アプリで項目を足せます。(0.14.0 以降)
基本形の項目 (`id`・`parent`・`name`・`description`・`type`) は、iHub が決めます。
アプリは、足す項目だけを書きます。
(0.13.x までは、基本形に無い項目は、`ihub-srv check` と API サーバーが誤りにしていました)

### 足す項目を書く

API サーバーに渡すスキーマのフォルダ (`ihub-srv` の `--schemas`。`createApp` では `extensions.schemas_dir`) に、次のファイルを置きます。

| 種類 | ファイル |
|---|---|
| プロジェクト | `wbs/projects.extension.json` |
| WBS | `wbs/wbs.extension.json` |
| ワークパッケージ | `wbs/workpackages.extension.json` |

例として、ワークパッケージに、状態・期日・ラベルを足します。(スキーマのフォルダが `server/schemas/` のとき)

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

- `properties` に、足す項目を、JSON Schema で書きます。
- 何度も使う形は、`$defs` に書いて、`"$ref": "#/$defs/<名前>"` で指せます。
- `format` (`date`・`date-time` など) も使えます。([API サーバー](#/api) の「アプリ固有のコレクションを足すとき」)
- iHub は、基本形のスキーマに、この `properties` と `$defs` を重ねます。
重ねたスキーマで、`ihub-srv check` と、API サーバーの書き込みの検証をします。
- 拡張に書いていない項目は、これまでどおり、誤りになります。
基本形の検査 (必須の項目・型・id の重なり・`parent` の先) も、これまでどおりです。
- 拡張を置いていないアプリでは、何も変わりません。

### 決まり

1. 置けるのは、上の 3 つのファイルだけです。
ほかの名前の `*.extension.json` は、誤りになります。
艦橋の Schedule の `master_schedule/wbs`・`master_schedule/workpackages` は、名前は似ていますが、別のコレクションなので、項目を足せません。
アプリが足したコレクションに項目を足すときは、そのコレクションの `*.schema.json` を直します。
2. 書けるキーは、`properties` と `$defs` だけです。
`required`・`additionalProperties`・`type` などは、書けません。
3. 足した項目は、必須にできません。
画面の追加のフォーム ([AddWbsNode](#/components/assemblies/AddWbsNode)) は、足した項目を送らないので、必須にすると、画面からノードを足せなくなるためです。
4. `properties` に、次の名前は足せません。
   - 基本形にある名前。(プロジェクトは `id`・`name`・`description`・`type`。WBS とワークパッケージは、それに `parent` を加えたもの)
   - `_` で始まる名前。(`_id`・`_class`・`_core` は、画面が付けます)
   - `order`。(画面が、兄弟の並びに使います)
5. `$defs` に、基本形と同じ名前 (`description`) は足せません。
6. iHub と同じ名前のスキーマ (`wbs/workpackages.schema.json` など) は、置けません。
足す項目だけを、`*.extension.json` に書きます。

### 決まりに合わないとき

次のときは、起動 (`ihub-srv`) と `ihub-srv check` が、ファイルの名前と理由を出して、1 で終わります。
(`createApp` で起動しているときは、`createApp` が、同じ文のエラーを投げます)

1. 上の決まりに合わない
2. JSON として読めない
3. スキーマとして使えない (`type` の書き誤り・無い `$defs` を指す `$ref`・知らない `format` など)

決まりに合わないときは、すべてのファイルの分を、1 行ずつまとめて出します。

```
extensions.schemas_dir の拡張のファイルが、決まりに合いません。(C:\…\server\schemas)
wbs/workpackages.extension.json: required は書けません。(書けるのは properties・$defs だけです)
wbs/workpackages.extension.json: properties の order は、iHub の画面が使う名前なので、足せません。
```

### `package.json` に `--schemas` を足す

`ihub-srv` で API サーバーを起動しているアプリは、起動と検査のスクリプトに、同じフォルダの `--schemas` を足します。
(起動の `--schemas` は、0.14.0 以降です。0.13.2 までは、`check` だけが読んでいました)

```json
{
  "scripts": {
    "start:api": "ihub-srv --data data --schemas server/schemas",
    "serve": "ihub-srv --data data --static build --schemas server/schemas",
    "test:data": "ihub-srv check data --schemas server/schemas"
  }
}
```

- `--schemas` に、無いフォルダを渡すと、起動と `check` は、「extensions.schemas_dir のフォルダがありません。」と出して、1 で終わります。
- 画面の設定の `app.name` を変えているときの `--app-name` などは、これまでどおり付けます。

### 足した項目を読む・書き換える

足した項目は、画面には出ません。
(WBS の表の列・ノードのページの見出し・追加のフォームのどれにも、出ません)
画面は、足した項目を落とさずに持っているので、アプリのノードのページ (`src/wbs/P{id}.js`) で読んで、出します。

```jsx
import React from 'react';
import Container from '@mui/material/Container';

import { FrameWbsNode as Frame, useWbs } from '@yanqirenshi/ihub.core';

export default function P1000000 (props) {
    const wbs = useWbs();
    const { status, due } = wbs.get(props.wbs_node.id)._core;   // props.wbs_node.status でも読めます

    return (
        <Frame>
          <Container maxWidth="lg" sx={{pt:5}}>
            状態: {status} (期日: {due})
          </Container>
        </Frame>
    );
}
```

- `useWbs().get(id)` で引いたノードの `_core` が、`data/wbs/` の JSON のレコードです。
ほかのノードの項目も、これで読めます。
- ノードのページが受け取る `props.wbs_node` は、レコードそのものなので、`props.wbs_node.status` でも読めます。
- 書き換えるときは、API サーバーの `PATCH /api/wbs/{collection}/{id}` に、変える項目だけを送ります。
`null` を送ると、その項目を消します。([API サーバー](#/api))
## 雛形

`@yanqirenshi/ihub.core` の `examples/wbs/` (`node_modules/@yanqirenshi/ihub.core/examples/wbs/`) に、ページのファイルの例があります。
`@yanqirenshi/ihub.core` から import しているので、そのまま `src/wbs/` にコピーして使えます。

ページが無いノード (データはあるが、`src/wbs/` にファイルが無い) と、データに無いノードの表示は、`src/wbs/NotFoundWbsNodeComponent.js`・`src/wbs/NotFoundWbsNodeData.js` で決めます。
(`npx ihub-srv init --app` で作る雛形に入っています。画面の設定の `wbs` に渡しています)
