# 更新履歴 (@yanqirenshi/ihub.srv)

`@yanqirenshi/ihub.core` と同じ版にそろえて出します。
版は [semver](https://semver.org/lang/ja/) で付けます。0.x の間は、API・データのフォーマット・CLI を変えるときに、minor を上げます。
(リポジトリ全体の更新履歴は、[ルートの CHANGELOG.md](https://github.com/yanqirenshi/iHub/blob/main/CHANGELOG.md) にあります)

## 0.22.3 (2026-12)

- ihub.core 0.22.3 と、版をそろえる。(yanqirenshi/iHub#372)
- コードとスキーマの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.22.3` になる。

## 0.22.2 (2026-12)

- ihub.core 0.22.2 と、版をそろえる。(yanqirenshi/iHub#368)
- コードとスキーマの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.22.2` になる。

## 0.22.1 (2026-12)

- ihub.core 0.22.1 と、版をそろえる。(yanqirenshi/iHub#364)
- コードとスキーマの変更は無い。関係のレコード (`er/relationships`) の `description` (文字列) が `ihub-srv check` で通ることを、テストに足した。(スキーマは、前から model.er 0.2.3 のもの)
- `init --app` で作る `package.json` の iHub の版は、`^0.22.1` になる。

## 0.22.0 (2026-12)

- ihub.core 0.22.0 と、版をそろえる。(yanqirenshi/iHub#360)
- コードとスキーマの変更は無い。(「説明」タブの保存は、各図のこれまでと同じ `PATCH` を使う)
- `init --app` で作る `package.json` の iHub の版は、`^0.22.0` になる。

## 0.21.3 (2026-12)

- ihub.core 0.21.3 と、版をそろえる。(yanqirenshi/iHub#354)
- 範囲を上げた。
  - `@yanqirenshi/model.sitemap`: `^0.1.4` → `^0.1.6`
  - `@yanqirenshi/model.deployment`: `^0.1.0` → `^0.1.3`
  - `@yanqirenshi/model.unchi`: `^0.1.3` → `^0.1.4`
- コードとスキーマの変更は無い。`ihub-srv check` の結果も変わらない。
  - `ihub-srv check` が使う 3 つの model の `check` は、id の重複と参照先を見るだけで、新しい版でも変わっていない。(model が新しく持った「説明」の型の決まりは、model の `SCHEMAS` にあり、`ihub-srv` は使っていない)
  - `ihub-srv` のスキーマは、画面遷移図・システム構成図・艦橋の Overview の `description` の型を見ない。文字列でない `description` も、これまでどおり通る。
  - 艦橋の Schedule の `description` は、これまでどおり、文字列か、文字列の配列だけを通す。
- 保存 (PATCH) で、「説明」を書くこと・`null` で消すことが、スキーマに止められないことを確かめた。
- `init --app` で作る `package.json` の iHub の版は、`^0.21.3` になる。

## 0.21.2 (2026-12)

- ihub.core 0.21.2 と、版をそろえる。(yanqirenshi/iHub#350)
- `@yanqirenshi/model.sitemap` の範囲を、`^0.1.3` から `^0.1.4` に上げた。コードの変更は無い。(`ihub-srv check` が使う `check` とスキーマは、0.1.4 でも変わらない。`sitemap/edges.schema.json` は、もとから `stroke.type` を文字として通す)
- `init --app` で作る `package.json` の iHub の版は、`^0.21.2` になる。

## 0.21.1 (2026-12)

- ihub.core 0.21.1 と、版をそろえる。(yanqirenshi/iHub#344)
- `@yanqirenshi/model.sitemap` の範囲を、`^0.1.0` から `^0.1.3` に上げた。(yanqirenshi/iHub#341) lock に前の版 (0.1.1 など) が残っているアプリでも、ihub.srv を上げると 0.1.3 以上になる。コードの変更は無い。(`ihub-srv check` が使う `check` とスキーマは、0.1.3 でも変わらない)
- `init --app` で作る `package.json` の iHub の版は、`^0.21.1` になる。

## 0.21.0 (2026-12)

- ihub.core 0.21.0 と、版をそろえる。(yanqirenshi/iHub#339) コードの変更は無い。
- `@yanqirenshi/model.sitemap` の範囲は、`^0.1.0` のまま。(`ihub-srv check` が使う `check` とスキーマは、0.1.3 でも変わらない)
- `init --app` で作る `package.json` の iHub の版は、`^0.21.0` になる。

## 0.20.1 (2026-12)

- ihub.core 0.20.1 と、版をそろえる。(yanqirenshi/iHub#335) コードの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.20.1` になる。

## 0.20.0 (2026-12)

- ihub.core 0.20.0 と、版をそろえる。(yanqirenshi/iHub#328 の 4-B)
- データに、`local/pages` (自分だけの、タブの表示・並び・初めに開くタブ) を足した。(`data/local/pages.json`。スキーマ `schemas/local/pages.schema.json`) 書けるのは、`tabs` の `selected`・`order`・`list` の { `code`, `hidden: true` } だけ。
- `ui/pages` に、`tabs.order` (タブの `code` の並び) を足した。
- `ihub-srv check` が、`local/pages` と `ui/pages` の、タブの `code` の重なりを止める。(`local/pages` の書けない項目は、スキーマが止める)
- `init --app` で作る `package.json` の iHub の版は、`^0.20.0` になる。

## 0.19.0 (2026-12)

- ihub.core 0.19.0 と、版をそろえる。(yanqirenshi/iHub#328) コードの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.19.0` になる。

## 0.18.0 (2026-12)

- ihub.core 0.18.0 と、版をそろえる。(yanqirenshi/iHub#322) コードの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.18.0` になる。

## 0.17.0 (2026-12)

- `ui/pages` のスキーマに、`path`・`frame: "component"`・`component` を足した。(yanqirenshi/iHub#316) `path` は、文字列か、空でない配列。`/` で始まり、区切りごとに、小文字・数字・`-`・`.` か `:パラメータ`。`/api/` で始まるもの・末尾の `/` は止める。`component` は、大文字で始まる英数字。
- `ihub-srv check`・書き込みの検証で、`path` の重なり (ページをまたぐもの・配列の中)・`frame: "component"` で `component` が無い・`tabs` がある・`frame` が `component` でないのに `component` がある、を誤りにする。
- 既定のページ (ihub.core の `PAGE_DEFS`) と同じ `path` や、`component` の名前が登録表にあるかは、確かめない。(画面が確かめる)
- 新しい API は無い。読み書きは、汎用の API (`GET /api/data`・`GET`・`PATCH`・`PUT /api/ui/pages`)。
- 古い ihub-srv (0.16 以前) の `check` は、`path` を書いた `ui/pages` を止める。使うには、ihub.core と ihub.srv を、両方 0.17 以上にする。
- `init --app` で作る `package.json` の iHub の版は、`^0.17.0` になる。

## 0.16.0 (2026-12)

- `data/ui/pages.json` (ドメイン `ui`・コレクション `pages`) のスキーマを足した。(yanqirenshi/iHub#310) ページの id を鍵にしたオブジェクトで、各ページの `tabs.selected`・`tabs.list[]` (`code`・`label`・`panel`・`props`・`hidden`) を持つ。ファイルが無いときは `{}` で、`ihub-srv check` も通る。
- `ihub-srv check`・書き込みの検証で、1 つのページの中のタブの `code` の重なりを誤りにする。(別のページの同じ `code` は、誤りにしない)
- 読み書きは、汎用の API (`GET /api/data`・`GET`・`PATCH`・`PUT /api/ui/pages`)。新しい API は無い。
- パネルの名前が、画面の登録表にあるかは、確かめない。(画面が「パネル "X" がありません。」と出す)
- 雛形 (`init` で作る `data/`) には、ファイルを置かない。
- 古い ihub-srv の `check` は、`data/ui/pages.json` があると「ui/pages: スキーマがありません」で止まる。使うには、ihub.core と ihub.srv を、両方 0.16 以上にする。
- `init --app` で作る `package.json` の iHub の版は、`^0.16.0` になる。

## 0.15.0 (2026-12)

- ihub.core 0.15.0 と、版をそろえる。(yanqirenshi/iHub#300) コードの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.15.0` になる。

## 0.14.4 (2026-12)

- ihub.core 0.14.4 と、版をそろえる。(yanqirenshi/iHub#303) コードの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.14.4` になる。

## 0.14.3 (2026-12)

- ihub.core 0.14.3 と、版をそろえる。(yanqirenshi/iHub#298) コードの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.14.3` になる。

## 0.14.2 (2026-12)

### 修正 (画面のページ /api を URL から直接開くと 404 になる。yanqirenshi/iHub#296)

- `--static` で画面を配信しているとき、`GET /api` (API の説明の「API」のページの URL) は、`index.html` を返すようにした。(0.14.1 までは、`/api/*` の 404 の JSON `{"message":"API がありません。"}` だった) `/api/` 以下の API は変えていない。
- `init --app` で作る `package.json` の iHub の版は、`^0.14.2` になる。

## 0.14.1 (2026-12)

- ihub.core 0.14.1 と、版をそろえる。(yanqirenshi/iHub#294) コードの変更は無い。
- `init --app` で作る `package.json` の iHub の版は、`^0.14.1` になる。

## 0.14.0 (2026-12)

### WBS のノードに、利用側が項目を足せる (yanqirenshi/iHub#281)

- `extensions.schemas_dir` (CLI では `--schemas`) のフォルダに、`{domain}/{collection}.extension.json` を置くと、`createValidation` が、パッケージのスキーマに重ねる。重ねたスキーマを、`COLLECTIONS` の `schema` にする。(`ihub-srv check`・API サーバーの書き込みの検証の、どれも同じものを使う)
  - 重ねる先は、レコードのスキーマ (`items`) の `properties`。`$defs` は、スキーマの `$defs` に足す。(`properties` から `"$ref": "#/$defs/…"` で指せる)
  - パッケージのスキーマは、複製して重ねる。(もとのオブジェクトは書き換えない。`createValidation()` を何度呼んでも、同じ結果になる)
  - 重ねたコレクションには、`extension` (拡張のファイルの名前。例: `wbs/workpackages.extension.json`) が付く。
- 決まり。(合わないときは、`createValidation` の呼び出しで、エラーを投げる。起動・`check` は、そこで止まる)
  1. 置けるのは、`wbs/projects`・`wbs/wbs`・`wbs/workpackages` の 3 つだけ。ほかの名前の `*.extension.json` は、エラー。(ER などは、図のライブラリが形を決めている。利用側が足したコレクションは、自分のスキーマを直せばよい) 一覧は、`src/validation/index.mjs` の `EXTENSIBLE_COLLECTIONS`。
  2. 書けるキーは、`properties` と `$defs` だけ。ほかのキー (`required`・`additionalProperties`・`type` など) は、エラー。(`required` を書けないのは、追加のフォーム (`AddWbsNode`) が、足した項目を送らないため。必須にすると、画面からノードを足せなくなる)
  3. `properties` に、基本形にある名前 (`id`・`parent`・`name`・`description`・`type`。そのコレクションのスキーマにあるもの)・`_` で始まる名前 (`_id`・`_class`・`_core` は画面が付ける)・`order` (ihub.core の `manegers/wbs.js` が兄弟の並びに読む) があれば、エラー。
  4. `$defs` に、基本形と同じ名前 (`description`) があれば、エラー。
  5. エラーの文には、ファイルの名前と、当たったキー・項目の名前を入れる。すべてのファイルの分を、1 つのエラーに、1 行ずつまとめる。JSON として読めないとき・Ajv がスキーマとして受け付けないとき (`type` の書き誤り・無い `$defs` を指す `$ref`・知らない `format` など) も、ファイルの名前がわかる文にする。
- パッケージと同じ名前のスキーマ (`wbs/wbs.schema.json` など) を置いたときのエラーに、WBS の 3 つなら `*.extension.json` に足す項目だけを書くように、と足した。
- `additionalProperties: false` は、そのまま。拡張に書いていない項目は、これまでどおり誤りになる。基本形の検査 (必須・型) と、`checkWbs` (id の重なり・`parent` の先) も、そのまま動く。
- `DataService` は変えていない。足した項目も、これまでどおり、そのまま保存される。(`PATCH` で `null` を渡すと、その項目を消す)

### CLI の起動に `--schemas`

- `ihub-srv [--data <dir>] ... [--schemas <dir>]` で、`createApp` の `extensions.schemas_dir` に渡すようにした。(0.13.2 までは、`check` だけが読んでいた)
- フォルダが無いとき・拡張が決まりに合わないときは、エラーの文だけを出して、1 で終わる。(`check` も同じにした。0.13.2 までは、`check --schemas` のフォルダが無いと、スタックトレースが出ていた)

### スキーマの `format`

- `ajv-formats` (`^3.0.1`) を、依存に足した。スキーマで `format` (`date`・`date-time`・`time`・`email`・`uri` など) を使える。
- 0.13.2 までは、Ajv が strict なので、`format` を書いたスキーマは、コンパイルで落ちていた。
- パッケージのスキーマは変えていない。(`format` は使っていない) 利用側が足したコレクションのスキーマ (`*.schema.json`) でも使える。

### そのほか

- ihub.core 0.14.0 と、版をそろえる。
- `init --app` で作る `package.json` の iHub の版は、`^0.14.0` になる。
- テストを足した。(`test/wbs-extension.test.mjs`)
- **利用側から見える違い**:
  1. `extensions.schemas_dir` のフォルダに `wbs/{projects,wbs,workpackages}.extension.json` を置くと、WBS のノードに項目を足せる。
  2. `ihub-srv` の起動で、`--schemas` が使える。
  3. スキーマで、`format` が使える。
  4. 足した項目は、画面には出ない。利用側のページで、`wbs.get(id)._core` から読む。(README の「WBS のノードに項目を足す」)
  5. 拡張を置いていないアプリでは、何も変わらない。

## 0.13.2 (2026-12)

- ihub.core 0.13.2 と、版をそろえる。(yanqirenshi/iHub#275)
- `init --app` で作る `package.json` の iHub の版は、`^0.13.2` になる。
- ER のルールに、結線の端のエンティティにカラム (`identifiers[]`・`attributes[]` の行) があることの検査を足した。(yanqirenshi/iHub#276) `src/validation/rules.mjs` の `checkErEndpointColumns` を、`RULES.er` で model.er の `check` のあとに呼ぶ。
  - 誤りの文: `er/relationships: <from|to>.entity のエンティティにカラム (identifiers・attributes) がありません。ER 図は、結線をカラムに付けるので、描けません。(id=<結線の id>, <from|to>.entity=<エンティティの id>)`
  - `identifiers`・`attributes` が無いエンティティは、空と同じに数える。
  - 同じ結線の両方の端が当たるときは、端ごとに 1 つずつ出す。
  - `details` があっても無くても出す。(`details` があるときは、model.er の「details の … 見つかりません」と、両方が出る)
  - 端のエンティティが見つからないときは、出さない。(model.er の「〜のエンティティが見つかりません」だけ)
  - 結線の端でない、カラムの無いエンティティは、誤りにしない。(d3.er 0.6.8 から、名前だけの箱で描ける)
  - model.er の `check` には置かない。(model の決まりではなく、ER 図を描く d3.er の都合。同じ model.er を使う pixi.er は描ける。Foolsgolds/Assholes#289) 図の検査のうち、これだけは iHub が持つ。
  - `ihub-srv check` と、API サーバーの書き込みのときの検証 (ER のドメイン) の、両方で効く。API サーバーは、この誤りを新しく作る書き込みを断る。(400) もとからこの誤りがあるデータでも、ほかの書き込み (エンティティのドラッグなど) は止めない。(増えた誤りだけを見る、これまでの作り)
  - `createApp` の `extensions.rules` で er に足した検査は、これまでどおり、パッケージの検査と両方が動く。
  - `ihub-srv migrate-er` は、変えていない。(変換のあとに、model.er の `check` だけを呼ぶ。フラット形式の結線は、カラムのインスタンスどうしを結ぶので、変換した結線の端のエンティティには、いつもカラムがある)
  - テストを足した。(`test/data.test.mjs`・`test/api.test.mjs`・`test/extensions.test.mjs`)
- **利用側から見える違い**: カラムの無いエンティティを端にした結線があるデータは、`ihub-srv check` が誤りにする。(0.13.1 までは通って、ER 図の所に「ER 図を描けませんでした。」が出ていた) 直し方は、そのエンティティにカラムを 1 つ足すか、その結線を消すか。図が描けるデータでは、何も変わらない。CI などで `ihub-srv check` を回しているアプリは、当たるデータがあると、落ちるようになる。

## 0.13.1 (2026-12)

- ihub.core 0.13.1 と、版をそろえる。(yanqirenshi/iHub#265) コードの変更は無い。
  - `tm/entities` のスキーマは、これまでどおり、`identifiers`・`attributes`・`position`・`size` を任意として受ける。(必須にはしない)
- `init --app` で作る `package.json` の iHub の版は、`^0.13.1` になる。

## 0.13.0 (2026-12)

- ihub.core 0.13.0 と、版をそろえる。(yanqirenshi/iHub#256)
- `dependencies` の `@yanqirenshi/model.tm` を `^0.1.5` に上げた。(説明の文だけの変更。データの形・検査は変わらない) コードの変更は無い。
  - `schemas/tm/relationships.schema.json` の説明 (`description`) を、model.tm 0.1.5 の `SCHEMAS.relationships` にそろえた。(再帰表を `mapping` に持つ自己結線は、直線と直角の折れ線で描かれる、という文) スキーマの形・検査は、変わらない。
  - `tm/entities` のスキーマは、これまでどおり `RECURSION` を受ける。自己結線でない結線の `mapping` に再帰表を書いたデータは、これまでどおり、`POST`・`PATCH` は 400、`ihub-srv check` は誤りになる。
- `init --app` で作る `package.json` の iHub の版は、`^0.13.0` になる。

## 0.12.1 (2026-11)

- ihub.core 0.12.1 と、版をそろえる。(yanqirenshi/iHub#252)
- `dependencies` の `@yanqirenshi/model.unchi` を `^0.1.3` に上げた。(線の種類 `stroke.type` を足した版) コードの変更は無い。
  - `overview/edges` のスキーマは、これまでどおり、見た目の項目 (`stroke`・`label`) を確かめない。`stroke.type` を書いた線は、`POST`・`PATCH`・`ihub-srv check` を通る。知らない線の種類 (`wavy` など) も通る。(d3.unchi は、実線で描く。インスペクタからは入れられない)
  - 整合性の検査 (model.unchi の `check`) は、id の重複と、線の端点のノードだけを見る。線の種類は見ない。
  - テストを足した。(`stroke.type` を書いた線の `POST`・`PATCH` と、データの検査)
- `init --app` で作る `package.json` の iHub の版は、`^0.12.1` になる。

## 0.12.0 (2026-11)

- ihub.core 0.12.0 と、版をそろえる。(yanqirenshi/iHub#224)
- `init --app` で作る `package.json` の iHub の版は、`^0.12.0` になる。

### 変更 (TM・ER のデータ型 (`data_type`)・Null 制約 (`not_null`) の版を取り込む。yanqirenshi/iHub#234)

- 依存の版を上げた。(`@yanqirenshi/model.tm`: `^0.1.3`・`@yanqirenshi/model.er`: `^0.2.2`)
- API サーバーの検査のスキーマ (`src/schemas/`) を、model.tm・model.er のスキーマにそろえた。
  - `tm/identifiers`・`tm/attributes`: `data_type` を足した。(`{ type, length, scale, description }` の組か `null`。`length` は 1 以上、`scale` は 0 以上の整数。`description` は文字列の配列)
  - `er/identifiers`・`er/attributes`・`er/schemas`: `data_type` を、文字列だけから、組・`null`・文字列のどれかに広げた。(これまでの文字列も、通る)
  - `tm/entities`・`er/entities`: 属性の行 (`attributes[]`) に、`not_null` (真偽値) を足した。
- `PATCH` は、変えていない。(これまでどおり JSON Merge Patch。`{ "data_type": { "length": null } }` で長さだけを消し、`{ "data_type": null }` で `data_type` ごと消す) テストを足した。
- **利用側から見える違い**:
  - データの形が増える。(`data_type`・`not_null`。どちらも書かなくてよい) いまのデータは、そのまま通る。(データの移行は無い)
  - 形の合わない値 (TM の文字列の `data_type`・長さ 0・負の小数部の桁数・真偽値でない `not_null` など) は、`POST`・`PATCH`・`check` で誤りになる。

### 変更 (インスペクタの項目を足した版を取り込む。yanqirenshi/iHub#246)

- 依存の版を上げた。(`@yanqirenshi/model.unchi`: `^0.1.2`・`@yanqirenshi/model.tm`: `^0.1.4`・`@yanqirenshi/model.er`: `^0.2.3`) スキーマと検査は、変わらない。
- `PATCH` は、変えていない。テストを足した。
  - 配列は、要素ごとに重ねずに、丸ごと入れ替える。(JSON Merge Patch のとおり) TM・ER のエンティティのインスペクタの NOT NULL の欄は、`{ "attributes": [ …すべての行 ] }` の patch を送る。その属性の行の `not_null` だけが変わり、ほかの行と項目は変わらない。
  - Overview のノードの `{ "description": null }` は説明を消し、`{ "link": { "url": null } }` はリンクの URL を消す。(`link` は、空の `{}` で残る)
- **利用側から見える違い**: 無い。

## 0.11.0 (2026-11)

- コードの変更は無い。(ihub.core 0.11.0 と、版をそろえるだけ。yanqirenshi/iHub#222)
- `init --app` で作る `package.json` の iHub の版は、`^0.11.0` になる。
- `init --app` で作るアプリに、`src/manegers/` (中身は `README.md` だけ) が入る。(雛形は ihub.core 0.11.0 が持つ。yanqirenshi/iHub#175)

## 0.10.1 (2026-11)

- コードの変更は無い。(ihub.core 0.10.1 と、版をそろえるだけ。yanqirenshi/iHub#218)
- `init --app` で作る `package.json` の iHub の版は、`^0.10.1` になる。

## 0.10.0 (2026-11)

### 追加 (マスタースケジュールのマイルストーン。yanqirenshi/iHub#216)

- `schemas/master_schedule/milestones.schema.json` を足した。(コレクション `master_schedule/milestones`。`data/master_schedule/milestones.json`)
  - 項目: `id` (整数。必須)・`name` (必須)・`date` (`YYYY-MM-DD`。必須)・`parent` (WBS の id)・`project` (プロジェクトの id)・`description`・`background`・`stroke`・`font`。ほかの項目は書けない。(`additionalProperties: false`)
  - model.yabane 0.2.0 の `SCHEMAS.milestones` との違いは、`date` を必須にしたこと (ワークパッケージの `plan` にそろえる)・`description` を持つこと・`order` を持たないこと (並びは d3.yabane に任せる)。
  - `default` は `[]`。ファイルが無いときは、マイルストーンが無いものとして扱う。(データの移行は無い)
- `master_schedule` の検査 (`ihub-srv check`・API の書き込み) に、マイルストーンの検査を足した。
  - id が、マイルストーンの中で一意。(WBS・ワークパッケージ・プロジェクトと同じ値でもよい。d3.yabane は `'milestone-<id>'` で引く)
  - `parent` か `project` の、少なくとも 1 つがある。(両方あるときは `parent` が優先。誤りにはしない)
  - `parent` の WBS・`project` のプロジェクトが、見つかる。
  - `date` が、実在する日付。
- API は、スキーマのファイルからコレクションを作るので、`GET /api/master_schedule/milestones`・`PATCH /api/master_schedule/milestones/{id}` などが、そのまま使える。(テストで確かめた)
- `init --app` で作る `package.json` の iHub の版は、`^0.10.0` になる。

## 0.9.2 (2026-11)

- コードの変更は無い。(ihub.core 0.9.2 と、版をそろえるだけ。yanqirenshi/iHub#212)
- `init --app` で作る `package.json` の iHub の版は、`^0.9.2` になる。(0.9.1 からの動きのとおり、動かしている版を書く)

## 0.9.1 (2026-11)

### 修正 (init --app で作る package.json の iHub の版。yanqirenshi/iHub#207)

- `ihub-srv init --app` が、作る (足す) `package.json` の `dependencies` に、`@yanqirenshi/ihub.srv` はこの CLI の版を、`@yanqirenshi/ihub.core` は雛形を取り出したコアの版を、`^x.y.z` で書くようにした。雛形 (`package.template.json`) に書いた版は、使わない。
- これまでは、雛形の `^0.6.0` のままだった。0.x の `^` は minor が違う版を入れないので、0.9.0 で作ったアプリでも、`npm install` で 0.6.1 が入っていた。
- すでにある `package.json` に、iHub のパッケージが書いてあるときは、これまでどおり変えない。
- **利用側への影響**: 0.9.0 以前の `init --app` で作ったアプリは、`package.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、手で `^0.9.1` などに直してください。

### 変更 (クラス図の検査とスキーマを、model.classes のものにする。yanqirenshi/iHub#206)

- `dependencies` に `@yanqirenshi/model.classes` `^0.1.0` を足した。(yanqirenshi/iHub#206)
- `classes` ドメインの検査 (クラスと関係の id の重複・関係の端のクラスがあること) を、自前の `checkClasses` から、model.classes の `check(data, 'classes/')` に替えた。(検査と文言は同じ)
- `schemas/classes/{classes,relationships}.schema.json` を、model.classes の `SCHEMAS` の内容にした。違いは、`classes` の `header` の説明から「(設定の diagrams.classes.header の色より優先する)」の 1 文が無くなったことだけ。(スキーマの形・検査は、変わらない。データの移行は無い)

## 0.9.0 (2026-11)

- コードの変更は無い。(ihub.core 0.9.0 と、版をそろえるだけ)
- 艦橋の Schedule タブのインスペクタ (ihub.core 0.9.0) の保存は、`PATCH /api/master_schedule/{collection}/{id}` を使う。今の `master_schedule/*` のスキーマとルールを、そのまま通る。(yanqirenshi/iHub#204)

## 0.8.3 (2026-11)

- コードの変更は無い。(ihub.core 0.8.3 と、版をそろえるだけ)

## 0.8.2 (2026-11)

- `schemas/wbs/workpackages.schema.json` の説明文に残っていた、0.7.0 の古い名前 (「`master_schedule (rows・items)` に書く」) を、0.8.0 の名前 (`projects`・`wbs`・`workpackages`) に直した。(yanqirenshi/iHub#198。スキーマの形・検査は、変わらない)

## 0.8.1 (2026-11)

- コードの変更は無い。(ihub.core 0.8.1 と、版をそろえるだけ)

## 0.8.0 (2026-11)

### 変更 (master_schedule: d3.yabane の入力と同じ形にする。yanqirenshi/iHub#188・#190)

- データのフォーマット: ドメイン `master_schedule` のコレクションを、次の 3 つにした。(0.7.0 の `rows`・`items` は無くした) d3.yabane のショーケースの 3 ファイルを、そのまま置ける。
  - `master_schedule/projects` (新しい): `id`・`name`、任意で `description`・`background`・`stroke`・`font`。
  - `master_schedule/wbs` (0.7.0 の `rows`): `id`・`name`、任意で `project` (プロジェクトの id)・`parent` (親の WBS の id)・`description`・`background`・`stroke`・`font`。
  - `master_schedule/workpackages` (0.7.0 の `items`): `id`・`name`・`plan`、`parent` (WBS の id) か `project` (プロジェクトの id)、任意で行き先 (`wbs`・`url`)・`description`・`background`・`stroke`・`font`・`result` (`{ from, to }`。日付か `null`)・`progress` (数)。(`parent` は必須でなくなった)
  - 見た目は、d3.yabane の共有型 (`@yanqirenshi/types`) に合わせた。`background: { color, opacity (0〜1) }`・`stroke: { color, width (0 以上), type (solid・dashed・dotted) }`・`font: { size (0 より大きい), color, weight (文字列か数) }`。どれも、知らない項目は誤り。
  - 3 つとも `default` は `[]` で、ファイルが無くてもよい。
  - ワークパッケージの行き先の `wbs` は、`data/wbs/` のノードの id。(コレクションの名前 `master_schedule/wbs` と紛らわしいので、スキーマの説明に書いた。名前は、0.7.0 のまま)
- ルール (`checkMasterSchedule`):
  - プロジェクトの id は、プロジェクトの中で一意。(d3.yabane は、プロジェクトを `'project-<id>'` で引くので、WBS と同じ id でもよい) WBS とワークパッケージの id は、またいで一意。(0.7.0 のまま)
  - WBS の `project` のプロジェクトがあること・`parent` の WBS があること・入れ子が輪になっていないこと (自分を親にしたときも、輪)。
  - ワークパッケージは、`parent` か `project` の少なくとも 1 つがあり、その先があること。(両方があるときは `parent` が優先。誤りにはしない)
  - 日付・行き先のルールは、0.7.0 のまま。
- `data/` に、0.7.0 の名前のファイル (`master_schedule/rows.json`・`items.json`) があるときは、「スキーマがありません」ではなく、新しい名前 (`wbs.json`・`workpackages.json`) に変えるように知らせる。
- テストを足した・直した。(ショーケースの 3 ファイルがそのまま通ること・古い名前の知らせ・プロジェクト・`result` と `progress`・入れ子と見た目・無い先・輪・`parent` も `project` も無いワークパッケージ)
- **利用側への影響 (0.7.0 から)**: `data/master_schedule/rows.json` は `wbs.json` に、`items.json` は `workpackages.json` に、名前を変える。(中身は、そのまま使える)

## 0.7.0 (2026-11)

### 変更 (艦橋の Schedule タブのデータ: master_schedule。yanqirenshi/iHub#182)

- データのフォーマット: ドメイン `master_schedule` (`master_schedule/rows`・`master_schedule/items`) を足した。(ihub.core 0.7.0 の Schedule タブが読む)
  - `schemas/master_schedule/rows.schema.json` (行: `id`・`name`・任意の `description`)・`items.schema.json` (予定: `id`・`parent` (行の id)・`name`・`plan` { `from`・`to` } は必須。行き先は任意の `wbs` (整数の id) か `url` (`http`・`https` だけ)。任意の `description`)。
  - どちらも `default` は `[]` で、ファイルが無くてもよい。(0.6.0 のクラス図と同じ)
  - ルール (`validation/rules.mjs` の `checkMasterSchedule`): 行と予定の `id` が、またいで重ならないこと・`parent` の行があること・`plan` の日付が実在して `to` が `from` より前でないこと (これまでの、ワークパッケージの `plan` のルールを移した)・`wbs` と `url` の両方を書かないこと・`wbs` の id が WBS のノード (プロジェクト・WBS・ワークパッケージ) にあること。
  - `wbs` の id の検査は、データ全体の検証 (`ihub-srv check`・`validateData`) のときだけ。API サーバーは、ドメインごとに検証するので、書き込むときは、飛ばす。(ルールの関数は、2 つ目の引数に、データ全体を受け取れるようにした。渡らないときは、ドメインをまたぐ検査を飛ばす)
- データのフォーマット: **ワークパッケージ (`wbs/workpackages`) の `plan` を、スキーマとルールから消した。** 書いてあると、スキーマに無い項目として、誤りになる。(予定は `master_schedule` に書く)
- テストを足した・直した。(`master_schedule` の正しいデータ・形の誤り・日付の誤り・無い行・無い `wbs`・`wbs` と `url` の両方・`id` の重なり・ファイルが無いとき・ドメインごとの検証で `wbs` の検査を飛ばすこと・ワークパッケージの `plan` が誤りになること)
- **利用側への影響**: ワークパッケージの `plan` を書いていたデータは、`data/master_schedule/` に移す。(移し方は、ihub.core の CHANGELOG)

## 0.6.1 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.6.1 と、版をそろえるだけ)

## 0.6.0 (2026-11)

### 追加 (クラス図: yanqirenshi/iHub#171)

- データのフォーマット: クラス図のドメイン `classes` を足した。(ihub.core 0.6.0 のクラス図のタブが描く)
  - `schemas/classes/classes.schema.json` (クラス) と `schemas/classes/relationships.schema.json` (関係)。項目は、d3.classes の入力 (`ClassInput`・`RelationshipInput`) の形のまま。
  - クラス: `id` (文字列)・`name` (文字列か `{ logical, physical, description }`。どちらかの名前は要る)・`position` (`{ x, y }`) が必須。`stereotype`・`attributes`・`methods` (文字列か、`name`・`type`・`visibility`・`kind`・`parameters`・`returnType`・`description` を持つオブジェクト)・`size`・`radius`・`header`・`description` (文字列の配列) を書ける。
  - 関係: `id` (文字列)・`type` (`association`・`inheritance`・`realization`・`aggregation`・`composition`・`dependency`)・`from`・`to` が必須。端は、クラス (`{ classId, point }`。`point` は `top` / `bottom` / `left` / `right` か角度の数) か座標 (`{ x, y }`)。`label`・`fromMultiplicity`・`toMultiplicity`・`fromRole`・`toRole`・`description` を書ける。
  - アプリ固有の項目 (`layer`・`group`・`section`・`filePath`・`notes` など) は、そのまま書ける。(`additionalProperties` を閉じていない)
  - ルール (`validation/rules.mjs`): クラスの id の重複・関係の id の重複・関係の端の `classId` のクラスが無いもの。(d3.classes は、id が重複すると例外にする) 例: `classes/relationships: to.classId のクラスが見つかりません。(id=A->B, classId=B)`
- スキーマに `default` があるコレクションは、ファイルが無くてもよいようにした。(これまでは、domain が `local` のコレクションだけ) ファイルが無いときは `default` を返し、ルールも `default` のデータで検査する。最初に書き込んだときに、ファイルを作る。クラス図の 2 つのコレクションは `default: []`。

### 変更

- レコードの PATCH・DELETE (`/api/{domain}/{collection}/{id}`) で、URL の id が数字だけのとき、数値で見つからなければ、文字列としても探すようにした。(id が `"123"` のような文字列のレコードのため。数の id のレコードは、これまでどおり)

### 利用側への影響

- **`data/classes/` が無いアプリも、そのまま起動できる。** (クラス図の 2 つのコレクションは、空の配列として扱う。`ihub-srv check` も通る) ihub.core と ihub.srv は、どちらも 0.6.0 にする。
- クラス図を使うときは、`data/classes/classes.json`・`relationships.json` を作る。(雛形は `@yanqirenshi/ihub.core` の `examples/data/classes/`)
- 記号を含む文字列の id は、URL で `encodeURIComponent` して送る。(ihub.core 0.6.0 の画面は、そうしている)

## 0.5.0 (2026-11)

### 修正

- GitHub の OAuth で認証しても、画面が「GitHub に接続していません。」のままになる不具合を直した。(yanqirenshi/iHub#156) 求める権限に `read:user` を足した。(`repo project read:org read:user`)
  - 原因: 画面が接続の確認に使う sogh の viewer の問い合わせは、`email` を読む。`email` を読むには、`read:user` か `user:email` の権限が要るが、これまでの 3 つの権限 (`repo`・`project`・`read:org`) には無く、GitHub が `INSUFFICIENT_SCOPES` を返して、`viewer` が `null` になっていた。(sogh の問い合わせは、変えていない)
  - **利用側への影響**: すでに OAuth で認証している人は、この版にしたあとで、認証し直す。(得ているトークンには `read:user` が無く、直らない。Account タブで、「GitHub で認証する」(または「認証し直す」) を押す) 個人用アクセストークンを使っている人は、トークンに `read:user` の権限を足す。(トークンの権限は、`repo`・`project`・`read:org`・`read:user` の 4 つ)
  - テスト (`test/github.test.mjs`) の、認可画面へ送るときの `scope` の確認も、合わせた。
- `@yanqirenshi/ihub.core` 0.5.0 と、版をそろえる。(この修正のほかに、ihub.srv のコードの変更は無い)

## 0.4.0 (2026-11)

### 追加

- データのフォーマット: `data/wbs/workpackages.json` の各レコードに、任意の `plan: { from, to }` (予定の期間) を書けるようにした。(yanqirenshi/iHub#133。艦橋の Schedule タブが、矢羽根で描く)
  - スキーマ (`schemas/wbs/workpackages.schema.json`): `from`・`to` は、どちらも必須の、`'YYYY-MM-DD'` の形 (`^[0-9]{4}-[0-9]{2}-[0-9]{2}# 更新履歴 (@yanqirenshi/ihub.srv)

`@yanqirenshi/ihub.core` と同じ版にそろえて出します。
版は [semver](https://semver.org/lang/ja/) で付けます。0.x の間は、API・データのフォーマット・CLI を変えるときに、minor を上げます。
(リポジトリ全体の更新履歴は、[ルートの CHANGELOG.md](https://github.com/yanqirenshi/iHub/blob/main/CHANGELOG.md) にあります)

) の文字列。知らない項目は、書けない。
  - ルール (`validation/rules.mjs` の WBS の検査): `plan` の日付が、実在する日付であること (例: `2026-02-30` は誤り) と、`to` が `from` より前でないこと (同じ日はよい) を検査する。誤りは、`ihub-srv check` と、API の書き込み (400) で、理由を日本語で知らせる。(例: `wbs/workpackages: plan.to が plan.from より前です。(id=21, from=2026-11-30, to=2026-11-01)`)
  - `plan` の無いワークパッケージは、これまでどおり正しい。
- テストを足した。(`plan` があるときと無いとき・同じ日・形の誤り・実在しない日・`to` が `from` より前)

### 利用側への影響

- データは、書き換えなくてよい。(`plan` は任意)
- `plan` を書くときは、日付の形と順序を守る。(守らないと、`ihub-srv check` が知らせ、API の書き込みが 400 になる)

## 0.3.1 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.3.1 と、版をそろえる)
- テストを足した。GitHub の OAuth の戻り先に、`?tab=` などのクエリがあっても、そのまま戻る (`safeReturnTo`・callback)。ほかのサイトへは、戻さない。(yanqirenshi/iHub#127)

## 0.3.0 (2026-11)

- スキーマの説明文 (`schemas/overview/nodes.schema.json`) の「コックピット」を、「艦橋」に直した。(動きは変わらない。`@yanqirenshi/ihub.core` 0.3.0 と、版をそろえる)

## 0.2.7 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.2.7 と、版をそろえるだけ)

## 0.2.6 (2026-11)

### 変更

- `engines` の `node` を、`>=20.12` から `>=22` にした。(docs の「導入のしかた」の「Node.js (22 以上。24 で動作を確かめています)」と、そろえた。Node.js 20 は、2026-04 に保守期間が終わっているため。22 より前の Node.js で、動かなくなる機能の変更ではなく、保守期間の終わった版を、対象から外す)

## 0.2.5 (2026-11)

### 修正

- `ihub-srv migrate-er` が、`column_type` が `ID` の主キーも、識別子 (`identifiers.json`) にするようにした。(yanqirenshi/iHub#106)
  - これまでは、`IDENTIFIER` だけを識別子にしていた。フラット形式の主キーのインスタンスには、`IDENTIFIER` のデータ (UkiyoSnow) と、`ID` のデータ (iwo.Studio・Bokasafn) があり、`ID` の主キーは、すべて属性 (`attributes.json`) になっていた。
  - いまは、`IDENTIFIER` か `ID` のインスタンスが指すマスタを、識別子にする。それ以外のインスタンス (外部キーなど) が指すマスタは、属性。識別子か属性かは、COLUMN ごとではなく、**インスタンスごと**に決める。
  - 同じ COLUMN が、あるテーブルでは主キー、ほかのテーブルでは外部キーのとき (例: `user_id`) は、識別子のマスタと、属性のマスタに分ける。(階層形式では、`identifiers[]` は識別子のマスタを、`attributes[]` は属性のマスタを指すため。#100 のマスタの鍵に、識別子 / 属性の別を足した。COLUMN の `_id` を引き継ぐのは、COLUMN ごとに 1 つのマスタだけ)
  - **0.2.4 以前の `migrate-er` で変換したアプリ**は、元のフラット形式のデータ (git の履歴) から、0.2.5 以降の `migrate-er` で変換し直すと、主キーが識別子になる。
- 確かめた: iwo.Studio・Bokasafn・UkiyoSnow の、変換前のフラット形式のデータで、主キーのインスタンスだけが、すべて identifiers に入り (それ以外は、すべて attributes)、インスタンスの名前も、すべて残った。ER 図 (d3.er 0.6.1) のカラムの並びは、移す前 (主キー → 属性 → タイムスタンプ → そのほか) と同じになった。(`ihub-srv check` も通る)

## 0.2.4 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.2.4 と、版をそろえるだけ)

## 0.2.3 (2026-11)

### 修正

- `ihub-srv migrate-er` が、カラムのインスタンスの名前を、落とさないようにした。(yanqirenshi/iHub#100)
  - これまでは、インスタンス (`column_instances.json`) の `physical_name`・`description` を捨て、マスタの名前を、COLUMN の `{ logical: name, physical: code }` にしていた。(例: `id` が `USER-ID` になる。同じ COLUMN を違う名前で 2 回使うテーブルは、どちらも同じ名前になる)
  - いまは、インスタンスの名前 (`logical_name`・`physical_name`・`description`) と `data_type` が COLUMN と違うときは、名前の違うインスタンスごとに、別のマスタ (identifiers / attributes) を作って指す。
    - COLUMN と同じ名前 (または名前が無い) インスタンスは、これまでどおり、COLUMN の 1 つのマスタを指す。
    - 同じ COLUMN で同じ名前のインスタンスは、1 つのマスタを指す。
    - 最初に現れた名前 (インスタンスの `_id` の順) のマスタが、COLUMN の `_id` を引き継ぎ、2 つ目からのマスタには、ER のどの `_id` とも重ならない値を振る。(何度変換しても、同じ結果になる)
    - インスタンスの、写し先の決まっていない項目 (アプリが足した項目) は、`entities[].identifiers[]` / `attributes[]` の行に、そのまま写す。
  - 変換のあとに、マスタの数 (COLUMN から作った数・名前の違いで増えた数) を表示する。
  - 描画 (d3.er・model.er) は、変わらない。
  - **0.2.2 以前の `migrate-er` で変換したアプリ**は、元のフラット形式のデータ (git の履歴) から、0.2.3 以降の `migrate-er` で変換し直すと、名前が戻る。
- 確かめた: iwo.Studio (インスタンス 132 件) と UkiyoSnow (202 件) の、変換前のフラット形式のデータで、すべてのインスタンスの名前が、変換のあとのマスタの名前と一致した。(`ihub-srv check` も通る)

## 0.2.2 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.2.2 と、版をそろえるだけ)

## 0.2.1 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.2.1 と、版をそろえるだけ)

## 0.2.0 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.2.0 と、版をそろえるだけ)

## 0.1.1 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.core` 0.1.1 と、版をそろえるだけ)

## 0.1.0 (2026-11)

iHub の API サーバー (`server/`) を、npm のパッケージにした、最初の版です。
iHub をフォルダごとコピーして使っていたアプリは、[コピー版からの移行](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/migrate.md) を見てください。

### 切り出し

- 公開する名前: `createApp`・`serve`・`registerGithub`・`createValidation`・`validateData`・`validateDataDir`・`COLLECTIONS`。
- スキーマ (`src/schemas/`) と、整合性のルールを、パッケージに入れた。

### `createApp`

- `app_name`: ログと、書き込んだ画面の id を送るヘッダー名 (`X-{app_name}-Client`) の名前。(既定 `iHub`)
- `extensions`: アプリ固有のドメインを足す。`schemas_dir` (追加のスキーマ)・`rules` (追加の整合性ルール)・`routes` (追加のルート)。
- `github`: GitHub の OAuth の設定。(省略すると、環境変数 `GITHUB_OAUTH_CLIENT_ID`・`GITHUB_OAUTH_CLIENT_SECRET`)

### CLI `ihub-srv`

- `ihub-srv [--data <dir>] [--static <dir>] [--port <n>] [--app-name <name>]`: 起動する。作業フォルダの `.env.local` を、環境変数として読む。
- `ihub-srv check <dir>... [--schemas <dir>]`: データのフォルダを、スキーマとルールで検証する。
- `ihub-srv init [dir]`: 雛形から `data/` を作る。
- `ihub-srv init --app [dir] [--force | --skip-existing | --only <path>]`: 雛形から、アプリのファイル (`src/`・`public/` など) を作る。
- `ihub-srv convert-legacy <src/data> <data> [--force]`: 古い形式のデータを、`data/` の JSON に変換する。
- `ihub-srv migrate-er <data>`: ER のデータを、フラット形式から階層形式に変換する。

### データのフォーマット

- ER のエンティティに、テーブルの色 `color: { base, inner }` (どちらも任意) を足した。(`@yanqirenshi/model.er` 0.2.0 のスキーマ)
- `ihub-srv migrate-er` が、フラット形式の TABLE・COLUMN の、写し先の決まっていない項目 (`color` など) を、そのまま entity (COLUMN は identifiers / attributes) に写す。

### GitHub の OAuth

- OAuth App の Web アプリケーションフロー。(`GET /api/github/token`・`GET /api/github/oauth/login`・`GET /api/github/oauth/callback`・`DELETE /api/github/token`)
- コードとトークンの交換は、サーバーで行う。トークンは、メモリにだけ持つ。
- 設定が無いときは、`configured: false` を返すだけで、ほかは変わらない。
