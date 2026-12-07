## data_example/

data/ の雛形です。
data/ と同じフォーマットで、サンプルのデータを置きます。
内容を data/ と一致させる必要はありません。
data/ のフォーマットを変えたときは、ここも同じように変えてください。(npm run test:data で確かめられます)
個人の設定 (data/local/) は、雛形には含めません。

## 画面の定義 (ui/pages.json)

ページのタブとパネルは、`ui/pages.json` で変えられます。(0.16.0 以降。ihub.core・ihub.srv の両方が 0.16 以上のとき)
ファイルが無くても動くので、この雛形には、ファイルを置いていません。
変えたいときだけ、`data/ui/pages.json` を作ってください。
(書き方の全部は、docs の「カスタマイズ」の「data/ でタブとパネルを変える」にあります)

```json
{
    "PAGE_BATCHS": {
        "tabs": {
            "selected": "wbs",
            "list": [
                { "code": "wbs", "label": "作業" },
                { "code": "help", "hidden": true }
            ]
        }
    }
}
```

- ページの id (`PAGE_BATCHS` など) は、既定のページの id です。(一覧は、ihub.core の README の「ページの id」)
- 書いた項目だけが、既定のタブに重なります。`hidden: true` のタブは、消えます。
- 書いたあとは、`npx ihub-srv check data` で確かめてください。

ページを足すときは、`path` も書きます。(0.17.0 以降。ihub.core・ihub.srv の両方が 0.17 以上のとき)
タブのあるページは `frame: "tabs"` で、タブの無いページは `frame: "component"` と `component` (ページの部品の名前。アプリの部品は、設定の `registry.pages` で登録します) を書きます。

```json
{
    "PAGE_MY": {
        "path": "/my-page",
        "frame": "tabs",
        "tabs": { "selected": "wbs", "list": [{ "code": "wbs", "label": "WBS", "panel": "Wbs" }] }
    }
}
```

- `path` は、`/` で始めます。`/api/` で始められません。同じ `path` を、2 つのページに書けません。
- ルートは、`src/Router.js` が `<PageRoutes/>` のときに、作られます。
