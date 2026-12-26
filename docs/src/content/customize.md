# カスタマイズ

## 設定の渡し方 (`src/index.js`)

iHub 本体 (`@yanqirenshi/ihub.core`) は、アプリのファイル (`src/config/`・`src/operators/`・`src/wbs/` など) を import しません。
アプリに固有のものは、`src/index.js` で設定 (`config`) にまとめて、`<IHub>` に渡します。

```jsx
import { IHub } from '@yanqirenshi/ihub.core';
// (ほかの import は省略)

// 作り直さないように、モジュールの中で 1 つだけ作ります。
const config = {
    app: { name: 'iHub' },
    menus: { pages: PAGES, makePages },
    menuColors: ACCOUNT_MENU_COLORS,
    colors: COLORS,
    operators: { items: OPERATOR_ITEMS, Leafs: Operators, labels: { withIcons, withoutIcons } },
    wbs: {
        page: (path)=> import(`./wbs/${path}.js`),
        NotFoundData: NotFoundWbsNodeData,
        NotFoundComponent: NotFoundWbsNodeComponent,
    },
    github: { token: process.env.REACT_APP_GITHU_PARSONAL_TOKEN },
};

root.render(
    <React.StrictMode>
      <IHub config={config}>
        <Router/>
      </IHub>
    </React.StrictMode>
);
```

