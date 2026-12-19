# データの管理

## データの置き場所

設計のデータは、`data/` に JSON で置きます。
ドメインのフォルダの下に、コレクションごとのファイルを置きます。

| ファイル | 内容 | 使う画面 |
|---|---|---|
| `wbs/projects.json` | WBS のプロジェクト | WBS |
| `wbs/wbs.json` | WBS のノード | WBS |
| `wbs/workpackages.json` | ワークパッケージ | WBS |
| `master_schedule/projects.json` | Schedule のプロジェクト (無くてもよい) | 艦橋の Schedule |
| `master_schedule/wbs.json` | Schedule の WBS (行。入れ子にできる。無くてもよい) | 艦橋の Schedule |
| `master_schedule/workpackages.json` | Schedule のワークパッケージ (矢羽根。無くてもよい) | 艦橋の Schedule |
| `master_schedule/milestones.json` | Schedule のマイルストーン (△。無くてもよい。0.10.0 以降) | 艦橋の Schedule |
| `er/schemas.json` | テーブルの名前空間 (スキーマ) のマスタ | ER 図 |
| `er/identifiers.json` | 識別子 (主キー) のマスタ | ER 図 |
| `er/attributes.json` | 属性 (カラム) のマスタ | ER 図 |
| `er/entities.json` | テーブル (識別子・属性のインスタンスを持つ) | ER 図 |
| `er/relationships.json` | テーブルの間の関係 (FK) | ER 図 |
| `tm/identifiers.json` | 識別子のマスタ | TM |
| `tm/attributes.json` | 属性のマスタ | TM |
| `tm/entities.json` | エンティティ | TM |
| `tm/relationships.json` | リレーションシップ | TM |
| `classes/classes.json` | クラス (d3.classes の形で書く。無くてもよい) | クラス図 |
| `classes/relationships.json` | クラスの間の関係 (無くてもよい) | クラス図 |
| `sitemap/nodes.json` | 画面のノード | 画面遷移図 |
| `sitemap/edges.json` | 画面の遷移 | 画面遷移図 |
| `deployment/nodes.json` | ノード (入れ子にでき、リンクを付けられる) | システム構成図 |
| `deployment/edges.json` | ノードの間の線 | システム構成図 |
| `overview/nodes.json` | ポンチ絵のノード (入れ子にでき、d3.unchi の形で書く) | 艦橋の Overview |
| `overview/edges.json` | ノードの間の線 | 艦橋の Overview |
| `systemic_design/sections.json` | 章とカード | Systemic Design |
| `ui/pages.json` | 画面の定義 (ページのタブ・パネル・URL。無くてもよい。0.16.0 以降。URL は 0.17.0 以降) | 全部のページ |
| `local/account_menus.json` | サイドメニューの on/off (個人の設定) | サイドメニュー |
| `local/pages.json` | 自分だけの、タブの表示・並び・初めに開くタブ (個人の設定。0.20.0 以降。画面の Pages タブから変わります) | タブのあるページ |

## フォーマット

フォーマットは、`packages/ihub.srv/src/schemas/{ドメイン}/{コレクション}.schema.json` の JSON Schema で決めています。
各項目の説明も、スキーマの `description` に書いてあります。

たとえば、`wbs/wbs.json` の 1 件は次のような形です。

```json
{
    "id": 1001,
    "parent": 1,
    "name": "デザイン"
}
```

### データ型と NOT NULL (`data_type`・`not_null`)

0.12.0 以降は、TM と ER のデータに、データ型と Null 制約を書けます。
どちらも、書かなくて構いません。(データの移行はありません)

```json
// tm/attributes.json (er/attributes.json も同じ形)
{
    "id": 20000,
    "name": { "logical": "プロバイダ名", "physical": "name" },
    "data_type": { "type": "varchar", "length": 64 }
}

// tm/entities.json (er/entities.json も同じ形)
{
    "id": 30000,
    "name": "Firebase Auth",
    "attributes": [
        { "id": 401, "attribute": 20001, "not_null": true }
    ]
}
```

| 項目 | 書くところ | 中身 |
|---|---|---|
| `data_type` | 識別子・属性のマスタ (`tm/`・`er/` の `identifiers.json`・`attributes.json`) | `{ type, length, scale, description }` の組。`type` は型の名前、`length` は 1 以上の整数 (長さ)、`scale` は 0 以上の整数 (小数部の桁数)、`description` は文字列の配列 (データ型の説明。1 行 1 要素)。どれも書かなくてよい |
| `not_null` | エンティティの属性の行 (`tm/entities.json`・`er/entities.json` の `attributes[]`) | 真偽値。`true` で NOT NULL、`false` で Null を許す |

