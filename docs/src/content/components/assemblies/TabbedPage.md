# TabbedPage

タブのあるページを描きます。
`pageId` のページのタブを出し、選んだタブのパネルを描きます。
iHub のタブのあるページ (`pages.Data` など) は、この部品で描いています。
(0.15.0 以降は、パネルを、タブの `panel` の名前で引けます。`panels` を渡さなくても描けます)

- ソース: `packages/ihub.core/src/components/assemblies/TabbedPage.js`

描くときは、次の順に決めます。

1. タブの一覧と、選んでいるタブを、`usePageTabs(pageId)` で決めます。(既定のタブに、設定の `tabs[pageId]` と、0.16.0 以降は data/ の `ui/pages` を重ねたもの。選んでいるタブは URL の `?tab=`)
2. 選んだタブのパネルを、次の順で探します。
   1. 設定の `panels[pageId][code]`
   2. `panels` (props) の `[code]`
   3. タブの `panel` の名前。(パネルの登録表から引く。名前の一覧は、[カスタマイズ](#/customize) の「パネルの名前」。0.16.0 以降は、アプリが設定の `registry.panels` に登録した名前も引けます)
3. [FrameTabs](#/components/assemblies/FrameTabs) で枠とタブを描き、その中に、見つけたパネルを描きます。タブの `props` があれば、パネルに渡します。

タブを押すと、URL の `?tab=` が、押したタブの `code` になります。(例: `/batchs?tab=dfd`)
ページの URL (ルート) は、[PageRoutes](#/components/assemblies/PageRoutes) が、ページの定義の `path` から作ります。(0.17.0 以降)
設定の `tabs`・`panels` の書き方は、[カスタマイズ](#/customize) の「ページのタブとパネルを足す」を見てください。

## import のしかた

```jsx
import { TabbedPage } from '@yanqirenshi/ihub.core';
```

## props

| 名前 | 型 | 必須 | 内容 |
|---|---|---|---|
| `pageId` | string | 必須 | ページの id (`PAGE_DATA` など)。タブと、設定の `panels` を引くのに使います |
| `panels` | object | - | 既定の、タブの `code` → パネルの部品の表。(例: `{ overview: Overview }`) 省略できます。(0.15.0 以降。それまでは必須でした) 渡すと、これまでどおり効きます。設定の `panels` のほうが優先です |

パネルの部品は、`({ tab })` を受け取る関数の部品です。
`tab` は、選んでいるタブ (`{ code, label, panel, props }`) です。
タブに `props` があるときは、その値も、部品の props として渡します。(例: `props: { start_id: '1' }` なら、`<Panel start_id="1" tab={tab}/>`)

## 使い方の例

```jsx
import { TabbedPage } from '@yanqirenshi/ihub.core';

function Overview ({ tab }) {
    return <div>{tab.label} のパネルです。</div>;
}

function Notes () {
    return <div>メモのパネルです。</div>;
}

// 部品の表は、モジュールの中で 1 つだけ作る。
const PANELS = { overview: Overview, notes: Notes };

export default function MyPage () {
    return <TabbedPage pageId="PAGE_MY" panels={PANELS}/>;
}
```

`panels` を渡さずに、名前でパネルを決めることもできます。(0.15.0 以降)

```jsx
export default function MyPage () {
    return <TabbedPage pageId="PAGE_MY"/>;
}

// 設定: tabs: { PAGE_MY: { selected: 'wbs', list: [{ code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1' } }] } }
```

アプリのページのタブは、設定の `tabs` で決めます。

```jsx
const config = {
    // (省略)
    tabs: {
        PAGE_MY: {
            selected: 'overview',
            list: [
                { code: 'overview', label: '概要' },
                { code: 'notes',    label: 'メモ' },
            ],
        },
    },
};
```

## 注意

- `<IHub>` の中で使ってください。
  次の 2 つを使うためです。
  1. 設定 (`useConfig()` の `tabs` と `panels`)
  2. react-router (URL の `?tab=`)

  枠に [FrameTabs](#/components/assemblies/FrameTabs) を使うので、redux の store も読みます。
- iHub に既定のタブが無い `pageId` (アプリで作ったページ) は、設定の `tabs[pageId]` が無いと、タブが 1 つも出ません。
- パネルが見つからないタブを選んだときの出方は、次のとおりです。
  - タブに `panel` の名前があって、登録表に無いとき (書き間違い) は、「パネル "X" がありません。」の知らせを出します。(ブラウザのコンソールにも、警告が出ます) ほかのタブは、そのまま動きます。
  - タブに `panel` の名前も、`panels` の部品も無いときは、何も描きません。
- タブを切り替えると、パネルは作り直されます。(0.15.0 以降。同じパネルを、`props` の違う 2 つのタブに置いても、切り替えで中身が変わります)
- パネルの部品と `panels` の表は、モジュールの中で 1 つだけ作ってください。
  描画のたびに作り直すと、タブを切り替えるたびに、パネルが作り直されます。
