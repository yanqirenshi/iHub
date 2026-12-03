# FrameWbsNodeTabs

タブのある、WBS のノードのページの枠を描きます。
[Frame](#/components/assemblies/Frame) (サイドメニューとドック) の中に、次の 4 つを上から順に描きます。

1. ノードの見出し ([HeadWbsPage](#/components/parts/HeadWbsPage))。既定では中央に寄せます (`headAlign` で変えられます)
2. タブの並び ([TabsSearchParam](#/components/assemblies/TabsSearchParam))
3. `children` (ページの内容)
4. このノードから下の WBS の表 ([WBSTable](#/components/assemblies/WBSTable))。`showWbsTable={false}` のときは出しません

- ソース: `packages/ihub.core/src/components/assemblies/frames/FrameWbsNodeTabs.js`

[FrameWbsNode](#/components/assemblies/FrameWbsNode) と、次の 3 つが違います。

| | FrameWbsNode | FrameWbsNodeTabs |
|---|---|---|
| ノードの決め方 | URL の `:wbs_id` から引く | `wbs_node` で受け取る |
| タブ | 無い | ある |
| 子のノードを追加するフォーム | ある | 無い |

タブを押すと、URL の `?tab=` を押したタブの `code` にして、`onChangeTab` を呼びます。
どのタブを選んでいるかは、この部品では持たず、`tab` で受け取ります。

## import のしかた

```jsx
import { FrameWbsNodeTabs } from '@yanqirenshi/ihub.core';
```

## props

| 名前 | 型 | 必須 | 内容 |
|---|---|---|---|
| `wbs_node` | object | 必須 | WBS のノード。ノードのページが受け取る `props.wbs_node` を、そのまま渡せます。無いときは、何も描きません |
| `tabs` | array | - | タブの配列。1 つのタブは `{ code, label }`。無いか空のときは、タブの並びを出しません |
| `tab` | string | - | 選んでいるタブの `code` |
| `onChangeTab` | function | `tabs` を渡すとき | タブが変わったときに呼ぶ関数。引数は、選んだタブの `code` |
| `children` | node | - | ページの内容。タブの並びと、WBS の表の間に描きます |
| `maxWidth` | string | - | タブの並びと WBS の表の幅。MUI の `Container` の `maxWidth` の値 (`'md'` など)。既定は `'lg'`。`false` を渡すと、`'lg'` として扱います |
| `centered` | boolean | - | `true` のとき、タブを中央に寄せます。既定は左寄せ。(0.5.0 以降) |
| `tabsProps` | object | - | タブ (MUI の `Tabs`) に渡す props。([TabsSearchParam](#/components/assemblies/TabsSearchParam) の `tabsProps` と同じ) (0.5.0 以降) |
| `showWbsTable` | boolean | - | `false` のとき、WBS の表を出しません。既定は `true` (出す)。0.12.0 以降 |
| `headAlign` | string | - | 見出し (種類・名前・説明) の寄せ。`'left'` (左寄せ)・`'center'` (中央寄せ)・`'right'` (右寄せ) のどれか。既定は `'center'`。0.12.0 以降 |

`centered` と `tabsProps` は、そのまま [TabsSearchParam](#/components/assemblies/TabsSearchParam) に渡します。

## 使い方の例

`src/wbs/P{id}.js` に書く、ノードのページです。

```jsx
import React from 'react';
import Container from '@mui/material/Container';

import { FrameWbsNodeTabs } from '@yanqirenshi/ihub.core';

const TABS = [
    { code: 'overview', label: '概要' },
    { code: 'notes',    label: 'メモ' },
];

export default function P1000 (props) {
    // 初めは空にしておくと、URL の ?tab= (無ければ先頭のタブ) で onChangeTab が呼ばれる。
    const [tab, setTab] = React.useState(null);

    return (
        <FrameWbsNodeTabs wbs_node={props.wbs_node}
                          tabs={TABS}
                          tab={tab}
                          onChangeTab={setTab}>
          <Container maxWidth="lg" sx={{pt:3}}>
            {tab==='overview' && <div>概要です。</div>}
            {tab==='notes'    && <div>メモです。</div>}
          </Container>
        </FrameWbsNodeTabs>
    );
}
```

タブを中央に寄せるときは、`centered` を付けます。

```jsx
<FrameWbsNodeTabs wbs_node={props.wbs_node}
                  tabs={TABS}
                  tab={tab}
                  onChangeTab={setTab}
                  centered>
  ...
</FrameWbsNodeTabs>
```

WBS の表を出さないときは、`showWbsTable={false}` を付けます。

```jsx
<FrameWbsNodeTabs wbs_node={props.wbs_node}
                  tabs={TABS}
                  tab={tab}
                  onChangeTab={setTab}
                  showWbsTable={false}>
  ...
</FrameWbsNodeTabs>
```

見出しを左に寄せるときは、`headAlign="left"` を付けます。(右に寄せるときは `"right"`)
タブの寄せ (`centered`) とは別に決められます。

```jsx
<FrameWbsNodeTabs wbs_node={props.wbs_node}
                  tabs={TABS}
                  tab={tab}
                  onChangeTab={setTab}
                  headAlign="left">
  ...
</FrameWbsNodeTabs>
```

## 注意

- アプリが WBS に足した項目 (0.14.0 以降。[WBS](#/wbs) の「ノードに項目を足す」) は、見出し・追加のフォーム・WBS の表には出ません。
出すときは、`children` に、`props.wbs_node` から読んで描きます。
- `<IHub>` の中で使ってください。
  次の 2 つを使うためです。
  1. [Frame](#/components/assemblies/Frame) (設定と redux の store と react-router を読みます)
  2. API サーバーから読み込んだ WBS のデータ (WBS の表)
- `wbs_node` は、中で `useWbs().get(id)` で WBS のノードを引き直して使います。
  このため、ノードのページが受け取る `props.wbs_node` (`data/wbs/` の JSON のレコード。`_id` と `_class` が無い) をそのまま渡しても、WBS の表はノードから下だけになり、見出しにノードの種類 (`_class`) も出ます。
  `useWbs().get(id)` で引いたノードを渡しても、同じように動きます。
  0.3.0 までは、レコードをそのまま渡すと、WBS の表が全体になり、見出しの種類も出ませんでした。(0.3.1 で直しました)
- `tab` が無いときは、開いたときの URL の `?tab=` (`tabs` にあるもの) で、無ければ先頭のタブの `code` で、`onChangeTab` を呼びます。
  ([TabsSearchParam](#/components/assemblies/TabsSearchParam) の注意も見てください)
- `centered`・`tabsProps` は、この部品が描くタブの並びにだけ効きます。
  `children` の中に描いたタブには、効きません。
  0.4.x までは、中央に寄せるには、この部品を `Box` で囲んで、MUI のクラス名 (`.MuiTabs-flexContainer`) に CSS を当てる必要がありました。0.5.0 からは、`centered` を使ってください。
- タブによって WBS の表を出し分けるときは、`showWbsTable={tab==='overview'}` のように、`tab` から決めて渡します。
- `headAlign` は、見出しにだけ効きます。
  タブの並びの寄せは `centered` で、`children` の寄せは `children` の側で決めてください。
  `'left'`・`'center'`・`'right'` 以外の値を渡したときは、省略したときと同じく、中央寄せになります。
- 見出しは、0.11.x までは左寄せでした。
  0.12.0 から、既定が中央寄せに変わります。(`headAlign`・`showWbsTable` も、0.12.0 から渡せます)
  (専用のページが無いノードを描く雛形の `src/wbs/NotFoundWbsNodeComponent.js` は、`FrameWbsNode` を使うので、そちらも中央寄せになります)
  左寄せのままにするときは、`headAlign="left"` を付けてください。
- 見出し・タブ・WBS の表は、枠の外側に、左右 111px の余白を取った中に置きます。(表は 0.13.1 以降、見出しとタブは 0.13.2 以降)
窓が狭いとき (幅 1422px 未満) は、3 つとも、左右 111px ずつ内側に寄ります。
左のサイドメニューの下になりません。
窓が広いとき (1422px 以上) は、位置も幅も変わりません。
`maxWidth` に `'lg'` より広い値 (`'xl'`) を渡したときは、窓の幅が 1758px 未満のとき、タブと表の幅が、左右 111px ずつ狭くなります。
- `children` は、この余白の外に置きます。
窓が狭いときにサイドメニューの下にならないようにするには、`children` の側で余白を取ります。
- WBS の表の Description 列は、はじめは出しません。(0.13.1 以降。[WBSTable](#/components/assemblies/WBSTable))
- `maxWidth` は、タブの並びと WBS の表にだけ効きます。
  見出しの幅は `'lg'` のままです。
  `children` の幅は、`children` の側で決めてください。
- 中身は、高さいっぱいの箱 (`height: 100%`・`overflow: auto`) に入れるので、ページが長いときは、この箱の中でスクロールします。
