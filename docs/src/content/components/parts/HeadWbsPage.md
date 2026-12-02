# HeadWbsPage

WBS のノードのページの、上の見出しを描きます。
次の 3 つを、上から順に出します。

1. ノードの種類 (`_class`。`PROJECT`・`WBS`・`WORKPACKAGE`)
2. ノードの名前 (`name`。大きな見出し)
3. ノードの説明 (`description`)。段落ごとの文字列の配列のときは、段落に分けて、全部を出します (0.13.0 以降)

- ソース: `packages/ihub.core/src/components/parts/HeadWbsPage.js`

iHub の中では、次の 2 つの枠が、WBS のノードのページの見出しに使っています。

- [FrameWbsNode](#/components/assemblies/FrameWbsNode)
- [FrameWbsNodeTabs](#/components/assemblies/FrameWbsNodeTabs)

## import のしかた

```jsx
import { HeadWbsPage } from '@yanqirenshi/ihub.core';
```

## props

| 名前 | 型 | 必須 | 内容 |
|---|---|---|---|
| `value` | object | 必須 | WBS のノード。`_class`・`name`・`description` を読みます |
| `align` | string | - | 見出しの寄せ。`'left'` (左寄せ)・`'center'` (中央寄せ)・`'right'` (右寄せ) のどれか。既定は `'left'`。0.12.0 以降 |

## 使い方の例

```jsx
import { useParams } from 'react-router-dom';
import { HeadWbsPage, useWbs } from '@yanqirenshi/ihub.core';

function MyWbsHead () {
    const { wbs_id } = useParams();
    const wbs_node = useWbs().get(wbs_id);

    if (!wbs_node) return null;

    return <HeadWbsPage value={wbs_node}/>;
}
```

## 注意

- [FrameWbsNode](#/components/assemblies/FrameWbsNode)・[FrameWbsNodeTabs](#/components/assemblies/FrameWbsNodeTabs) の中の見出しは、枠の側で、左右 111px の余白の中に置きます。(0.13.2 以降)
この部品を単体で使うときは、余白は付きません。
- `value` には、`useWbs().get(id)` で引いたノードを渡します。
  `data/wbs/` の JSON のレコードそのものには、`_class` がありません。
- `value` が無いとエラーになります。
  ノードが見つからないときは、この部品を描かないでください。
- 説明が配列のときは、要素ごとに 1 つの段落にして、上から順に、全部を出します。(0.13.0 以降。0.12.x までは、区切り無しで 1 行に続けて出していました)
2 つ目からの段落の上は、8px 空けます。
配列の中の空の文字列 (空白だけのものも) は、段落にしません。
空の配列・全部が空の配列は、説明が無いときと同じです。
説明が文字列のとき・無いときは、これまでどおりです。
`align` は、全部の段落に効きます。
- WBS の表 ([WBSTable](#/components/assemblies/WBSTable)) の Description 列には、第 1 要素だけを出します。(表は第 1 要素だけ、見出しは全部です)
- `align` に `'left'`・`'center'`・`'right'` 以外の値を渡したときは、左寄せになります。
- この部品だけを使うときの既定は、これまでどおり左寄せです。
  [FrameWbsNode](#/components/assemblies/FrameWbsNode)・[FrameWbsNodeTabs](#/components/assemblies/FrameWbsNodeTabs) の中の見出しは、既定で中央寄せです。(0.12.0 以降。0.11.x までは左寄せでした。枠の `headAlign` で変えられます)