- ER の `data_type` は、文字列 (`"varchar"` など。0.11.x までの形) でも書けます。
- TM の `data_type` は、組か `null` だけです。(文字列は、誤りになります)
- 形の合わない値 (長さ 0・負の小数部の桁数・真偽値でない `not_null` など) は、`POST`・`PATCH`・`npx ihub-srv check data` で誤りになります。
- 画面からは、TM・ER 図のインスペクタで書き換えられます。([図の編集](#/diagrams) の「ER 図で名前・幅・色を変える」「TM で名前・種別・結線の記号を変える」)
- `data_type`・`not_null` は、図には描きません。
  ビジネスのページの Identifiers・Attributes のタブの表には、データ型を `varchar(64)` のように出します。([TmTables](#/components/panels/TmTables))

### TM のデータを画面から足す

0.12.0 以降は、TM のエンティティ・識別子・属性・結線を、ビジネスのページの Entities・Identifiers・Attributes・Relationships のタブの「〜 の追加」から、1 件ずつ足せます。([TmTables](#/components/panels/TmTables))
足すだけで、消すときは、JSON を直接書き換えます。

### Overview の文字 (`label.font`)

`overview/nodes.json` のノードの `label.font` を、一部だけ (`color` なしで) 書くと、文字が白になり、見えません。
`label.font` を書くときは、`color` も書いてください。

```json
"label": { "text": "iHub", "font": { "size": 24, "color": "#333333" } }
```

- 0.11.x までの `ihub-srv init` で作った `data/overview/nodes.json` の「iHub」のノードには、色の無い `label.font` が残っています。
  文字が見えないときは、`"color": "#333333"` を足してください。(0.12.0 の雛形で直しました)
- 0.12.0 以降は、艦橋の Overview のタブのドックの「要素の追加」から、ノードを足せます。([Overview](#/components/panels/bridge/Overview))

### Schedule の予定 (`master_schedule`)

艦橋 (`/`) の「Schedule」タブに出す予定は、WBS (`data/wbs/`) とは切り離して、`data/master_schedule/` のファイルに書きます。(0.7.0 以降。0.8.0 で 3 つのファイルにし、0.10.0 で `milestones.json` を足しました)
ファイルの形は、d3.yabane の入力と同じです。
どのファイルも、無くても動きます。

```json
// projects.json
[
  { "id": 10, "name": "Project 10", "background": { "color": "#eaf4fc" } },
  { "id": 20, "name": "Project 20" }
]

// wbs.json
[
  { "id": 11,  "name": "WBS 10-1",   "project": 10 },
  { "id": 111, "name": "WBS 10-1-1", "parent": 11 },
  { "id": 21,  "name": "WBS 20-1",   "project": 20 }
]

// workpackages.json
[
  { "id": 1000, "parent": 111, "name": "画面の作成", "plan": { "from": "2026-11-01", "to": "2026-11-30" } },
  { "id": 1001, "parent": 11,  "name": "API", "plan": { "from": "2026-11-10", "to": "2026-12-10" }, "wbs": 1000003 },
  { "id": 1002, "project": 20, "name": "公開", "plan": { "from": "2026-12-15", "to": "2026-12-15" }, "url": "https://example.com/release" }
]

// milestones.json (0.10.0 以降)
[
  { "id": 1, "parent": 111, "name": "画面の確認", "date": "2026-11-30" },
  { "id": 2, "project": 20, "name": "リリース", "date": "2026-12-15", "background": { "color": "#ffd900" } }
]
```

| ファイル | 書くもの |
|---|---|
| `projects.json` | `id`・`name`。`id` は、プロジェクトの中で重ならないようにします。(WBS と同じ `id` でも構いません) |
| `wbs.json` | `id`・`name`。最上位の WBS は `project` にプロジェクトの `id` を、入れ子の WBS は `parent` に親の WBS の `id` を書きます。(両方あるときは `parent` を使います) |
| `workpackages.json` | `id`・`name`・`plan` と、`parent` (WBS の `id`) か `project` (プロジェクトの `id`) の少なくとも 1 つ。(両方あるときは `parent` を使います) |
| `milestones.json` | `id`・`name`・`date` と、`parent` (WBS の `id`) か `project` (プロジェクトの `id`) の少なくとも 1 つ。(両方あるときは `parent` を使います。0.10.0 以降) |

- `plan` の `from` (始まりの日)・`to` (終わりの日) は、`'YYYY-MM-DD'` の日付で、どちらも書きます。`to` は、`from` と同じ日か、あとの日です。
- WBS とワークパッケージの `id` は、またいで重ならないようにします。
- ワークパッケージには、任意で行き先を 1 つ書けます。(両方は書けません)
  1. `wbs`: **`data/wbs/` の** WBS のノード (プロジェクト・WBS・ワークパッケージ) の `id`。矢羽根を押すと、そのページ (`/wbs/{id}`) へ移ります。(`master_schedule/wbs.json` の `id` ではありません)
  2. `url`: `http://` か `https://` で始まる URL。矢羽根を押すと、新しいタブで開きます。
- マイルストーンは、次のように書きます。(0.10.0 以降)
  1. `date` は、`'YYYY-MM-DD'` の日付です。△ の頂点が、この日の位置に来ます。
  2. `name` は、△ の右に描く名前です。
  3. `id` は、マイルストーンの中で重ならないようにします。(WBS・ワークパッケージ・プロジェクトと同じ値でも構いません)
  4. 任意で、`description` (説明。文字列か、文字列の配列。図には出ません) と、見た目を書けます。
  5. ほかの項目 (`order`・`wbs`・`url` など) は、書けません。並びは、同じ行の中で日付の順です。
- プロジェクト・WBS・ワークパッケージ・マイルストーンには、任意で見た目を書けます。(書いた項目だけが、d3.yabane の既定に重なります)

| 項目 | 中身 | d3.yabane の既定 |
|---|---|---|
| `background` | `{ color, opacity }` (`opacity` は 0〜1) | `color` 白 |
| `stroke` | `{ color, width, type }` (`type` は `solid`・`dashed`・`dotted`) | `#0e9aa7`・太さ 4・実線 (マイルストーンは `#e95464`・太さ 4・実線) |
| `font` | `{ size, color, weight }` (`weight` は `'bold'`・`700` など) | 大きさ 33 |

- `background`・`stroke` は、プロジェクトと WBS では箱、ワークパッケージでは矢羽根、マイルストーンでは △ に効きます。`font` は、名前の文字に効きます。
- ワークパッケージの `result` (実績の期間)・`progress` (進捗) も書けますが、描きません。
- `npx ihub-srv check data` が、次の誤りを知らせます。
  1. 形の誤り・日付の誤り (実在しない日・`to` が `from` より前)
  2. 無いプロジェクト・無い WBS を指している
  3. 輪になった入れ子
  4. `parent` も `project` も無いワークパッケージ
  5. `data/wbs/` に無い行き先の `wbs`・`wbs` と `url` の両方
  6. `id` の重なり
  7. マイルストーンの、`parent` も `project` も無いもの・無い先を指すもの・実在しない日付・`id` の重なり (0.10.0 以降)
- 名前・予定の期間・マイルストーンの日付・見た目は、艦橋の Schedule タブで、矢羽根や箱や △ を Ctrl + クリック (Mac は ⌘ + クリック) して、画面から書き換えられます。(0.9.0 以降。マイルストーンは 0.10.0 以降。0.10.x までは、右クリックでした。[図の編集](#/diagrams) の「Schedule で名前・予定・見た目を変える」。0.8.x までは、画面からは書き換えられませんでした)
  レコードの追加と削除・親の付け替え・並び順・説明・行き先・`result`・`progress` は、JSON を直接書きます。
- 図の描き方とできることは、コンポーネントの [Schedule](#/components/panels/bridge/Schedule) にあります。

0.6.x までは、`wbs/workpackages.json` のワークパッケージに `plan` を書いていました。
0.7.0 で使えなくなり、書いてあると `ihub-srv check` が誤りにします。
0.7.0 の `master_schedule/rows.json`・`items.json` は、0.8.0 で `wbs.json`・`workpackages.json` に名前を変えました。
移し方は、[iHub の更新](#/update) の「0.6.x から 0.7.0 以降に上げるとき」にあります。

### 画面の定義 (`ui/pages`)

ページのタブとパネルを、`data/ui/pages.json` で変えられます。(0.16.0 以降) 0.17.0 以降は、ページの URL (`path`) と、タブの無いページの部品 (`frame: "component"`・`component`) も書けて、ページを足せます。
ページの id (`PAGE_*`) を鍵にしたオブジェクトで、ファイルが無いときは、`{}` と同じです。
形・重ね方・形が合わないときの出方は、[カスタマイズ](#/customize) の「data/ でタブとパネルを変える」「ページの URL (path) とルート」にあります。

```json
{
    "PAGE_BATCHS": {
        "tabs": {
            "list": [
                { "code": "wbs", "label": "作業" },
                { "code": "help", "hidden": true }
            ]
        }
    }
}
```

- タブの `code` は、同じページの中で重なってはいけません。(`ihub-srv check` が止めます)
- `path` は、`/` で始まる文字列か配列で、`/api/` で始められません。同じ `path` が重なるときは、`ihub-srv check` が止めます。(0.17.0 以降)
- `panel`・`component` の名前が、画面に無いかどうかは、`ihub-srv check` では分かりません。(画面で、「パネル "X" がありません。」「ページの部品 "X" がありません。」と出ます)
- 読み書きは、ほかのコレクションと同じ API (`GET /api/ui/pages`・`PATCH /api/ui/pages`) です。
- `ihub.core` と `ihub.srv` を、両方 0.16 以上にします。(`path` などは 0.17 以上) 0.15 以前の `ihub-srv check` は、「ui/pages: スキーマがありません」で止まります。0.16 の `ihub-srv check` は、`path` を書いた `ui/pages` を止めます。

### 自分だけのタブの表示 (`local/pages`)

`data/local/pages.json` に、自分だけの、タブの表示/非表示・並び・初めに開くタブを書けます。(0.20.0 以降)
ページの id (`PAGE_*`) を鍵にしたオブジェクトで、書けるのは、`tabs` の `selected`・`order`・`list` ({ `code`, `hidden: true` }) だけです。
`path`・`frame`・`component`・タブの `label`・`panel`・`props`・タブを足すことは、書けません。
`data/local/` は、git で共有しません。
画面の Pages タブからも変えられます。
形・重ね方・困ったときは、[カスタマイズ](#/customize) の「タブの並びと、自分だけのタブの表示」にあります。

## id と参照のきまり

- レコードには、それぞれ id があります。
- `parent` や `from.id` のように、ほかのレコードを指す項目は、指す先が存在している必要があります。
- WBS の id は、プロジェクト・WBS・ワークパッケージをまたいで一意にします。
WBS の id は、URL (`/wbs/{id}`) とページのファイル名 (`P{id}.js`) に使います。
- 画面から追加したレコードの id は、API サーバーが振ります。(そのコレクションの最大の id + 1)

## データを変える 3 つの方法

| 方法 | 内容 |
|---|---|
| 画面で編集する | 図のノードのドラッグ、WBS のノードの追加、サイドメニューの on/off。API サーバーが検証してから保存します。 |
| エディタで書き換える | `data/` の JSON を直接書き換えます。開いている画面に、すぐ反映されます。 |
| git で取り込む | pull や checkout で `data/` が変わったときも、開いている画面に、すぐ反映されます。 |

エディタや git で変えた内容がフォーマットやルールに合っていないときは、画面に反映せず、画面の上にお知らせを出します。
直すと、お知らせは消えます。
ブラウザを読み直すと、お知らせは出ず、合っていない内容も、そのまま読み込まれます。(お知らせは、ファイルが変わったときだけ届きます。画面の定義 `ui/pages` は、合わない項目だけを読み飛ばして、コンソールに警告を出します) `npx ihub-srv check data` で確かめてください。

## フォーマットを確かめる

```
npx ihub-srv check data
```

- `data/` が、スキーマとルールに合っているかを確かめます。フォルダを何個でも指定できます。(`npx ihub-srv check data <別のフォルダ>`)
- 合っていないときは、場所と理由を日本語で表示して、1 で終わります。
- ER 図で、カラムの無いエンティティを結線の端にしたデータは、図が描けません。0.13.2 からは、`check` が誤りにします。(0.13.1 では、`check` を通り、図の所に理由が出ていました。[図の編集](#/diagrams) の「図が描けないとき」)
- アプリで、API サーバーにスキーマを足しているときは、`--schemas <スキーマのフォルダ>` を付けます。(起動と同じフォルダ)
WBS に足した項目 ([WBS](#/wbs) の「ノードに項目を足す」) も、これで確かめます。
フォルダが無いときは、「extensions.schemas_dir のフォルダがありません。」と出して、1 で終わります。(0.14.0 以降。0.13.2 までは、スタックトレースが出ていました)

```
er/entities/0/position/x: numberでなければいけない
sitemap/edges: to.id のノードが見つかりません。(id=2000001, to.id=123)
```

## 共有のしかた

- `data/` は、アプリのリポジトリに commit・push して共有します。
- JSON の書き方 (インデントなど) は API サーバーが固定するので、git の差分が読みやすくなります。
- 同じファイルを何人かで変えて衝突したときは、git のマージで直してから、`npx ihub-srv check data` で確かめてください。
- `data/local/` (個人の設定) は、git で共有しません。

## 雛形

`@yanqirenshi/ihub.core` の `examples/data/` は、`data/` の雛形です。`npx ihub-srv init` で、`data/` にコピーできます。
`data/` と同じフォーマットで、サンプルのデータが入っています。
新しくアプリのドキュメントを作るときは、ここから始めてください。
