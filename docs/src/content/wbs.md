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

## 雛形

`@yanqirenshi/ihub.core` の `examples/wbs/` (`node_modules/@yanqirenshi/ihub.core/examples/wbs/`) に、ページのファイルの例があります。
`@yanqirenshi/ihub.core` から import しているので、そのまま `src/wbs/` にコピーして使えます。

ページが無いノード (データはあるが、`src/wbs/` にファイルが無い) と、データに無いノードの表示は、`src/wbs/NotFoundWbsNodeComponent.js`・`src/wbs/NotFoundWbsNodeData.js` で決めます。
(`npx ihub-srv init --app` で作る雛形に入っています。画面の設定の `wbs` に渡しています)