| 項目 | 内容 | 既定 |
|---|---|---|
| `app.name` | 画面の名前。書き込んだ画面の id を API サーバーへ送るヘッダー名 (`X-{name}-Client`) にも使います。英数字とハイフン以外の文字は `-` にして、小文字にします | `iHub` |
| `menus` | サイドメニュー。`pages` は既定のページ (`ACCOUNT_MENUS.js` の `PAGES`)、`makePages` は個人の設定 (on/off) を反映したページを作る関数です。項目は、`page` (ページの id。0.18.0 以降) か `url` で、ページを指します (下の「サイドメニューの項目に page を書く」) | (必須) |
| `menuColors` | サイドメニューの色 (`ACCOUNT_MENU_COLORS.js`) | `{}` |
| `colors` | アプリの配色 (`COLORS.js`) | `{}` |
| `operators` | ドック。`items` はボタンの一覧、`Leafs` は吹き出しの中身、`labels` はボタンのアイコンを差し込む関数 | (必須) |
| `wbs` | WBS のノードのページ。`page` はページを読み込む関数、`NotFoundData` はデータに無いとき、`NotFoundComponent` はページのファイルが無いときの表示です | (必須) |
| `tabs` | ページのタブ。`{ ページの id: { selected, list } }`。既定のタブに重ねる (下の「ページのタブとパネルを足す」) | `{}` |
| `panels` | タブの code → パネルの部品。`{ ページの id: { code: 部品 } }`。既定に重ねる | `{}` |
| `registry` | アプリのパネルとページの部品を、名前で登録する。`{ panels: { 名前: 部品 }, pages: { 名前: 部品 } }`。`panels` はタブの `panel` で、`pages` は `frame: "component"` の `component` で使う (下の「自分のパネルを名前で登録する」「ページの URL (path) とルート」。`pages` は 0.17.0 以降) | `{ panels: {}, pages: {} }` |
| `help` | Help の内容 (`sections`。部品の配列) | iHub の 3 つ |
| `github` | GitHub の個人用アクセストークン (`token`) | 無し |
| `diagrams` | d3.* で描く 7 つの図の設定。`{ er, tm, classes, std, scd, overview, schedule }` のそれぞれに `{ grid }`。`grid` は、グリッド線の設定 (下の「図のグリッド線を描く」。既定では描かない)。`classes.header` は、クラス図の見出しの色 ([クラス図の見出しの色](#/customize)) | 渡さない |

- WBS のページを読み込む動的 `import()` は、ページのあるアプリ側 (`src/index.js`) に書きます。(webpack が、アプリのフォルダを束ねるため)
- 必須の項目が無いときは、起動したときに、どの項目が無いかを示すエラーになります。
- 部品から設定を読むときは、`import { useConfig } from '@yanqirenshi/ihub.core'` の `useConfig()` を使います。

## ページのタブとパネルを足す

タブのあるページ (`pages.Data`・`pages.Batchs`・`pages.Business` など) は、タブの一覧と、タブごとのパネルの名前で描いています。
(タブの一覧とパネルの名前は、ページの定義 `definitions/pages.js` にあります。0.15.0 以降)
アプリは、コアの中を触らずに、`config.tabs` でタブを、`config.panels` でパネルを重ねられます。
(ページの id は、`PAGE_DATA`・`PAGE_BATCHS`・`PAGE_BUSINESS`・`PAGE_DESIGN` などです。一覧は、`@yanqirenshi/ihub.core` の README の「ページの id」にあります)
(艦橋のページの id は `PAGE_BRIDGE` です。0.2.x までの `PAGE_COCKPIT` も、別名として効きます。両方あるときは `PAGE_BRIDGE` を優先して重ねます)

例: Batchs のページに、DFD のタブを足します。(UkiyoSnow/hub が、`usePageTabs.js` と `pages/Batchs.js` を書き換えて足していたものです)

```jsx
import Dfd from './components/panels/Dfd.js';

const config = {
    // (省略)
    tabs:   { PAGE_BATCHS: { list: [{ code: 'dfd', label: 'DFD' }] } },   // タブを足す
    panels: { PAGE_BATCHS: { dfd: Dfd } },                              // そのタブに出すパネル
};
```

- パネルは、`({ tab })` を受け取る関数の部品です。`tab` は、選んでいるタブ (`{ code, label }`) です。
- パネルの部品は、モジュールの中で 1 つだけ作ります。(描画のたびに作り直すと、タブを切り替えるたびに作り直されます)
- 選んだタブは、URL の `?tab=` で決まります。(例: `/batchs?tab=dfd`)

`tabs[ページの id]` の重ね方:

| 項目 | 内容 |
|---|---|
| `selected` | 初めに開くタブの code。既定を上書きします |
| `list` | タブの一覧。`code` が同じものは差し替え、無いものは末尾に足します |
| `{ code, hidden: true }` | そのタブを消します。(消したタブが初めに開くタブのときは、先頭のタブになります) 同じ `list` の中で、消したあとに同じ `code` のタブを書くと、消す前のタブの項目 (`panel`・`props` など) を引き継いで、末尾に足し直します。(0.20.1 以降) |
| `order` | タブの並び。タブの `code` の配列です。書いていないタブは、後ろに元の並びで付きます。(0.20.0 以降。下の「タブの並びと、自分だけのタブの表示」) |

```jsx
tabs: {
    PAGE_BATCHS: {
        selected: 'dfd',                                  // 初めに DFD を開く
        list: [
            { code: 'dfd', label: 'DFD' },                // 足す
            { code: 'wbs', label: '作業' },               // 名前を変える (差し替え)
            { code: 'help', hidden: true },               // Help のタブを消す
        ],
    },
},
```
タブの並びを変えるだけなら、`order` で書けます。(0.20.0 以降)
たとえば、DFD のタブを足して先頭に出すときは、次のように書きます。

```jsx
tabs: {
    PAGE_BATCHS: {
        list: [{ code: 'dfd', label: 'DFD' }],            // 足したタブは、末尾に付くので、
        order: ['dfd', 'wbs', 'help'],                    // 並びを決める
    },
},
```

`order` が無かった 0.19.x までは、既定のタブを `hidden: true` で消して、同じ `code` で足し直す書き方で、並びを変えていました。
- 0.20.1 以降は、足し直したタブが、消す前のタブの項目 (`panel`・`props`・`label` など) を引き継ぎます。足し直したときに書いた項目は、書いたほうが勝ちます。
- 足し直したタブは、末尾に付きます。
- 引き継ぐのは、同じ `list` の中だけです。設定の `tabs` で消したタブを、`data/ui/pages` が同じ `code` で足したときは、新しいタブになります。
- 0.15.0〜0.20.0 では、足し直したタブは新しいタブとして扱われ、既定のパネルの名前 (`panel`) が落ちます。`panels` に部品を書いていないタブは、中身が空になります。0.20.1 以降に上げるか、`order` で書き換えてください。

タブには、`panel` (パネルの名前) と `props` (パネルに渡す値) も書けます。(0.15.0 以降)
`panel` には、iHub が持っているパネルの名前か、アプリが `registry.panels` に登録した名前を書きます。(iHub の名前の一覧は、下の「パネルの名前」)
`props` は、パネルの部品に、そのまま渡します。
`panels` に部品を渡さなくても、名前だけでパネルを出せます。

```jsx
tabs: {
    PAGE_BATCHS: {
        list: [
            { code: 'dfd', label: 'DFD', panel: 'Wbs', props: { start_id: '1007' } },   // 名前でパネルを決める
        ],
    },
},
```

- `code` が同じ既定のタブに重ねるときは、書いた項目だけが変わります。(`panel`・`props` を書かなければ、既定のまま残ります。名前 (`label`) だけを変えても、パネルは変わりません)
- `props` は、書くと、既定の `props` を丸ごと置き換えます。(項目ごとには重ねません)
- 名前を書き間違えたとき (登録表に無いとき) は、そのタブの中身に「パネル "X" がありません。」と出ます。(ブラウザのコンソールにも、警告が出ます) ほかのタブとページは、そのまま動きます。
- パネルは、次の順で探します。
  1. 設定の `panels[ページの id][code]`
  2. `TabbedPage` に渡した `panels[code]`
  3. タブの `panel` の名前 (ihub.core の登録表と、アプリの `registry.panels`)
- `panel` も、`panels` の部品も無いタブは、中身が空のままです。(エラーにはなりません)

既定のタブが増えたときも、アプリが `list` で足したタブは、末尾に並びます。
足したタブの code が、新しい既定のタブと同じときは、既定のタブの位置で、アプリのタブに差し替わります。
例: 0.12.0 で、ビジネスのページ (`PAGE_BUSINESS`) に、`entities`・`identifiers`・`attributes`・`relationships` のタブが、TM と機能一覧の間に増えました。([TmTables](#/components/panels/TmTables)) 要らないときは、`{ code: 'entities', hidden: true }` などで消します。

`panels[ページの id][code]` は、既定のパネルを上書きします。
(既定のタブのパネルも、同じ code で差し替えられます。例: `panels: { PAGE_DATA: { 'er-diagram': MyEr } }`)
設定を渡さないときは、いままでどおりのタブとパネルです。

設計のページ (`PAGE_DESIGN`) の 4 つのパネル (`ui-panels`・`ui-assemblies`・`ui-parts`・`ui-events`) は、WBS の表を出します。
`DesignPanels`・`DesignAssemblies`・`DesignParts`・`DesignEvents` は、`start_id` (この id のノードから下だけを出す。無いときは `"1"`) を受け取れます。(0.2.2 以降)
タブの `props` に書けます。(0.15.0 以降)

```jsx
tabs: { PAGE_DESIGN: { list: [{ code: 'ui-panels', props: { start_id: '1007' } }] } }
```

`panels` に、`start_id` を渡した部品を作って差し替える形も、これまでどおり使えます。

```jsx
import { panels } from '@yanqirenshi/ihub.core';

// 部品は、モジュールの中で 1 つだけ作る。
const withStartId = (Panel, start_id)=> function DesignWbs () { return <Panel start_id={start_id}/>; };

panels: { PAGE_DESIGN: { 'ui-panels': withStartId(panels.DesignPanels, '1007') } }
```

アプリのページも、同じ形で作れます。

```jsx
import { TabbedPage } from '@yanqirenshi/ihub.core';

const PANELS = { overview: Overview, notes: Notes };

export default function MyPage () {
    return <TabbedPage pageId="PAGE_MY" panels={PANELS}/>;
}

// 設定: tabs: { PAGE_MY: { selected: 'overview', list: [{ code: 'overview', label: '概要' }, { code: 'notes', label: 'メモ' }] } }
```

自分の部品を使わないページは、`panels` を渡さずに、名前だけで作れます。(0.15.0 以降)

```jsx
export default function MyPage () {
    return <TabbedPage pageId="PAGE_MY"/>;
}

// 設定: tabs: { PAGE_MY: { selected: 'wbs', list: [{ code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1' } }] } }
```

### パネルの名前

`panel` に書ける名前は、次のとおりです。(0.15.0 以降。名前は、一度付けたら変えません)
`Wbs`・`ER`・`DesignPanels` など、`panels` に並べて公開している部品は、その名前と同じです。

| 名前 | 内容 |
|---|---|
| `Wbs` | WBS の表。`props` に `start_id` を渡せます |
| `HelpEmpty` | Help の空のパネル |
| `ER`・`TM`・`Classes`・`Procedures`・`SystemDynamics` | ER 図・TM・クラス図・手順・システムダイナミクス |
| `TmEntities`・`TmIdentifiers`・`TmAttributes`・`TmRelationships` | TM の表 (エンティティ・識別子・属性・関係) |
| `DesignPanels`・`DesignAssemblies`・`DesignParts`・`DesignEvents` | 設計のページの 4 つのパネル。`props` に `start_id` を渡せます |
| `BridgeCockpit`・`BridgeOverview`・`BridgeSchedule` | 艦橋の Cockpit・Overview・Schedule |
| `SoghRepositories`・`SoghProjects`・`SoghAccount` | Scrum のページの Repositories・Projects・Account |
| `DddOverview`・`DddLayerArchitecture`・`DddUbiquitousLanguage`・`DddModelDrivenDesign`・`DddHandsOnModeler`・`DddDeclarativeDesign` | DDD のページの 6 つのパネル |
| `BpmnPalettes`・`BpmnStyles`・`BpmnMethods`・`BpmnOverview` | BPMN のページの 4 つのパネル |
| `AccountMenus`・`AccountOperators`・`AccountPages` | アカウントのページの Menus・Operators・Pages |
| `MessagesModel` | メッセージのページの Model |
| `ScreenTransitionDiagram` | 画面遷移図 |
| `SystemConfigurationDiagram` | システム構成図 |

(`BridgeCockpit`・`Ddd*`・`Bpmn*`・`Account*`・`MessagesModel`・`ScreenTransitionDiagram`・`SystemConfigurationDiagram` は、`panels` では公開していません。名前でだけ使えます。`BridgeOverview`・`BridgeSchedule`・`Sogh*` は、`panels.bridge.Overview` のように、入れ子で公開しています)
名前の元は、`packages/ihub.core/src/components/panels/registry.js` です。
どのタブがどの名前を使っているかは、`packages/ihub.core/src/definitions/pages.js` にあります。

## data/ でタブとパネルを変える

0.16.0 以降は、ページのタブとパネルを、`data/ui/pages.json` にも書けます。
コードを書き換えずに、JSON を直すだけで、タブの名前を変える・消す・足す・初めに開くタブを決められます。
使うには、`@yanqirenshi/ihub.core` と `@yanqirenshi/ihub.srv` を、両方 0.16 以上にします。
(片方が 0.15 以前のときは、data/ の定義は効かず、これまでどおりの画面です)

形は、ページの id (`PAGE_*`) を鍵にしたオブジェクトです。
中身は、既定のページの定義 (`definitions/pages.js` の `PAGE_DEFS`) の 1 件と同じ形です。

```json
{
    "PAGE_API": {
        "tabs": {
            "selected": "dfd",
            "list": [
                { "code": "dfd",  "label": "DFD",  "panel": "AppDfd" },
                { "code": "wbs",  "label": "作業" },
                { "code": "help", "hidden": true }
            ]
        }
    },
    "PAGE_MY": {
        "frame": "tabs",
        "tabs": {
            "selected": "overview",
            "list": [
                { "code": "overview", "label": "概要", "panel": "DddOverview" },
                { "code": "wbs",      "label": "WBS",  "panel": "Wbs", "props": { "start_id": "1007" } }
            ]
        }
    }
}
```

| 項目 | 内容 |
|---|---|
| (鍵) | ページの id。`PAGE_` で始まる、大文字・数字・`_` |
| `frame` | `"tabs"` (タブのあるページ。書かなくてもかまいません) か `"component"` (0.17.0 以降。下の「ページの URL (path) とルート」) |
| `path`・`component` | ページの URL と、ページの部品の名前。(0.17.0 以降。下の「ページの URL (path) とルート」) |
| `tabs.selected` | 初めに開くタブの `code` |
| `tabs.order` | タブの `code` の並び。書いていないタブは、後ろに元の並びで付きます。(0.20.0 以降。下の「タブの並びと、自分だけのタブの表示」) |
| `tabs.list[]` | タブの一覧 |
| `tabs.list[].code` | 必須。タブの `code`。(URL の `?tab=`)。小文字・数字・`-` |
| `tabs.list[].label` | タブの名前 |
| `tabs.list[].panel` | パネルの名前。(`panel` の名前の一覧は、上の「パネルの名前」。アプリの名前は、下の「自分のパネルを名前で登録する」) 大文字で始まる英数字 |
| `tabs.list[].props` | パネルに渡す値。(JSON で書ける値だけ) |
| `tabs.list[].hidden` | `true` のとき、そのタブを消します |

書いていない項目は、既定のままです。
スキーマに無い項目 (`lable` などの書き間違い) は、`ihub-srv check` が止めます。

重ね方は、設定の `tabs` と同じです。(上の「`tabs[ページの id]` の重ね方」)

- ファイルが無いときは、`{}` と同じです。何も変わりません。(ファイルは、雛形にも置いてありません)
- 既定のページ (`PAGE_DEFS` にある id) に書いたときは、既定のタブに重ねます。`code` が同じタブは、書いた項目だけが変わります。(`panel`・`props` を書かなければ、既定のまま残ります。`props` は、書くと丸ごと置き換わります) 無い `code` は、末尾に足します。`hidden: true` は、そのタブを消します。`selected` は、上書きします。
- 既定に無いページの id を書くと、新しいページとして足せます。0.17.0 以降は、`path` も書くと、ルートも作られます。(下の「ページの URL (path) とルート」) `path` を書かないときは、アプリの Router に、`<TabbedPage pageId="PAGE_MY"/>` のルートを書きます。サイドメニューの項目は、data/ では足せません。
- 既定のタブを、全部入れ替えるときは、既定のタブを `hidden: true` で消して、別の `code` の新しいタブを足します。(`ui/pages` の 1 つのページの `list` には、同じ `code` を 2 つ書けません。`ihub-srv check` が誤りにします。消して同じ `code` で足し直す書き方は、設定の `tabs` の話です) 並びを変えるだけなら、`order` で書けます。(0.20.0 以降)
- タブの無いページの外枠 (plain)・メニューを data/ で決めることは、まだありません。
- 個人ごとに変える定義は、`data/local/pages.json` に書けます。(0.20.0 以降。下の「タブの並びと、自分だけのタブの表示」) `data/ui/pages.json` は、プロジェクトで共有します。

### 重なる順

タブの一覧は、次の順に重ねます。(後ろほど強い。どう重なったかは、アカウントのページの Pages タブで確かめられます。下の「Pages タブで、画面の定義を見る」)

1. 既定のページの定義 (`PAGE_DEFS`)
2. 設定の `tabs`
3. data/ の `ui/pages`
4. `data/local/pages.json` (自分だけ。0.20.0 以降。タブの表示・並び・初めに開くタブだけ。下の「タブの並びと、自分だけのタブの表示」)

共有の定義では、data/ が、いちばん強いです。
設定の `tabs` で決めたタブも、data/ で変えられます。
`local/pages` は、そのあとに重ねます。ただし、書けるのは、表示・並び・初めに開くタブだけです。
ルートとサイドメニューは、`local/pages` を見ません。

パネルの部品は、これまでどおりの順で探します。(設定の `panels[ページの id][code]` → `TabbedPage` の `panels` → タブの `panel` の名前)
そのため、設定の `panels[ページの id][code]` で部品を差し替えたタブは、data/ で `panel` の名前を変えても、変わりません。(これまでの書き方が、そのまま動くための決まりです)
これからは、部品を設定の `panels` で差し替えるよりも、`registry.panels` に名前で登録して、タブの `panel` で指す形をお勧めします。

### 形の合わないファイルのとき

- `npx ihub-srv check data` が、止まります。(スキーマに合わないとき。同じページの中で、タブの `code` が重なるときも止まります。別のページの同じ `code` は、かまいません)
- `ihub-srv check` は、`panel` の名前が、ihub.core の登録表やアプリの `registry.panels` にあるかは、確かめません。無い名前のタブは、画面に「パネル "X" がありません。」と出ます。
- 開いている画面で、エディタからファイルを直した瞬間に、形が合わなかったときは、画面の上にお知らせが出て、前の定義のままです。直すと、お知らせは消えます。
- 形の合わないまま、ブラウザを読み直したときは、画面が、崩れた所だけを捨てて、残りで描きます。捨てるときは、ブラウザのコンソールに、`console.warn` を出します。
  - 知らない項目 (書き間違い) は、その項目を捨てます。
  - 書き方の合わない `code` (大文字など) のタブは、そのタブを捨てます。
  - 書き方の合わない `panel` は、`panel` だけを捨てます。(タブは残ります。既定のタブに重ねるときは、既定の `panel` が残ります)
  - `label`・`props`・`hidden`・`selected`・`frame` の型の違うものは、その項目を捨てます。
  - `tabs.order` が配列でないときは、`order` ごと捨てます。文字列でない要素は、その要素を捨てます。`code` が重なっているときは、先の 1 つだけ使います。重ねたあとのタブに無い `code` は、読み飛ばします。(どれも、警告が出ます。`ihub-srv check` は、`order` の `code` の重なりを止めます)
  - ページがオブジェクトでないときは、そのページを捨てます。
- `path` が書き方に合わないとき (`/api/` で始まる・末尾が `/` など) は、`path` だけを捨てます。(`path` の重なりは、先のページを残します)
- `tabs` と `component` を両方書いた `frame: "component"` のページは、`tabs` を捨てます。`frame` が `"component"` でないのに `component` があるときは、`component` を捨てます。`frame: "component"` で、`component` が (既定にも) 無いページは、ルートを作りません。
- `component` だけを書いて `frame` が無い新しいページは、警告が出ます。`component` を捨てるので、タブの無い空の枠が出ます。
- 開発時 (`npm start`) は、同じ警告が、1 回の読み込みで 2 回ずつ出ることがあります。
- ページの id の書き方 (`PAGE_` で始まる大文字・数字・`_`) が合わないときは、`ihub-srv check` は止めます。画面では、警告を出さずに、使われないだけです。(画面は、描くページの id でだけ、定義を探すため)

## タブの並びと、自分だけのタブの表示 (`local/pages`)

0.20.0 以降は、タブの並び (`tabs.order`) を、設定・data/ に書けます。
また、自分だけの、タブの表示/非表示・並び・初めに開くタブを、`data/local/pages.json` に持てます。
(個人の設定です。`data/local/` は、git で共有しません)
使うには、`@yanqirenshi/ihub.core` と `@yanqirenshi/ihub.srv` を、両方 0.20 以上にします。

### タブの並び (`tabs.order`)

`tabs.order` は、タブの `code` の並びです。
並びだけを書きます。(タブは、足しも消しもしません)
書いていないタブは、後ろに、元の並びで付きます。

```json
{
    "PAGE_DATA": {
        "tabs": {
            "order": ["help", "er-diagram"]
        }
    }
}
```

この例は、/data (`PAGE_DATA`。既定のタブは `er-diagram`・`wbs`・`help`) の並びを、Help・ER図・WBS にします。(`wbs` は、書いていないので、後ろに付きます)

- 設定の `tabs[ページの id]` にも、`data/ui/pages.json` にも、`data/local/pages.json` にも書けます。
- 重なる順は、タブの一覧と同じです。(後ろの段ほど強い) いちばん後ろに書いた段の並びで決まります。
- タブを重ねたあとに並べます。`hidden: true` で消したタブは、並びに書いても、消えたままです。(警告は出ません)
- 初めに開くタブ (`selected`) が書かれていないときは、並べたあとの先頭のタブです。ただし、既定のページは、どれも `selected` を書いているので、並べ替えただけでは、初めに開くタブは変わりません。(例: /data で `order: ["help"]` だけを書くと、Help が先頭に並びますが、初めに開くのは、ER図のままです) 初めに開くタブを変えるときは、`selected` も書いてください。
- 次のものは、読み飛ばして、ブラウザのコンソールに `console.warn` を出します。(残りの `code` だけで、並びが決まります)
  - 配列でない `order`。(`order` ごと読み飛ばします)
  - 文字列でない要素。
  - `code` が重なっている要素。(先の 1 つだけ使います)
  - タブに無い `code`。

### 自分だけの表示 (`data/local/pages.json`)

形は、ページの id を鍵にしたオブジェクトです。
既定 (ihub.core の `PAGE_DEFS`・設定の `tabs`・`data/ui/pages` を重ねたもの) との違いだけを書きます。

```json
{
    "PAGE_DATA": {
        "tabs": {
            "selected": "help",
            "order": ["help", "er-diagram"],
            "list": [
                { "code": "wbs", "hidden": true }
            ]
        }
    }
}
```

この例は、/data で、WBS を隠して、並びを Help・ER図 にし、初めに Help を開きます。
(`code` は、そのページのタブの `code` です。無い `code` を書くと、読み飛ばして `console.warn` を出します)

| 書けるもの | 内容 |
|---|---|
| `tabs.selected` | 初めに開くタブの `code`。(隠したタブ・無いタブは指せません) |
| `tabs.order` | タブの `code` の並び。(上の「タブの並び」) |
| `tabs.list[]` の `{ code, hidden: true }` | そのタブを隠します |

書けないもの: `path`・`frame`・`component`・タブの `label`・`panel`・`props`・タブを足すこと。
(個人ごとに URL やパネルが変わると、リンクや話が通じなくなるためです。書いてあっても、使いません)
ルートとサイドメニューは、`local/pages` を見ません。

- ファイルが無いときは、何も変わりません。(ファイルは、雛形にも置いてありません)
- 重なる順は、既定 (`PAGE_DEFS`) → 設定の `tabs` → `data/ui/pages` → `local/pages` です。(いちばん最後が、いちばん強い。上の「重なる順」)
- `data/ui/pages` で隠したタブは、`local/pages` では扱いません。(自分だけの表示の表にも出ません)

### Pages タブで、自分だけの表示を変える

ファイルを直接書かなくても、アカウントのページ (`/account`) の Pages タブで変えられます。
ページを 1 つ選ぶと、その下に「自分だけの表示」の表が出ます。(`frame` が `tabs` のページ)

| 操作 | 内容 |
|---|---|
| 隠す・出す | タブを隠す・隠したタブを出す。(最後の 1 つは、隠せません) |
| 上へ・下へ | 並べ替え。(隠したタブは、とばします) |
| 初めに開く | 初めに開くタブを決める。(隠したタブは、選べません。初めに開くタブを隠すと、残った先頭のタブになります) |
| 保存 | 下書きを、`data/local/pages.json` に書く |
| 変更を捨てる | 下書きを、いまの状態に戻す |
| 元に戻す | そのページの自分だけの表示を、`local/pages` から消して、既定に戻す |

- 「保存」を押すまで、何も書き込みません。保存で、1 回だけ書きます。
- 書き込み先は、`data/local/pages.json` だけです。`data/ui/pages.json` は、変わりません。
- 書くのは、既定との違いだけです。(何も違わなければ、そのページは消えます)
- 読み直さなくても、反映されます。
- Pages タブの「出どころの印」に、「local/」が出ます。

### 守るタブと、隠せないとき

- アカウントのページの Pages タブは、「守るタブ」です。隠す・動かす操作は、出ません。(このタブから、直すため)
  - `local/pages` に手で `hidden` を書いても、読み飛ばして `console.warn` を出します。
  - 手で `order` を書くと、並びは効きます。(タブは残り、行けます)
- すべてのタブは、隠せません。すべてを隠す指定は、`hidden` を全部読み飛ばして `console.warn` を出します。
- `selected` が、隠れたタブや、無いタブを指すときは、読み飛ばして `console.warn` を出します。
- 前の段で隠したタブへの `hidden` は、黙って読み飛ばします。どの段にも無い `code` は、`console.warn` を出します。
- `hidden: true` の無いタブの項目は、何も重ねないので、読み飛ばします。(タブは、足せません)

### ほかの人や、ほかのツールが先に書き換えたとき

保存は、編集を始めたときの内容に対して書きます。
そのあとに、ほかで書き換えられていたときは、保存が止まり、「読み込み直してください」と出ます。(上書きはしません。下書きは残ります)
- 書き換えを、画面が先に知ったとき: 保存を押す前に、「編集を始めたあとに、ほかで変更されました。読み込み直してください。」と出て、「保存」が押せなくなります。
- 知らずに保存したとき: 保存が 412 で断られて、「読み込んだあとに、ほかで変更されています。読み込み直してください。」と出ます。
「読み込み直す」を押すと、いまのファイルで、下書きを始め直します。

### 古い ihub.srv と組んだとき

ihub.core だけを 0.20 に上げて、ihub.srv が 0.19 以前のときは、`local/pages` が無いのと同じで、画面は落ちずに、既定のままです。
保存しようとすると、「ihub.srv を上げてください」と出ます。
ihub.core と ihub.srv は、そろえて上げてください。

### ihub-srv check

`npx ihub-srv check data` が止めるのは、次のものです。

- スキーマに合わないもの。(書けない項目 (`path` など)・形の違い・`order` の `code` の重なり)
- 同じページの `tabs.list` で、`code` が重なるもの。

`ihub-srv check` は、既定のタブを知りません。
そのため、次のものは通ります。(画面が、`console.warn` を出して、読み飛ばします)

- 無い `code`。
- 守るタブの `hidden`。
- すべてを隠す指定。
- `hidden` の無い項目。

### 困ったとき

- 手で直して、戻れなくなったときは、`data/local/pages.json` の、そのページの所を消します。(またはファイルを消します) 既定に戻ります。
- ファイル全体がオブジェクトでないときは、コンソールに `console.warn` が出て、無視されます。(タブの無いページから、タブのあるページに戻るたびに、もう一度出ることがあります)
- JSON として壊れているときは、アプリ全体が「データを読み込めませんでした」になります。(ほかの `data/local` のファイルと同じ、これまでの動きです)
- 設定の `tabs.order` は、アプリの設定を変えて、アプリをビルドし直して (開発サーバーでは自動で)、読み込み直したときに反映されます。

## 自分のパネルを名前で登録する

0.16.0 以降は、アプリのパネルを、設定の `registry.panels` に、名前で登録できます。
登録した名前は、タブの `panel` (data/ の `ui/pages`・設定の `tabs`) で使えます。

```jsx
import Dfd from './components/panels/Dfd.js';

// 部品は、モジュールの中で 1 つだけ作る。
const config = {
    // (省略)
    registry: { panels: { AppDfd: Dfd } },
};
```

```json
{ "PAGE_BATCHS": { "tabs": { "list": [{ "code": "dfd", "label": "DFD", "panel": "AppDfd" }] } } }
```

- 名前は、大文字で始まる英数字です。(例: `AppDfd`)
- ihub.core のパネルの名前 (上の「パネルの名前」) と同じ名前は、使えません。起動したときに、「IHub の設定の registry.panels の Wbs は、iHub のパネルと同じ名前です。アプリの名前を前に付けるなどして、別の名前にしてください。(例: AppWbs)」のエラーで止まります。(ihub.core が、あとから同じ名前のパネルを足したときも、黙って入れ替わらないようにするためです) アプリの名前を前に付ける (`AppDfd`・`UkiyoDfd` など) ことをお勧めします。
- 部品が無い (`undefined`) ときも、起動したときに、エラーで止まります。
- 部品は、`({ ...props, tab })` を受け取る関数の部品です。(`panels` で渡すものと同じ)
- ihub.core の名前の一覧は、`import { PANEL_NAMES } from '@yanqirenshi/ihub.core'` で読めます。(文字列の配列。部品の表そのものは、公開していません)

## ページの URL (path) とルート

0.17.0 以降は、ページの URL (`path`) も、`data/ui/pages.json` に書けます。
ルートは、ページの定義から作ります。(コードで `<Route>` を書かなくても、ページを足せます)
使うには、`@yanqirenshi/ihub.core` と `@yanqirenshi/ihub.srv` を、両方 0.17 以上にします。

```json
{
    "PAGE_MY": {
        "path": "/my-page",
        "frame": "tabs",
        "tabs": { "list": [{ "code": "wbs", "label": "WBS", "panel": "Wbs" }] }
    },
    "PAGE_MY_NOTE": {
        "path": "/my-note/:name",
        "frame": "component",
        "component": "AppNote"
    }
}
```

| 項目 | 内容 |
|---|---|
| `path` | ページの URL。文字列か、空でない配列。配列のときは、先頭が、そのページの URL です。(ほかの要素も、同じページを開く URL です) |
| `frame` | `"tabs"` (タブのあるページ。`<TabbedPage pageId/>` で描く) か `"component"` (ページの部品を、名前で指す)。書かないときは、`"tabs"` です |
| `component` | `frame` が `"component"` のときの、ページの部品の名前。大文字で始まる英数字 |

`path` の書き方:

- `/` で始めます。区切りごとに、小文字・数字・`-`・`.` か、`:名前` (URL のパラメータ。小文字と `_`) を書きます。(例: `/my-page`・`/my-note/:name`)
- 末尾に `/` は付けられません。`/api/` で始まる `path` も、書けません。(API の URL と重なるため)
- `frame: "component"` には、`tabs` を一緒に書けません。`frame` が `"component"` でないときは、`component` を書けません。`frame: "component"` には、`component` が要ります。

### ルートを作る (`<PageRoutes>`)

アプリの `src/Router.js` は、`<PageRoutes/>` 1 つにできます。(0.17.0 以降の雛形の `Router.js` は、これです)

```jsx
import React from 'react';
import { Route } from 'react-router-dom';
import { PageRoutes } from '@yanqirenshi/ihub.core';
import MyPage from './components/pages/MyPage.js';

export default function Router () {
    return (
        <PageRoutes>
          {/* アプリが手書きで足すルート。定義のルートより先に見る */}
          <Route path='/my-page' element={<MyPage/>} />
        </PageRoutes>
    );
}
```

- `<PageRoutes>` の中に書いた `<Route>` は、定義のルートより先に見ます。同じ `path` なら、手書きが勝ちます。
- ルートに合わない URL は、これまでどおり、何も描きません。
- 手書きの `Router.js` (`pages.*`・`docPages.*` を `<Route>` で並べる形) も、そのまま動きます。(`pages.*`・`docPages.*` は、これまでどおり公開しています)
- 設定 (`config`) には、ページ (`path`) を書く場所は、まだありません。ページを足すのは、data/ か、`<PageRoutes>` の中の `<Route>` です。

### ページの部品を名前で登録する (`registry.pages`)

`frame: "component"` のページの部品は、設定の `registry.pages` に、名前で登録します。

```jsx
import Note from './components/pages/Note.js';

// 部品は、モジュールの中で 1 つだけ作る。
const config = {
    // (省略)
    registry: { pages: { AppNote: Note } },
};
```

- 名前は、大文字で始まる英数字です。(例: `AppNote`)
- ihub.core のページの部品の名前 (下の一覧。`PAGE_COMPONENT_NAMES`) と同じ名前は、使えません。起動したときに、「IHub の設定の registry.pages の Wbs は、iHub のページの部品と同じ名前です。…」のエラーで止まります。アプリの名前を前に付ける (`AppNote` など) ことをお勧めします。
- ページの部品は、props を受け取りません。(`<Note/>` と描きます) URL のパラメータは、部品が `useParams()` で読みます。
- 登録表に無い名前のページは、枠 (サイドメニューとドック) は出したまま、「ページの部品 "X" がありません。」と出ます。
- ihub.core の名前の一覧は、`import { PAGE_COMPONENT_NAMES } from '@yanqirenshi/ihub.core'` で読めます。(文字列の配列)

### ihub.core のページの id

`PAGE_DEFS` には、タブのページ 18 個に加えて、タブの無いページ (`frame: "component"`) 20 個があります。
タブのページの `path` は、下の「ページの id」の表 (ihub.core の README) のとおりです。(`PAGE_SCRUM` だけは、`path` が 7 本の配列で、先頭が `/scrum` です)

| ページの id | `path` | `component` |
|---|---|---|
| `PAGE_HELP` | `/help` | `Help` |
| `PAGE_WBS` | `/wbs` | `Wbs` |
| `PAGE_WBS_NODE` | `/wbs/:wbs_id` | `WbsNode` |
| `PAGE_SCRUM_PROJECT` | `/scrum/users/:login/projects/:number` | `ScrumProject` |
| `PAGE_SCRUM_PROJECT_ITEM` | `/scrum/users/:login/projects/:number/items/:id` | `ScrumProjectItem` |
| `PAGE_SYSTEMIC_DESIGN` | `/systemic-design` | `SystemicDesign` |
| `PAGE_SYSTEMIC_DESIGN_CONTENTS` | `/systemic-design/:name` | `SystemicDesignContents` |
| `PAGE_ACTIONS` | `/actions` | `Actions` |
| `PAGE_SYSTEM_DYNAMICS` | `/system-dynamics` | `SystemDynamics` |
| `PAGE_AUTH` | `/auth` | `Auth` |
| `PAGE_DOCS_CLASSES` | `/class-diagram` | `DocsClasses` |
| `PAGE_DOCS_CUSTOMER_JOURNEY_MAP` | `/customer-journey-map` | `DocsCustomerJourneyMap` |
| `PAGE_DOCS_ER` | `/er` | `DocsER` |
| `PAGE_DOCS_PAD` | `/pad` | `DocsPAD` |
| `PAGE_DOCS_PROCEDURES` | `/procedures` | `DocsProcedures` |
| `PAGE_DOCS_SCREEN_TRANSITION_DIAGRAM` | `/screen-transition-diagram` | `DocsScreenTransitionDiagram` |
| `PAGE_DOCS_TM` | `/tm` | `DocsTM` |
| `PAGE_DOCS_UML` | `/uml` | `DocsUML` |
| `PAGE_DOCS_USE_CASE` | `/use-case` | `DocsUseCase` |
| `PAGE_DOCS_USER_SCENARIO` | `/user-scenario` | `DocsUserScenario` |

(`Docs` で始まる部品の名前は、`docPages.*` の名前の前に `Docs` を付けたものです。docs の Class 図の URL は、`/classes` ではなく、`/class-diagram` です)

### サイドメニューの項目に page を書く

0.18.0 以降は、サイドメニューの項目 (`src/config/ACCOUNT_MENUS.js`) に、`url` のかわりに、`page` (ページの id) を書けます。
`url` は、ihub.core が、ページの定義の `path` (配列なら先頭) から作ります。
data/ で `path` を変えても、メニューが追いつきます。(`url` を書き直さなくてかまいません)

```js
{ code: 'markets', page: 'PAGE_MARKETS', label: '市場', icon: ICONS.markets },
```

| 書き方 | 動き |
|---|---|
| `page` だけ | ページの `path` から、`url` を作ります |
| `url` だけ | これまでどおり、その `url` です |
| `page` と `url` の両方 | `page` が先です。(`page` が解けないときだけ、`url` を使います) |

`page` が解けない項目は、次のとおりです。
`url` があれば、`url` を使います。
`url` が無ければ、ブラウザのコンソールに警告を出して、その項目を外します。(押しても開けない項目を、出さないためです)

- `page` の id が、どのページの定義にも無い。
- そのページに、`path` が無い。(data/ で、タブだけを重ねたページなど)
- そのページの先頭の `path` に、`:パラメータ` がある。(`PAGE_WBS_NODE` の `/wbs/:wbs_id` など。押しても開けません)
- `page` が、文字列でない。

`page` も `url` も無い項目も、警告を出して外します。
メニューの `code`・並び・`active`・個人の設定 (`data/local/account_menus.json`) は、これまでどおりです。

サイドメニューで強調する項目は、次の順で決めます。

1. いま出しているページの id と、`page` が同じ項目。(開いているメニューのページ (iHub・Docs・Etc) の中を先に探します)
2. 見つからないときは、URL の頭 (`/business/xxx` なら `/business`) と、項目の `url` が同じ項目。(`page` から作った `url` も、同じに比べます)
3. それでも見つからないときは、先頭の項目。(メニューに無いページ・個人の設定で隠した項目のページ)

そのため、data/ で `path` を変えたページも、メニューの強調が、ページの id で見つかります。
手書きの `<Route>` のページは、ページの id が無いので、2 から決めます。

注意:

- 1 つのメニューのページ (iHub・Docs・Etc のどれか 1 つ) の中に、同じ `url` になる項目を、2 つ置かないでください。(同じページを指す `page` を 2 回書く・`page` と `url` で同じ先を指す、など。メニューの部品が `url` を `key` に使うので、React のエラーが出ます。`wbs` のように、別のメニューのページに、同じ `code` の項目を置くのは、かまいません)
- 古い ihub.core (0.17 以前) は、`page` を知りません。`page` だけの項目は、`url` が無いので、押しても移れません。`page` と `url` の両方を書くと、どちらの版でも動きます。(雛形の `package.json` は、0.18 以上を指します)

### 決まりと注意

- `path` が重なるときは、`ihub-srv check` が止めます。(別のページの間でも、配列の中でも)
- 既定のページと同じ `path` を data/ に書いたときは、`ihub-srv check` は通ります。画面は、警告を出して、既定のページを残します。(data/ のページは、使われません)
- 既定の `frame: "component"` のページの部品を差し替えるときは、`frame: "component"` も一緒に書きます。(`component` だけを書くと、`ihub-srv check` が止めます)
- data/ で、既定のページの `path` を変えると、新しい URL で開けます。サイドメニューの項目が `page` を書いているときは、メニューも、新しい URL に追いつきます。(上の「サイドメニューの項目に page を書く」) `url` だけを書いた項目は、元の URL のままなので、メニューから行くと、何も出ません。`page` に替えるか、`url` を新しい URL に直してください。
- `/:x` のように、先頭がパラメータの `path` は、`ihub-srv check` を通ります。知らない 1 段の URL を、すべて拾います。
- 古い `ihub-srv` (0.16 以前) の `check` は、`path` を書いた `ui/pages` を止めます。

## Pages タブで、画面の定義を見る

0.19.0 以降は、アカウントのページ (`/account`) の Pages タブで、画面の定義を見られます。
ページのタブ・パネル・URL が、既定 (`PAGE_DEFS`)・設定 (`config`)・data/ (`data/ui/pages.json`) のどこで決まったかが、一目で分かります。
「data/ に書いたのに、画面が変わらない」ときに、重なった結果を確かめられます。
共有の定義は、見るだけです。(変えるのは、これまでどおり、`data/ui/pages.json` や設定です)
0.20.0 以降は、このタブで、自分だけのタブの表示と並びを変えられます。(`data/local/pages.json` に書きます。下の「タブの並びと、自分だけのタブの表示」)

タブの上の「ページ」「パネル」で、見る表を切り替えます。

### ページ

ページの一覧が出ます。(1 行が 1 ページ)

| 列 | 内容 |
|---|---|
| id | ページの id |
| path | ページの URL。複数あるときは、先頭と「+ 個数」 |
| frame | `tabs` か `component` |
| component | `frame` が `component` のページの、部品の名前 |
| タブ | タブの数 |
| どこから | そのページの定義が重なっている段 |

行を押すと、下に、そのページの中身が出ます。

- `path`・`frame`・`component`・初めに開くタブ (`selected`)。
- タブの一覧。タブごとに、`code`・`label`・`panel`・`props`・`hidden` と、そのタブを足した段。
- 並び (`tabs.order`) を書いた段。(0.20.0 以降。書いていないときは、出ません)
- 消されたタブ。(`hidden: true` で消したタブ) 薄く「消されています」と出て、消した段が付きます。

### 出どころの印

項目の横に付く印は、その値を、どの段で決めたかです。

| 印 | 意味 |
|---|---|
| 既定 | ihub.core のページの定義 (`PAGE_DEFS`) |
| 設定 | アプリの設定の `tabs` |
| data/ | `data/ui/pages.json` |
| local/ | `data/local/pages.json` (自分だけ。0.20.0 以降) |

重なる順は、既定、設定、data/、local/ です。(後ろほど強い。上の「重なる順」) 項目ごとに、いちばん後ろの段の印が付きます。
たとえば、既定のタブの `label` だけを data/ で書き換えると、`label` に「data/」が付き、`panel` には「既定」が付いたままです。
タブを足した段は、「どこから」の欄に、「タブ 既定」のように出ます。

「登録表に無い」の印は、`panel` (`component`) の名前が、登録表にないときに付きます。(ihub.core の登録表と、アプリの `registry.panels`・`registry.pages`)
このタブは、「パネル "X" がありません。」と出るタブです。名前の書き間違いを、ここで見つけられます。

### 設定の panels で差し替えたタブ

設定の `panels[ページの id][タブの code]` で部品を差し替えたタブは、実際に描かれるのが、その部品です。(定義の `panel` ではありません)
そのため、`panel` の欄には、差し替えた部品の名前と、「設定」の印、「設定の panels で差し替え」が出ます。
その下に、もとの定義の `panel` の名前が、「定義: …」と並びます。

差し替えた部品の名前は、次の順で決めます。

1. 登録表 (ihub.core の登録表と、アプリの `registry.panels`) に、同じ部品があれば、その登録名。
2. 登録表に無ければ、部品の `displayName`。
3. どちらも無ければ、「(設定の部品)」。(名前は決まりません)

名前を出したいときは、部品を `registry.panels` に登録するか、部品に `displayName` を付けます。
(関数の名前では、決めません。本番のビルドでは、関数の名前が縮むためです。開発と本番で、出方が変わらないようにしています)

### パネル

パネルの一覧が出ます。(1 行が 1 つの名前)

| 列 | 内容 |
|---|---|
| パネル | パネルの名前 |
| 登録表 | `ihub.core` (ihub.core の登録表)・アプリ (`registry.panels`)・設定の panels で差し替え (登録表に無い部品)。登録表に無い名前を使っているときは、「登録表に無い」の印 |
| 使っているタブ | どのページのどのタブで使っているか。(ページの id / `code`) 使っていないパネルは「-」 |

設定の `panels` で差し替えたタブは、差し替えた部品の名前の行に数えます。(定義の `panel` の名前の行には、数えません)

### 反映と注意

- `data/ui/pages.json` と `data/local/pages.json` を直すと、ブラウザを読み直さなくても、この表が追いつきます。
- `data/` の JSON が、フォーマットに合っていないときは、開いている画面には反映されず、お知らせが出ます。(これは、これまでの決まりです。直すと、お知らせが消えて、追いつきます)
- ブラウザを読み直すと、お知らせは出ません。合わない項目だけを読み飛ばして (コンソールに警告が出ます)、残りが反映されます。(お知らせは、ファイルが変わったときだけ届きます) 読み直して出たからといって、`data/` が正しいとは限りません。`npx ihub-srv check data` で確かめてください。
- 表は、反映されている定義を出します。
- 画面が実際に使う定義と、同じ重ね方で作っています。(ルートとタブを作る処理と、同じ関数です)
- 設定の `tabs` と `panels` は、アプリの設定を変えて、アプリをビルドし直して (開発サーバーでは自動で)、読み込み直したときに反映されます。(`ihub-srv --static build` で使うときは、ビルドし直しが要ります)

## Help を差し替える

`config.help.sections` に、部品の配列を渡すと、Help のページの内容 (縦に並ぶスライド) が変わります。
各部品は、`{ size }` (画面に収まる大きさ `{ w, h }`) を受け取ります。
既定は、iHub の 3 つです。

```jsx
import Section01 from './components/help/Section01.js';
import Section02 from './components/help/Section02.js';

const config = {
    // (省略)
    help: { sections: [Section01, Section02] },
};
```

セクションの中の 1 枚のスライドは、`HelpSlide` (`@yanqirenshi/ihub.core` が export します。0.2.4 以降) で作れます。
`HelpSlide` は、画面に収まる大きさ (`size`) の枠の中に、子要素を出します。
セクションは、`@splidejs/react-splide` の `Splide` で、スライドを並べます。(`@splidejs/react-splide` は、アプリの `dependencies` に、iHub 本体と同じ版の範囲 (`^0.7.12`) で入れてください)

```jsx
import { Splide } from '@splidejs/react-splide';
import '@splidejs/react-splide/css';
import { HelpSlide } from '@yanqirenshi/ihub.core';

export default function Section01 ({ size }) {
    return (
        <Splide options={ { rewind: true } } aria-label="Help">
          <HelpSlide size={size}>
            <h2>はじめに</h2>
            <p>この画面の使い方です。</p>
          </HelpSlide>
        </Splide>
    );
}
```

## ページを足して、サイドメニューに出す

例として、`/my-page` に「自分のページ」を足します。

### 1. ページの部品を作る

`src/components/pages/MyPage.js` を作ります。
`Frame` で囲むと、サイドメニューとドックが付きます。

```jsx
import React from 'react';
import Container from '@mui/material/Container';

import { Frame } from '@yanqirenshi/ihub.core';

export default function MyPage () {
    return (
        <Frame>
          <Container maxWidth="lg" sx={{pt:5}}>
            自分のページです。
          </Container>
        </Frame>
    );
}
```

### 2. URL を決める

0.17.0 以降は、`data/ui/pages.json` に、`path` とページの部品の名前を書きます。
部品は、設定の `registry.pages` に、名前で登録します。(詳しくは、上の「ページの URL (path) とルート」)

```jsx
// src/index.js の設定
registry: { pages: { AppMyPage: MyPage } },
```

```json
{ "PAGE_MY": { "path": "/my-page", "frame": "component", "component": "AppMyPage" } }
```

`src/Router.js` が `<PageRoutes/>` のときは、これだけで、ルートが出来ます。
(ihub.core と ihub.srv を、両方 0.17 以上にします)

これまでどおり、`src/Router.js` に、ルートを足すこともできます。
`<PageRoutes>` の中に書くと、定義のルートより先に見ます。

```jsx
import MyPage from './components/pages/MyPage.js';

// <PageRoutes> の中 (手書きの Router.js のときは <Routes> の中) に足す
<Route path='/my-page' element={<MyPage/>} />
```

### 3. サイドメニューに項目を足す

`src/config/ACCOUNT_MENUS.js` の項目の一覧 (`MAIN` など) に、項目を足します。
ページの id を `page` に書くと、`url` は、そのページの `path` から作られます。(0.18.0 以降。手順 2 で、`path` を data/ に書いたとき)

```js
const MAIN = [
    // (省略)
    { code: 'my-page', page: 'PAGE_MY', label: '自分のページ', icon: ICONS.data },
];
```

これまでどおり、`url` を書くこともできます。(手順 2 で、`Router.js` に `<Route>` を書いたときなど)

```js
{ code: 'my-page', url: '/my-page', label: '自分のページ', icon: ICONS.data },
```

`page` の解け方・強調の決め方・注意は、上の「サイドメニューの項目に page を書く」にあります。

同じファイルの `ACCOUNT_MENU_PAGES` で、どのページ (iHub・Docs・Etc) に出すかを決めます。

```js
export const ACCOUNT_MENU_PAGES = [
    {
        label: 'iHub',
        items: [
            // (省略)
            { code: 'my-page', active: true },
        ],
    },
    // (省略)
];
```

- `code` は、ほかの項目と重ならないようにします。(重なると、起動したときにエラーになります)
- `active` は、表示するかどうかの既定値です。
- 先頭のページを、初めに開きます。
ページの名前 (`label`) は、アプリの名前などに変えてかまいません。

### 4. アイコンを足す (必要なとき)

`src/config/ICONS.js` に、SVG のパス (viewBox が `0 0 24 24` のもの) で、アイコンを足します。

```js
const ICONS = {
    // (省略)
    myPage: icon("M3 13h8V3H3zm0 8h8v-6H3z"),
};
```

## ドックのボタンを変える

ドックのボタンは、次の 3 つのファイルで決まります。

| ファイル | 内容 |
|---|---|
| `src/config/OPERATOR_ITEMS.js` | ボタンの一覧 (code・ラベル) |
| `src/operators/Operators.js` | ボタンの code ごとに、吹き出しの中身を選ぶ |
| `src/operators/labels.js` | ボタンのアイコン (Manipulater が持っていないもの) |

ボタンを足すときは、3 つを合わせて変えてください。
この 3 つは、`src/index.js` の設定の `operators` で iHub に渡しています。
アイコンの色には、ドックの色 (`src/operators/dockColor.js`。配色の主の色) を使います。
GitHub のボタンの吹き出し (Issue の追加) は、ihub.core の部品 [ProjectItemForm](#/components/assemblies/ProjectItemForm) を使います。(0.5.0 以降の雛形。`Operators.js` が `<ProjectItemForm root={root}/>` を描きます)

### タブを開いている間だけ、ドックに丸を足す

0.12.0 以降は、タブ (やページ) の部品の中で `useDockOperator` を呼ぶと、その部品が表示されている間だけ、ドックの右端に丸を足せます。
艦橋の Overview のタブの「要素の追加」の丸は、これで足しています。([Overview](#/components/panels/bridge/Overview))

```jsx
import AddIcon from '@mui/icons-material/Add';
import { Leaf } from '@yanqirenshi/manipulater';
import { useDockOperator } from '@yanqirenshi/ihub.core';

// 丸を押したときの吹き出し。(root は、ドックの丸の位置と大きさ)
function MyLeaf ({ root }) {
    const w = 400, h = 300, branch_h = 33;
    const x = root.position.x + (root.size.w / 2) - (w / 2);
    const y = root.position.y - branch_h - h;

    return (
        <Leaf x={x} y={y} w={w} h={h}>
          {/* 吹き出しの中身 */}
        </Leaf>
    );
}

export default function MyPanel () {
    useDockOperator({
        code:  'my-add',                                // 丸の名前 (ドックの丸の code は 'ihub.core:my-add' になる)
        label: '追加',                                   // ツールチップの文
        Icon:  AddIcon,                                 // アイコンの部品
        leaf:  ({ root, close })=> <MyLeaf root={root}/>,  // 丸を押したときの吹き出し
    });

    return <div>(パネルの中身)</div>;
}
```

- 部品が表示されたときに丸を足し、消えたとき (タブ・ページを離れたとき) に丸を消します。
- 丸の数が変わると、ドックは、丸を中央にそろえて並べ直します。
- 丸を押したときの吹き出しは、`leaf` が描きます。(設定の `operators.Leafs` には回しません)
  `leaf` には、`root` (ドックの丸の位置と大きさ) と、`close()` (吹き出しを閉じる関数) が渡ります。
- アイコンは、ihub.core が描きます。(設定の `operators.labels` が知らない code でも出ます)
- 吹き出しを出したまま部品が消えたときは、選択も外します。
- 画面の枠 (`Frame`) の中でだけ働きます。
- 設定の `operators` (丸の一覧・`Leafs`・`labels`) の形は、変わりません。

## 見た目を変える

### アプリの配色

`src/config/COLORS.js` に 4 つの色を書くと、アプリの配色をまとめて決められます。
色は、CSS の色 (`'#rrggbb'`) で書きます。
`null` のときは、それぞれの部品のこれまでの色になります。

| 名前 | 使うところ |
|---|---|
| `base` (地の色) | 画面の背景、CSS のクラス `theme-color1〜5` |
| `main` (主の色) | 文字、MUI の primary (タブ・スイッチなど)、ドックのボタンと吹き出しの枠、サイドメニューの背景、CSS のクラス `text-color1` |
| `sub` (補助の色) | 補助の文字 (MUI の text.secondary)、区切りの線、CSS のクラス `text-color2` |
| `accent` (差し色) | MUI の secondary、CSS のクラス `pair-color1〜5` |

iHub は、「梅紫と藤鼠」の配色にしています。

```js
const COLORS = {
    base: '#F4F1F6',   // 白藤
    main: '#574C57',   // 滅紫
    sub: '#A6A5C4',    // 藤鼠
    accent: '#9D5B8B', // 梅紫
};
```

- サイドメニューの背景は、`ACCOUNT_MENU_COLORS.js` の `background` を決めたときは、そちらを使います。
iHub は、サイドメニューを差し色の梅紫にするため、`background` に `{ r: 157, g: 91, b: 139 }` を書いています。
- ドックの選んでいないボタンの色 (灰色) は、変えられません。(@yanqirenshi/manipulater で決まっています)
- 部品のコードに直接書いてある色は、配色の設定では変わりません。

### サイドメニューの色

`src/config/ACCOUNT_MENU_COLORS.js` で、サイドメニューの背景の色と、文字の色を決めます。
iHub 本体 (`node_modules/` の中) を直す必要はありません。

| 項目 | 書き方 | 内容 |
|---|---|---|
| `background` | `{ r, g, b }` (0〜255) | 背景の色です。選択中の項目は白い背景になり、この色が文字の色になります。 |
| `text` | CSS の色 (`'#2b2b2b'` など) | 文字とアイコンの色です。背景が明るくて、白い文字が読みにくいときにだけ決めます。 |
| `avatar` | CSS の色 | メニューを開いているときの、アカウントの円 (アバターの周り) の色です。`null` のときは、配色の差し色 (`accent`) になります。(`accent` も `null` のときは、これまでの水色) |

`background` が `null` のときは、配色の主の色 (`COLORS.js` の `main`) を使います。
どちらも `null` のときは、iHub の既定の色 (紫の背景に、白い文字) になります。

背景を暗い色にするときは、`background` だけを決めます。
文字とアイコンは、白のままです。

```js
const ACCOUNT_MENU_COLORS = {
    background: { r: 3, g: 57, b: 115 },
    text: null,
};
```

背景を明るい色にするときは、`text` に暗い色を決めます。

```js
const ACCOUNT_MENU_COLORS = {
    background: { r: 255, g: 217, b: 0 },
    text: '#2b2b2b',
};
```

- `text` は、選択中の項目とページの一覧 (どちらも白い背景) の文字にも使います。
白い背景でも読める、暗い色にしてください。
- `text` を決めると、アイコンは白く反転せずに、SVG の色のまま表示されます。
SVG に色を付けていないときは、黒になります。

`text` を決めたときに、アイコンを文字と同じ暗い色にするには、`src/config/ICONS.js` の `<svg>` に `fill` を付けます。

```js
function icon (d, fillRule) {
    // (省略)
    return 'data:image/svg+xml,' + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#2b2b2b">${path}</svg>`
    );
}
```

### 図のグリッド線を描く

d3.* で描く 7 つの図は、**既定では、背景にグリッド線を描きません。** (0.7.0 以降。0.6.x までは、ER 図・TM 図・クラス図などに、グリッド線を描いていました)
描きたい図は、設定の `diagrams` で、図ごとに `grid: { draw: true }` を書きます。

```jsx
const config = {
    // (省略)
    diagrams: {
        er: { grid: { draw: true } },                  // ER 図だけ、グリッド線を描く
        std: { grid: { draw: true, span: 50 } },       // 画面遷移図は、間隔 50 で描く
    },
};
```

| 図 | `diagrams` の名前 | 描くライブラリ |
|---|---|---|
| ER 図 | `er` | d3.er |
| TM | `tm` | d3.ter |
| クラス図 | `classes` | d3.classes (`draw` だけを読む) |
| 画面遷移図 | `std` | d3.sitemap |
| システム構成図 | `scd` | d3.deployment |
| 艦橋の Overview | `overview` | d3.unchi |
| 艦橋の Schedule | `schedule` | d3.yabane |

| `grid` の項目 | 内容 | iHub の既定 |
|---|---|---|
| `draw` | `true` にすると、グリッド線を描く | `false` |
| `size` | グリッドを描く範囲 (原点から上下左右に、この大きさまで) | d3.* の既定 (`10000`) |
| `span` | グリッドの間隔 | d3.* の既定 (`100`) |

- 既定の `{ draw: false }` に、設定の `grid` を重ねて、d3.* に渡します。`{ size, span }` だけを書いたときは、描かないままです。
- 図ごとに、別々に設定できます。(1 つだけ描くと、ほかは描きません)
- 0.6.x までに `{ draw: false }` を書いてグリッド線を消していたアプリは、そのままで構いません。(消しても同じです)
- 0.6.x までグリッド線を出していて、これからも出したいアプリは、`{ draw: true }` を書きます。
- (設定で `grid` を渡せるのは、ER 図・TM 図が 0.2.5 以降、クラス図が 0.6.0 以降、ほかの 4 つの図が 0.7.0 以降です)

### クラス図の見出しの色

クラス図の箱の見出し (クラス名の行) は、設定の `diagrams.classes.header` で、クラスの項目の値ごとに塗り分けられます。(0.6.0 以降)
雛形のアプリは、`layer` の値で塗り分けます。

```jsx
const config = {
    // (省略)
    diagrams: {
        classes: {
            header: {
                by: 'layer',                    // クラスのレコード (classes/classes.json) の項目。ドット区切りのパスでもよい
                colors: {                       // 項目の値 → 色
                    domain:      '#fde68a',     // 文字列は、見出しの背景の色
                    application: '#fecaca',
                    adapter:     '#bbf7d0',
                    framework:   { background: { color: '#1e3a8a' }, font: { color: '#ffffff' } },   // d3.classes の header の形でもよい
                },
            },
        },
    },
};
```

- `colors` に無い値のクラスと、`by` の項目が無いクラスは、塗りません。(白のまま)
- クラスのレコードに `header` (d3.classes の形。`{ background: { color }, font: { color } }`) を書くと、設定の色に重ねます。(レコードのほうを優先します)
- 色は、データには書きません。(色を変えるときに、データを書き換えなくて済むように)

### そのほかの見た目

`src/index.css` に、CSS を書きます。
`src/index.css` は、iHub の CSS (`@yanqirenshi/ihub.core` の `index.css`) のあとに読み込むので、iHub の見た目を上書きできます。
(`src/index.js` で、`<IHub>` を import したあとに、`import './index.css'` を書きます)

## アプリが足した図の位置を覚える

iHub の 7 つの図 (0.3.x までは 5 つ、0.5.x までは 6 つ) は、動かした位置と拡大の度合いを、ブラウザに覚えます。([図の編集](#/diagrams) の「図の位置と拡大を覚える」)
アプリが足したパネルの図 (d3.* の `Rectum`) でも、`useDiagramView` で同じように覚えられます。(0.2.7 以降)

```jsx
import React from 'react';
import { Rectum } from '@yanqirenshi/d3.dfd';
import { useDiagramView } from '@yanqirenshi/ihub.core';

const INITIAL_VIEW = { k: 1.0, x: 0.0, y: 0.0 };

function Diagram ({ data }) {
    // 図の code。アプリの図ごとに、ほかと重ならない名前にする。(iHub の図は er・tm・classes・std・scd・overview・schedule:d・schedule:w・schedule:M)
    const bindView = useDiagramView('dfd');
    const [rectum, setRectum] = React.useState(null);

    React.useEffect(()=> {
        const r = new Rectum({ transform: INITIAL_VIEW });

        bindView(r);      // 覚えた位置があれば、その位置に戻す。操作が終わるたびに、覚える

        r.data(data);

        setRectum(r);
    }, [bindView, data]);

    // (省略) rectum を、図の部品に渡して描く
}
```

- `bindView(rectum)` は、`Rectum` を作ったあと、`data()` を呼ぶ前に呼びます。図を作り直すたびに呼ぶと、覚えた位置で作り直されます。
- 覚えたものが無い (初めて開く)・壊れている・`localStorage` が使えないときは、何もしません。`Rectum` の初めの位置 (`transform`) のままです。
- 鍵は、`ihub:{app.name}:view:{code}` です。
- `Rectum` のコンストラクタに `view`・`onViewChange` を渡す必要はありません。作ったあとに `bindView` を呼べば、位置を戻すことと、操作のたびに覚えることの両方を行います。
- `Rectum` が `view`・`onViewChange` を持つ必要があります。(`@yanqirenshi/assh0le` 0.5.9 以降。iHub の `dependencies` に入っています。古い `package-lock.json` のアプリは、`npm install` で更新されます)

## 自分の図で、インスペクタを開くクリックを見分ける

iHub の 7 つの図は、Ctrl + クリック (Mac は ⌘ + クリック) でインスペクタを開きます。(0.11.0 以降。[図の編集](#/diagrams) の「要素の中身を見る」)
アプリが足した図でも、`inspectClick`・`isInspectClick` で、同じ見分け方を使えます。

```jsx
import { inspectClick, isInspectClick } from '@yanqirenshi/ihub.core';

// d3.* の click のコールバックを作る。
//   1 つ目: Ctrl か ⌘ を押しているときに呼ぶ (インスペクタを開く)
//   2 つ目: それ以外のクリックのときに呼ぶ (任意。無ければ、何もしない)
const click = inspectClick(
    (d)=> openInspector(d),
    (d)=> navigate(d.url),
);

// MouseEvent が、インスペクタを開くクリック (Ctrl か ⌘ を押している) か
isInspectClick(event);   // true / false
```

- `inspectClick` は、コールバックの最後の引数を、DOM の MouseEvent として見ます。(d3.* の `click` のコールバックは、どれも最後に MouseEvent を渡します)
- 開くと決めたときは、1 つ目の関数を呼ぶ前に、`event.preventDefault()` を呼びます。(リンクを持つ要素で、ブラウザがリンクを開くのを止めるため)

## アプリの名前を出す

画面などに出る名前は、次のところで変えます。

| ファイル | 変えるところ | 出るところ |
|---|---|---|
| `src/config/ACCOUNT_MENUS.js` | 先頭のページの `label` | サイドメニューのページの名前 |
| `data/wbs/projects.json` | プロジェクトの `name` | WBS の最上位のノード |
| `public/index.html` | `<title>` | ブラウザのタブ |
| `package.json` | `name` | パッケージの名前 (`npm start` のログなど) |

