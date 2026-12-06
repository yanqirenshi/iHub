# DesignAssemblies

設計 (`/design`) の「中間組立品」タブ (code は `ui-assemblies`) のパネルです。
今は、WBS の表 ([WBSTable](#/components/assemblies/WBSTable)) を、横幅を `lg` (MUI の `Container`) に収めて出します。

表のデータは、API サーバーから読み込んだ WBS のコレクション (`wbs/projects`・`wbs/wbs`・`wbs/workpackages` など) です。
([WBS](#/wbs) の「WBS のデータ」)
表の Code の列は、WBS のノードのページ (`/wbs/{id}`) へのリンクです。

設計のページの 4 つのパネルは、どれも同じ WBS の表を出します。

| タブ | code | パネル |
|---|---|---|
| パネル | `ui-panels` | [DesignPanels](#/components/panels/DesignPanels) |
| 中間組立品 | `ui-assemblies` | [DesignAssemblies](#/components/panels/DesignAssemblies) |
| 部品 | `ui-parts` | [DesignParts](#/components/panels/DesignParts) |
| UI イベント | `ui-events` | [DesignEvents](#/components/panels/DesignEvents) |

(初めに開くタブは「部品」です)

- ソース: `packages/ihub.core/src/components/panels/design/Assemblies.js`

## import のしかた

```jsx
import { panels } from '@yanqirenshi/ihub.core';
```

## props

| 名前 | 型 | 必須 | 内容 |
|---|---|---|---|
| `start_id` | string | - | この id のノードから下だけを出します。渡さないときは `"1"` です。(0.2.2 以降) |

## 使い方の例

```jsx
<panels.DesignAssemblies/>

<panels.DesignAssemblies start_id="1007"/>
```

設計のページの「中間組立品」タブで、`start_id` を変えるときは、設定の `tabs` で、タブの `props` に書きます。(0.15.0 以降)
([カスタマイズ](#/customize) の「ページのタブとパネルを足す」)

```jsx
tabs: { PAGE_DESIGN: { list: [{ code: 'ui-assemblies', props: { start_id: '1007' } }] } }
```

これまでの、`start_id` を渡した部品を、設定の `panels` で差し替える形も、そのまま使えます。

```jsx
import { panels } from '@yanqirenshi/ihub.core';

// 部品は、モジュールの中で 1 つだけ作る。
const withStartId = (Panel, start_id)=> function DesignWbs () { return <Panel start_id={start_id}/>; };

// 設定
panels: { PAGE_DESIGN: { 'ui-assemblies': withStartId(panels.DesignAssemblies, '1007') } }
```

## 注意

- `<IHub>` の中で使います。
API サーバーから読み込んだ WBS のデータを使うためと、Code の列のリンクが react-router を使うためです。
- `start_id` に、どのノードにも無い id を渡すと、表に行が出ません。(エラーにはなりません)
- パネルの中で縦にスクロールします。(高さ `100%`・`overflow: auto`)
表が窓より長いときも、スクロールして下まで見られます。
0.3.0 までは、パネルの中でスクロールせず、表が窓より長いと、下が見えませんでした。(0.3.1 で直しました)
- タブのパネルにしたとき、[TabbedPage](#/components/assemblies/TabbedPage) が渡す `tab` は使いません。
