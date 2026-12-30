# 更新履歴

`@yanqirenshi/ihub.core` と `@yanqirenshi/ihub.srv` は、同じ版にそろえて出します。
変更の詳しい内容は、パッケージごとの CHANGELOG (npm のパッケージにも入っています) に書きます。

| パッケージ | 更新履歴 |
|---|---|
| `@yanqirenshi/ihub.core` | [packages/ihub.core/CHANGELOG.md](packages/ihub.core/CHANGELOG.md) |
| `@yanqirenshi/ihub.srv` | [packages/ihub.srv/CHANGELOG.md](packages/ihub.srv/CHANGELOG.md) |

版は [semver](https://semver.org/lang/ja/) で付けます。0.x の間は、設定の形・公開する部品・データのフォーマット・API・CLI を変えるときに、minor を上げます。

## 0.22.3 (2026-12)

- `@yanqirenshi/ihub.core`: ER 図の関係を、端の記号のまわり (縦の棒の端の横・三叉の先の横・白い丸の外側) でも、Ctrl + クリック (Mac は ⌘ + クリック) で開けるようにした。(yanqirenshi/iHub#372) 記号のまわりから始めたドラッグは、テーブルを動かす。`@yanqirenshi/d3.er` の範囲を `^0.7.2` に上げた。(`ER.js` のコードは変えていない)
- `@yanqirenshi/ihub.srv`: 版をそろえた。(コードとスキーマの変更は無い)

## 0.22.2 (2026-12)

- `@yanqirenshi/ihub.core`: ER 図の関係の線を、テーブルから記号までの短い線と三叉の中心でも、Ctrl + クリック (Mac は ⌘ + クリック) で開けるようにした。(yanqirenshi/iHub#368) `@yanqirenshi/d3.er` の範囲を `^0.7.1` に上げた。(`ER.js` のコードは変えていない)
- `@yanqirenshi/ihub.srv`: 版をそろえた。(コードとスキーマの変更は無い)

## 0.22.1 (2026-12)

- `@yanqirenshi/ihub.core`: ER 図の関係の線を、Ctrl + クリック (Mac は ⌘ + クリック) で、インスペクタに出すようにした。(yanqirenshi/iHub#364) 位置・カーディナリティ・オプショナリティ・種類・説明を書き換えられる。`@yanqirenshi/d3.er` の範囲を `^0.7.0` に上げた。
- `@yanqirenshi/ihub.srv`: 版をそろえた。(コードとスキーマの変更は無い)

## 0.22.0 (2026-12)

- `@yanqirenshi/ihub.core`: 図のインスペクタに「説明」タブを足した。(yanqirenshi/iHub#360) 画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule・ER 図・TM・クラス図の 7 つで、説明 (`description`) の欄を持つ要素のタブは「プロパティ」「説明」「JSON」の 3 枚になり、説明は Markdown で見る (プレビュー)・書く (編集) ようになった。説明の中の HTML は DOMPurify を通してから描き、リンクは新しいタブで開く。`dompurify` (`^3.5.2`) を `dependencies` に足した。艦橋の Schedule で説明を配列で書いたレコードは、これまでどおり 2 枚。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.22.0` にそろえた。
- `@yanqirenshi/ihub.srv`: ihub.core 0.22.0 と、版をそろえる。コードとスキーマの変更は無い。
- 画面の機能が増えたので、minor を上げた。データの形・設定の形・公開 API・`ihub-srv` の API と検査は変わらない。

## 0.21.3 (2026-12)

- `@yanqirenshi/ihub.core`: インスペクタに「説明」の欄が増えた。(画面遷移図のノードと線・システム構成図の線・艦橋の Overview の線・艦橋の Schedule) 画面遷移図のノードには、「URL パスの位置 X・Y」の欄も増え、URL パスの文字を動かせる。(yanqirenshi/iHub#354) 次の 5 つを上げた。
  - `@yanqirenshi/d3.sitemap`: `^0.9.7`
  - `@yanqirenshi/model.sitemap`: `^0.1.6`
  - `@yanqirenshi/model.yabane`: `^0.2.1`
  - `@yanqirenshi/model.deployment`: `^0.1.3`
  - `@yanqirenshi/model.unchi`: `^0.1.4`
- `@yanqirenshi/ihub.srv`: model.sitemap・model.deployment・model.unchi の範囲を上げた。コードとスキーマの変更は無く、`ihub-srv check` の結果も変わらない。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.21.3` にそろえた。
- データの形・設定の形・公開 API・`ihub-srv` の API と検査は変わらないので、patch を上げた。

## 0.21.2 (2026-12)

- `@yanqirenshi/ihub.core`: インスペクタを広げたとき (220〜640px) も、図の上の知らせがインスペクタに隠れないようにした。(yanqirenshi/iHub#350) 画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule・ER 図・TM の図・クラス図の 7 つ。艦橋の Schedule の右上のボタンも、インスペクタの幅に付いて動く。クラス図の知らせは、0.21.1 で直し漏れていた (左右とも 8px のままだった) ので、ほかの図にそろえた。
- `@yanqirenshi/ihub.core`: 画面遷移図の線の「線の種類」(実線・破線・点線) を、インスペクタで変えられ、図にも描かれるようにした。(yanqirenshi/iHub#350) `@yanqirenshi/d3.sitemap` を `^0.9.6` に、`@yanqirenshi/model.sitemap` を `^0.1.4` に上げた。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.21.2` にそろえた。
- `@yanqirenshi/ihub.srv`: `@yanqirenshi/model.sitemap` の範囲を `^0.1.4` に上げた。コードの変更は無い。(`ihub-srv check` の検査は変わらない)
- データの形・設定の形・公開 API は変わらない。

## 0.21.1 (2026-12)

- `@yanqirenshi/ihub.core`: 図の上に出るエラーの知らせが、左のサイドメニューと右のインスペクタに隠れていたのを直した。(yanqirenshi/iHub#344) 画面遷移図・システム構成図・艦橋の Overview・ER 図・TM の図の 5 つ。インスペクタが開いている間は、知らせの「閉じる」ボタンを押せなかった。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.21.1` にそろえた。
- `@yanqirenshi/ihub.srv`: `@yanqirenshi/model.sitemap` の範囲を、`^0.1.0` から `^0.1.3` に上げた。(yanqirenshi/iHub#341) コードの変更は無い。(`ihub-srv check` の検査は変わらない)
- データの形・設定の形・公開 API は変わらない。

## 0.21.0 (2026-12)

- `@yanqirenshi/ihub.core`: 画面遷移図のインスペクタで、ノードの「URL パス」(`path`) と「余白」(`padding`) を変えられるようにした。(yanqirenshi/iHub#339) 項目を決める `@yanqirenshi/model.sitemap` を、0.1.3 に上げた。(`^0.1.1` → `^0.1.3`)
- `@yanqirenshi/ihub.core`: 画面遷移図 (`/screens?tab=screen-transition-diagram`) の背景の色を、白 (`#ffffff`) から `#f8f8f8` にした。(yanqirenshi/iHub#342) ほかの図の背景・ノードの色・グリッドは変わらない。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.21.0` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。(`ihub-srv check` の検査は変わらない)
- データの形・設定の形・公開 API は変わらない。(`path`・`padding` は、これまでも `data/sitemap/nodes.json` に書けた)

## 0.20.1 (2026-12)

- `@yanqirenshi/ihub.core`: 設定の `tabs` で、既定のタブを `hidden: true` で消してから、同じ `code` で足し直したとき、そのタブのパネルが出なかったのを直した。(yanqirenshi/iHub#335) 0.15.0〜0.20.0 では、設定の `panels` に部品を書いていないタブは、中身が空になっていた。いまは、消す前のタブの `panel`・`props` などを引き継ぐ。並び (足し直したタブは末尾) は変えていない。
- この書き方をしていないアプリでは、何も変わらない。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.20.1` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。
- データの形・設定の形・公開 API は変わらない。

## 0.20.0 (2026-12)

- `@yanqirenshi/ihub.core`: アカウントのページの Pages タブで、自分だけの、タブの表示/非表示・並べ替え・初めに開くタブを変えられるようにした。(yanqirenshi/iHub#328 の 4-B) 「保存」を押すまで書き込まず、`data/local/pages.json` だけに書く。タブの並び (`tabs.order`) も、設定の `tabs`・`data/ui/pages` に書ける。
- `@yanqirenshi/ihub.srv`: `local/pages` のスキーマと、`ui/pages` の `tabs.order`、`ihub-srv check` の検査を足した。
- データの形に、`local/pages` と `tabs.order` が増えた。どちらも、書かなければ、これまでどおり。公開 API の名前は、増えていない。
- ihub.core と ihub.srv は、そろえて上げる。(ihub.srv が 0.19 以前のときは、画面は既定のままで、保存はできない)
- docs (カスタマイズ・データ・画面の見方・困ったとき・更新のしかた) と、ihub.core の README を、0.20.0 に合わせた。更新のしかたに、「0.19.x から 0.20.x に上げるとき」を足した。

## 0.19.0 (2026-12)

- `@yanqirenshi/ihub.core`: アカウントのページ (`/account`) の Pages タブで、画面の定義を見られるようにした。(yanqirenshi/iHub#328 の 4-A) ページの一覧・1 ページの中身・パネルの一覧を、読むだけで見せる。項目ごとに、既定・設定・data/ のどこで決まったかの印と、登録表に無い名前の印を付ける。詳しくは、ihub.core の CHANGELOG。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。
- データの形・設定の形・公開 API は変わらない。
- docs (カスタマイズ・画面の見方・困ったとき・更新のしかた) と、ihub.core の README を、0.19.0 に合わせた。更新のしかたに、「0.18.x から 0.19.x に上げるとき」を足した。

## 0.18.0 (2026-12)

- `@yanqirenshi/ihub.core`: サイドメニューの項目に、`url` のかわりに、`page` (ページの id) を書けるようにした。(yanqirenshi/iHub#322) `url` は、ページの定義の `path` (配列なら先頭) から作る。data/ で `path` を変えても、メニューが追いつく。詳しくは、ihub.core の CHANGELOG。
- 参照アプリ・雛形の `src/config/ACCOUNT_MENUS.js` の項目を、全部 `page` に替えた。メニューの `code`・並び・個人の設定は、変えていない。
- `url` だけを書いた項目は、これまでどおり動く。古い ihub.core (0.17 以前) では、`page` だけの項目は動かない。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。
- docs (カスタマイズ・更新のしかた・コピー版からの移行) と、ihub.core の README を、0.18.0 に合わせた。更新のしかたに、「0.17.x から 0.18.x に上げるとき」を足した。

## 0.17.0 (2026-12)

- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: ページの URL (`path`) を `data/ui/pages.json` に書けるようにし、ルートを、ページの定義から作れるようにした。(yanqirenshi/iHub#316) 詳しくは、各パッケージの CHANGELOG。
- 参照アプリ・雛形の `src/Router.js` を、`<PageRoutes/>` 1 つにした。手書きの `Router.js` も、そのまま動く。
- サイドメニューから `/ui-design`・`/next.js` を外した。(ルートもページの部品も無かった) docs の Class 図の URL を、`/classes` から `/class-diagram` にした。(`/classes` は、タブのページ (クラス) の URL)
- `path` を使うには、ihub.core と ihub.srv を、両方 0.17 以上にする。(古い ihub-srv の `check` は、`path` を書いた `ui/pages` を止める)
- `data/ui/pages.json` に `path` を書かず、config の `registry.pages` を書かないアプリは、画面もルートも変わらない。
- docs (カスタマイズ・データの管理・更新のしかた・コピー版からの移行・PageRoutes) と、各 README を、0.17.0 に合わせた。更新のしかたに、「0.16.x から 0.17.x に上げるとき」を足した。

## 0.16.0 (2026-12)

- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: ページのタブとパネルを、`data/ui/pages.json` (画面の定義) で変えられるようにした。(yanqirenshi/iHub#310) 詳しくは、各パッケージの CHANGELOG。
- 画面の定義を使うには、ihub.core と ihub.srv を、両方 0.16 以上にする。(古い ihub-srv の `check` は、「ui/pages: スキーマがありません」で止まる)
- `data/ui/pages.json` を置かず、config の `registry` を書かないアプリは、何も変わらない。
- docs (カスタマイズ・データの管理・更新のしかた・コピー版からの移行) と、各 README を、0.16.0 に合わせた。更新のしかたに、「0.15.x から 0.16.x に上げるとき」を足した。

## 0.15.0 (2026-12)

- `@yanqirenshi/ihub.core`: パネルの登録表 (名前 → 部品) と、ページの定義 (`PAGE_DEFS`。タブのあるページ 18 個・タブ 61 個) を作り、`TabbedPage` が、タブの `panel` (登録表の名前) と `props` でパネルを出すようにした。(yanqirenshi/iHub#300) 設定の `tabs` のタブに、`panel`・`props` を書ける。設定の `tabs` を、同じ `code` の既定のタブに「重ねる」ようにした (書かなかった項目は、既定のまま残る)。`TabbedPage` の `panels` は、省略できる。名前が登録表に無いときは、「パネル "X" がありません。」と出る。
- `@yanqirenshi/ihub.core`: `TabbedPage` は、タブを切り替えるたびに、パネルを作り直す。(同じパネルを、`props` (`start_id` など) の違う 2 つのタブに置いても、切り替えで表が変わる。yanqirenshi/iHub#308)
- `@yanqirenshi/ihub.core`: `PAGE_EXTERNAL_RESOURCES` の WBS のタブに渡す `start_id` を、数の `1` から文字列の `"1"` にそろえた。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.15.0` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。
- docs を、0.15.0 に合わせた。(カスタマイズ・TabbedPage・更新のしかた。更新のしかたに、0.14.1〜0.14.4 の分と、`src/setupProxy.js` を手で直す注意も足した)
- 画面・データの形は変わらない。これまでの設定の書き方も、そのまま効く。

## 0.14.4 (2026-12)

- `@yanqirenshi/ihub.core`: GitHub の知らせ (艦橋の Cockpit・Repositories・Projects の、未接続・読み込みの失敗) の左右に、111px の余白を取った。(yanqirenshi/iHub#303) 窓が狭いときに、文の左端が、サイドメニューの下にならない。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.14.4` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。
- データの形・設定の形は変わらない。

## 0.14.3 (2026-12)

- `@yanqirenshi/ihub.core`: 画面遷移図の初めの位置を、左と上に 120px 空けた。(yanqirenshi/iHub#298) 左上の箱が、サイドメニューの下にならない。保管した位置があるときは、それを使う。
- `@yanqirenshi/ihub.core`: 雛形の版を `^0.14.3` にそろえた。

## 0.14.2 (2026-12)

- `@yanqirenshi/ihub.srv`: `--static` で画面を配信しているとき、画面のページ `/api` を URL から直接開く (再読み込みする) と 404 の JSON になっていたのを、画面 (`index.html`) を返すようにした。(yanqirenshi/iHub#296) `/api/` 以下の API は変えていない。
- `@yanqirenshi/ihub.core`: コードの変更は無い。雛形の開発サーバーの中継 (`src/setupProxy.js`) を `/api/` 以下だけにし、雛形の版を `^0.14.2` にそろえた。

## 0.14.1 (2026-12)

- `@yanqirenshi/ihub.core`: パネルの無いタブを、タブの一覧から外した。(yanqirenshi/iHub#294) 市場 (`user-scenario`・`customer-journey-map`・`use-case`)・DevOps (`bpmn`)・画面 (`screens`) のタブは、開くと中身が空だった。市場・DevOps の既定のタブは、WBS になる。ページの id・メニューの code・残るタブの code は変えていない。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.14.1` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。
- データの形・設定の形は変わらない。

## 0.14.0 (2026-12)

- `@yanqirenshi/ihub.srv`: WBS の 3 つのコレクション (`wbs/projects`・`wbs/wbs`・`wbs/workpackages`) に、利用側のアプリが項目を足せるようにした。(yanqirenshi/iHub#281) `extensions.schemas_dir` (CLI では `--schemas`) のフォルダに `wbs/{projects,wbs,workpackages}.extension.json` を置き、足す項目だけを `properties` (と `$defs`) に書く。iHub が、基本形のスキーマに重ねて検査する。(`ihub-srv check`・API サーバーの書き込みの検証の、どちらも) 基本形にある名前・`_` で始まる名前・`order` は足せない。`required` などは書けない。
- `@yanqirenshi/ihub.srv`: `ihub-srv` の起動 (`ihub-srv --data data`) でも、`--schemas` を読むようにした。(0.13.2 までは、`check` だけ) CLI で起動している hub は、これで拡張を渡せる。
- `@yanqirenshi/ihub.srv`: スキーマで `format` (`date`・`date-time` など) を使えるようにした。(`ajv-formats` を依存に足した) パッケージのスキーマは変えていない。利用側が足したコレクションのスキーマ (`*.schema.json`) でも使える。
- `@yanqirenshi/ihub.core`: 版だけ上げた。(コードの変更は無い) 足した項目は、画面 (WBS の表の列・追加のフォーム) には出ない。利用側のページで、`wbs.get(id)._core` から読む。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.14.0` にそろえた。
- 拡張を置いていないアプリでは、何も変わらない。

## 0.13.2 (2026-12)

- `@yanqirenshi/ihub.core`: WBS のノードのページ (`FrameWbsNode`・`FrameWbsNodeTabs`) で、見出し (`HeadWbsPage`)・追加のフォーム (`AddWbsNode`)・タブ (`TabsSearchParam`) も、WBS の表と同じに、枠の外側に左右 111px の余白を取るようにした。(yanqirenshi/iHub#275) 窓が狭いとき (幅 1422px 未満) に、3 つの左の端が、サイドメニューの下にならない。窓が広いとき (1422px 以上) は、位置も幅も変わらない。`HeadWbsPage`・`AddWbsNode`・`TabsSearchParam` そのものと、frame の props は変えていない。frame の `children` は、余白の外のまま。hub の画面でも、同じに変わる。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.13.2` にそろえた。
- `@yanqirenshi/ihub.srv`: ER で、カラム (`identifiers`・`attributes`) の無いエンティティを端にした結線を、`ihub-srv check` が誤りにするようにした。(yanqirenshi/iHub#276) 0.13.1 までは検査を通り、ER 図の所に「ER 図を描けませんでした。」が出ていたデータ。(d3.er は結線をカラムに付けるので、描けない) 直し方は、そのエンティティにカラムを 1 つ足すか、その結線を消すか。API サーバーは、この誤りを新しく作る書き込みを断る。(もとからこの誤りがあるデータでも、ほかの書き込みは止めない) 結線の端でない、カラムの無いエンティティは、これまでどおり誤りにしない。検査は ihub.srv の `src/validation/rules.mjs` に置いた。(model.er の `check` ではなく。Foolsgolds/Assholes#289) 図が描けるデータでは、何も変わらない。CI などで `ihub-srv check` を回しているアプリは、当たるデータがあると、落ちるようになる。(そのデータは、もとから ER 図が描けていない)
- データの形・設定の形は変わらない。

## 0.13.1 (2026-12)

- `@yanqirenshi/ihub.core`: 図のライブラリが描けずに例外を投げても、アプリ全体が真っ白にならないようにした。(yanqirenshi/iHub#265) 図を描く 8 つの所 (7 つの図と、「Entity の追加」のイメージ) を、エラーの受け皿で囲んだ。図の所に「〜を描けませんでした。」と例外のメッセージが出て、ヘッダー・左のナビ・ページのタブは残る。データを直すと、読み込み直さなくても描き直される。公開している `ErrorBoundary` の props と動きは、変えていない。
- `@yanqirenshi/ihub.core`: d3.ter を `^0.5.3` に上げた。TM のエンティティに `identifiers`・`attributes` が無くても、描ける。(0.13.0 までは、真っ白になっていた) `position` が `null`・`x` だけ・`y` だけのエンティティも、無い所を 0 として描く。(yanqirenshi/iHub#269)
- `@yanqirenshi/ihub.core`: d3.er を `^0.6.9` に上げた。ER 図で、カラムが 1 つも無いエンティティが、名前だけの箱で描かれる。(0.13.0 までは、真っ白になっていた) ただし、そのエンティティを結線の端にすると描けない。(`ihub-srv check` は通る。図の所に、d3.er のメッセージが出る) 結線の `details` が無いカラムを指すときも、図の所に、どの結線・エンティティ・id かが分かる文が出る。(0.6.9。yanqirenshi/iHub#269)
- `@yanqirenshi/ihub.core`: lock を持っているアプリは、0.13.1 に上げると、d3.ter 0.5.3 と d3.er 0.6.9 が入る。
- `@yanqirenshi/ihub.core`: TM で、`position`・`size` の無いエンティティに、d3.ter に渡す前に既定値 (0, 0) を補うようにした。(model.tm の `entityWithDefaults`) (0, 0) に描かれ、ドラッグすると、動かした先の位置が数で保存される。(0.13.0 までは、移動量が `NaN` になり、保存できなかった) 保存してあるデータは変えない。ドラッグの保存でも、同じ既定値を補ってから動かした量を足すので、`x` だけの位置のエンティティも、x・y とも数で保存される。(yanqirenshi/iHub#269)
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.13.1` にそろえた。
- `@yanqirenshi/ihub.core`: WBS の表 (`WBSTable`) の Description 列を、はじめは出さないようにした。(yanqirenshi/iHub#267) 表の上の「Columns」のボタンで出せる。出す・出さないは覚えず、WBS のデータが変わったとき・ページを移って戻ったときは、出さない状態に戻る。出していないあいだは、CSV の「階層」「フラット」に Description の列が入らない。`columns` を渡している表は変わらない。
- `@yanqirenshi/ihub.core`: WBS の表を置いている 8 つの所で、表の枠の外側に、左右 111px の余白を取るようにした。(yanqirenshi/iHub#267) 窓が狭いときに、表 (「Wp」のボタン・Code の列・「Columns」の一覧) が、左のサイドメニューの下にならない。窓が広いとき (1440px 以上) は、表の位置と幅は変わらない。hub の画面でも、同じに変わる。
- `@yanqirenshi/ihub.core`: d3.* を最新の版にした。(yanqirenshi/iHub#271) d3.classes `^0.14.2`・d3.deployment `^0.11.6`・d3.sitemap `^0.9.5`・d3.unchi `^0.10.5`・d3.yabane `^0.9.1`。基盤の assh0le も `^0.5.12` にした。(lock の中で 1 つにまとまる) d3.er・d3.ter は、もう最新なので、変えていない。iHub のコードの変更と、見た目・動きの違いは無い。
- 参照アプリ (ルートの `package.json`) の `@yanqirenshi/d3.network` も、`^0.11.4` にした。(参照アプリの `src/` では使っていない。依存から外すかは、別の話)
- `@yanqirenshi/ihub.srv`: コードの変更は無い。版をそろえた。
- データの形・設定の形は変わらない。

## 0.13.0 (2026-12)

- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: TM の再帰の線の形を変えた版 (d3.ter 0.5.0・model.tm 0.1.5) を取り込んだ。(yanqirenshi/iHub#256) 再帰表 (RECURSION) を `mapping` に持つ自己結線が、ループと垂下線ではなく、エンティティから再帰表の辺までの直線と、直線の上の○から直角に折れて戻る線で描かれる。記号の場所も変わる。(`from` は直線のエンティティの側、`to` は直線の再帰表の側) データは変えなくてよい。形を整えるには、両端の接続位置を、再帰表のある側の辺に来る角度にする。(インスペクタで直せる) 再帰表の無い自己結線と、対応表・対照表の自己結線は、ループのまま。d3.ter の範囲が `^0.4.x` だったので、0.12.1 までを使っているアプリには、自動では入らない。iHub のコードの変更は、コメントだけ。データの形・設定の形は変わらない。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.13.0` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。`tm/relationships` のスキーマの説明を、model.tm 0.1.5 にそろえた。(検査は変わらない)
- `@yanqirenshi/ihub.core`: WBS の表 (`WBSTable`) の Description 列で、WBS の説明 (`description`) が段落ごとの文字列の配列のときは、はじめの段落 (第 1 要素) だけを出すようにした。(yanqirenshi/iHub#258) これまでは、全部の要素が続けて 1 つのセルに出ていた。文字列のときは、これまでどおり。空の配列・無いときは、空。`columns` を渡していない `WBSTable` の全部 (`/wbs`・WBS のノードのページ・各ページの「WBS」のタブ・設計のページの 4 つのタブ) に効く。データの形・設定の形は変わらない。
- `@yanqirenshi/ihub.core`: WBS のノードのページの見出し (`HeadWbsPage`) で、WBS の説明 (`description`) が段落ごとの文字列の配列のときは、要素ごとに段落を分けて、全部を出すようにした。(yanqirenshi/iHub#260) 段落の間は 8px 空ける。これまでは、全部の要素が、区切り無しで 1 行に続けて出ていた。配列の中の空の文字列は、段落にしない。空の配列は、説明が無いときと同じ。文字列・無いときは、これまでどおり。(DOM も変わらない) 見出しの寄せ (`headAlign`) は、全部の段落に効く。表 (WBSTable) は、#258 のとおり、第 1 要素だけ。

## 0.12.1 (2026-11)

- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: 艦橋の Overview の線を、破線・点線で描ける版 (d3.unchi 0.10.4・model.unchi 0.1.3) を取り込んだ。(yanqirenshi/iHub#252) 線のインスペクタに「線の種類」(`stroke.type`。`solid`・`dashed`・`dotted`) が増え、データにも書ける。空や知らない文字で適用すると、誤りを出して書かない。(空にしても、項目は消えない) いままで線の `stroke.type` に何か書いていたデータは、描かれ方が変わる。範囲が `^` なので、0.12.0 を新しく `npm install` したアプリにも入っている。iHub のコードの変更は無い。データの形・設定の形は変わらない。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.12.1` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。`stroke.type` を書いた線の `POST`・`PATCH`・検査のテストを足した。

## 0.12.0 (2026-11)

- `@yanqirenshi/ihub.core`: ビジネスのページに、TM のデータ (`data/tm/` の entities・identifiers・attributes・relationships) を表で見るタブ (Entities・Identifiers・Attributes・Relationships) を、「TM」と「機能一覧」の間に足した。(yanqirenshi/iHub#224) 並びはファイルの順。(書き換え・削除は、表からはできない)エンティティの識別子・属性、結線の接続元・接続先は、id ではなく名前で出す。Identifiers・Attributes は、名前を論理名と物理名の列に分けて出す。(yanqirenshi/iHub#230) 初めに開くタブは、これまでどおり TM。
- `@yanqirenshi/ihub.core`: ビジネスのページの Entities のタブに、「Entity の追加」ボタンを足した。(yanqirenshi/iHub#232) 押すと、モーダルのフォーム (叩き台) が出て、エンティティを 1 件足せる。左の枠にエンティティのイメージ (入力から d3.ter で描く)、右の枠にタブ「基本」(種別・論理名・物理名・説明)・「Identifiers」・「Attributes」(左に選んだ一覧、右に検索とマスタの一覧。行を押して選ぶ) が並ぶ。
- `@yanqirenshi/ihub.core`: ビジネスのページの Identifiers・Attributes・Relationships のタブに、「Identifier の追加」「Attribute の追加」「Relationship の追加」ボタンを足した。(yanqirenshi/iHub#238) 押すと、モーダルのフォームが出て、レコードを 1 件足せる。結線は、2 つのエンティティの位置から、向かい合う辺に接続位置 (`from.position`・`to.position`) を決めて保存する。(yanqirenshi/iHub#240) 4 つの「〜 の追加」のモーダルを開いている間は、サイドメニューも、モーダルの背景の下になる。「Entity の追加」のイメージは、論理名が空のあいだ、「????????」ではなく、薄い色の「(論理名)」と出す。
- `@yanqirenshi/ihub.core`: 艦橋の Overview のタブを開いている間だけ、ドックの右端に「要素の追加」の丸を出すようにした。(yanqirenshi/iHub#242) 押すと、吹き出しの中に、ノードの登録フォーム (叩き台。名称・幅・高さ・背景色・枠線の色) が出て、最上位のノードを足せる。(いまのノードの右に置く。吹き出しは開いたままで、続けて足せる) フォームの項目は、名称・幅・高さ・背景 (色・不透明度)・枠線 (種類・色・太さ・角の丸み・影)・文字 (大きさ・色・太さ)・説明・リンクの 15 個。(yanqirenshi/iHub#244) 色は `CSS.supports` で確かめ、色でない文字は保存しない。(背景色・枠線の色も) タブ (やページ) を開いている間だけ、ドックに丸を足すフック `useDockOperator` を公開した。設定の `operators` の形は、変わらない。
- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: インスペクタの項目を足した版 (model.unchi 0.1.2・model.core 0.1.2・model.tm 0.1.4・model.er 0.2.3) を取り込んだ。(yanqirenshi/iHub#246) 艦橋の Overview のノードのインスペクタに、8 項目 (文字の大きさ・色・太さ・角の丸み・影・背景の不透明度・説明・リンク) が増える。TM・ER 図のエンティティのインスペクタに、属性の行ごとに「NOT NULL: 属性の名前」の欄が増え、Null 制約 (`not_null`) を書き換えられる。「ノードの追加」のフォームのラベル「背景の透明度」を、インスペクタと同じ「背景の不透明度」に直した。
- `@yanqirenshi/ihub.core`: WBS のノードのページの枠 `FrameWbsNode`・`FrameWbsNodeTabs` に、props `showWbsTable` (WBS の表を出すか。既定は出す) と `headAlign` (見出しの寄せ) を足した。(yanqirenshi/iHub#176) **2 つの枠の見出しの既定が、左寄せから中央寄せに変わった。** 左寄せのままにするときは、`headAlign="left"` を付ける。(見出しの部品 `HeadWbsPage` にも `align` を足した。`HeadWbsPage` の既定は左寄せのまま)
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.12.0` にそろえた。
- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: TM・ER のデータ型 (`data_type`)・Null 制約 (`not_null`) の版 (model.core 0.1.1・model.tm 0.1.3・d3.ter 0.4.8・model.er 0.2.2・d3.er 0.6.7) を取り込んだ。(yanqirenshi/iHub#234) TM・ER 図のインスペクタで、識別子・属性のマスタの項目が 4 つ増える。(データ型・長さ・小数部の桁数・データ型の説明) Identifiers・Attributes のタブの表に、「データ型」の列 (`decimal(10, 2)` など) を足した。API サーバーの検査のスキーマも、そろえた。いまのデータは、そのまま読める。(ER の文字列の `data_type` も、これまでどおり使える)

## 0.11.0 (2026-11)

- `@yanqirenshi/ihub.core`: 図の要素のインスペクタを開く操作を、右クリックから **Ctrl + クリック (Mac は ⌘ + クリック)** に変えた。(yanqirenshi/iHub#222。7 つの図: ER 図・TM・クラス図・画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule) 右クリックでは、インスペクタは開かず、ブラウザの普通のメニューが出る。0.10.x までクリックだけで開いた TM の結線・クラス図の関係の線も、Ctrl + クリックにそろえた。(修飾キーの無いクリックでは開かない) Schedule の矢羽根は、修飾キーの無いクリックでは、これまでどおり行き先へ移る。
- `@yanqirenshi/ihub.core`: `@yanqirenshi/d3.er` を `^0.6.6`、`@yanqirenshi/d3.ter` を `^0.4.7`、`@yanqirenshi/d3.deployment` を `^0.11.5`、`@yanqirenshi/d3.sitemap` を `^0.9.4`、`@yanqirenshi/d3.unchi` を `^0.10.3` に上げた。(`click` のコールバックに `event` が渡る。TM の結線は、ポインタが近づくと色が変わる)
- `@yanqirenshi/ihub.core`: 判定の関数 `inspectClick`・`isInspectClick` を公開した。(アプリが足した図のパネルでも、同じ操作にそろえられる)
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.11.0` にそろえた。
- `@yanqirenshi/ihub.core`: 雛形のアプリ (`ihub-srv init --app` で作るアプリ) に、自分で作るデータのマネージャを置くフォルダ `src/manegers/` を入れた。(yanqirenshi/iHub#175。中身は `README.md` だけ)
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(ihub.core 0.11.0 と、版をそろえるだけ)

## 0.10.1 (2026-11)

- `@yanqirenshi/ihub.core`: `@yanqirenshi/d3.ter` を `^0.4.3` に上げた。(yanqirenshi/iHub#218) TM の結線のラベルの文字の上をクリックしても、結線がインスペクタに開くようになった。(0.10.0 までは、ラベルの上では開かず、線の上か、線の近くをクリックする必要があった) 線の上・線の近くのクリックは、変わらない。iHub のコードの変更は無い。データの形・設定の形は変わらない。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.10.1` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(ihub.core 0.10.1 と、版をそろえるだけ)

## 0.10.0 (2026-11)

- `@yanqirenshi/ihub.core`: 艦橋の Schedule タブに、マイルストーン (`data/master_schedule/milestones.json`) を、WBS かプロジェクトの行の、日付の位置に △ と名前で描くようにした。(yanqirenshi/iHub#216) 表示する期間に、マイルストーンの日付も入れる。ワークパッケージが無くても、描けるマイルストーンがあれば図を描く。△ は、押しても何もせず、右クリックでインスペクタ (名称・日付・見た目) を出す。`@yanqirenshi/d3.yabane` を `^0.9.0`、`@yanqirenshi/model.yabane` を `^0.2.0` に上げた。
- `@yanqirenshi/ihub.srv`: データのコレクション `master_schedule/milestones` を足した。(ファイルが無いときは空。データの移行は無い) `ihub-srv check` は、マイルストーンの id の重複・`parent` も `project` も無いもの・その先が無いもの・実在しない日付を、誤りとして知らせる。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.10.0` にそろえた。

## 0.9.2 (2026-11)

- `@yanqirenshi/ihub.core`: `@yanqirenshi/d3.classes` を `^0.14.1`、`@yanqirenshi/d3.ter` を `^0.4.2` に上げた。(yanqirenshi/iHub#212) クラス図の関係の線と、TM の結線の当たり (クリック・右クリックが届く範囲) が、図を縮小しても狭くならず、拡大率に関わらず線から約 4.5px になった。(0.9.1 は、図と一緒に拡大・縮小して、100% で約 4.5px、50% で約 2px だった。0.9.1 の項目で「約 4px」と書いたものと同じ当たり) 100% のときの動きは変わらない。100% より拡大したときは、0.9.1 より狭くなる。(200% のとき、画面の上で約 9px から約 4.5px に)iHub のコードの変更は無い。データの形・設定の形は変わらない。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.9.2` にそろえた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(ihub.core 0.9.2 と、版をそろえるだけ)

## 0.9.1 (2026-11)

- `@yanqirenshi/ihub.srv`: `ihub-srv init --app` で作る `package.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、init に使った版 (`^0.9.1` など) にするようにした。(yanqirenshi/iHub#207) これまでは、雛形に書いた `^0.6.0` のままで、`npm install` で 0.6.x が入っていた。
- `@yanqirenshi/ihub.core`: 雛形の `examples/app/package.template.json` の iHub の版を、`^0.9.1` にそろえた。
- `@yanqirenshi/ihub.core`: クラス図の図の知識 (インスペクタの項目・patch への変換) を `@yanqirenshi/model.classes` `^0.1.0` に置き換え、箱のドラッグ・右クリック、線のクリック・右クリックを、DOM で拾うのをやめて `@yanqirenshi/d3.classes` `^0.14.0` のコールバックで受けるようにした。(yanqirenshi/iHub#206) 関係の線の当たりは、線から 6px 以内から、約 4px 以内 (拡大が 100% のとき。図と一緒に拡大・縮小する) になった。線は、これまでどおりクリックでも右クリックでも開ける。データの移行は無い。
- `@yanqirenshi/ihub.srv`: `classes` の検査を model.classes の `check` に、`schemas/classes` を model.classes の `SCHEMAS` の内容にした。(検査と文言は同じ。スキーマは説明の 1 文だけが違う)

## 0.9.0 (2026-11)

- `@yanqirenshi/ihub.core`: 艦橋の Schedule タブで、矢羽根・WBS の箱・プロジェクトの箱を右クリックすると、右端にインスペクタが出て、名称・見た目 (背景色・枠線・文字)・予定の開始日と終了日 (矢羽根だけ) を書き換えられるようにした。(yanqirenshi/iHub#204。作りは Overview タブと同じ。変えた項目だけを `PATCH /api/master_schedule/{collection}/{id}` で保存する。並び順は出さない) `@yanqirenshi/d3.yabane` を `^0.8.0` に上げ、`@yanqirenshi/model.yabane` `^0.1.1` を足した。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(ihub.core 0.9.0 と、版をそろえるだけ。インスペクタの保存は、今の `master_schedule/*` のスキーマとルールを通る)

## 0.8.3 (2026-11)

- `@yanqirenshi/ihub.core`: `@yanqirenshi/d3.yabane` を `^0.7.0` に上げた。(yanqirenshi/iHub#202) 艦橋の Schedule タブで、行の区切り線を、入れ子の子どうし (子の WBS・直下のワークパッケージの帯) の間にも引くようになった。iHub のコードの変更は無い。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(ihub.core 0.8.3 と、版をそろえるだけ)

## 0.8.2 (2026-11)

- `@yanqirenshi/ihub.core`: `@yanqirenshi/d3.yabane` を `^0.6.0` に上げた。(yanqirenshi/iHub#198) 艦橋の Schedule タブで、今日が表示する期間の外のときは、現在線が出なくなった。サイクル・幅を変えて図を作り直すときは、前の図が測った名前の幅を引き継ぎ、1 度の描画で済む。初めの拡大の度合いは、d3.yabane の描き終わりの知らせ (`onDraw`) で決め直す。(動きは 0.8.1 と同じ)
- `@yanqirenshi/ihub.srv`: `wbs/workpackages` のスキーマの説明文の、古い名前 (`rows`・`items`) を直した。(スキーマの形・検査は、変わらない)

## 0.8.1 (2026-11)

- `@yanqirenshi/ihub.core`: 艦橋の Schedule タブに「−」「＋」のボタンを置き、1 目盛り (1 日・1 週・1 か月) の幅を、`50%`〜`400%` の段で変えられるようにした。(yanqirenshi/iHub#192。100% = これまでの 111。選んだ段は、サイクルごとにブラウザに覚える。幅を変えても、画面の中央にあった日付は、ほぼ中央に残る。100% より狭い段では、目盛りの見出しの文字を小さくする) データの形・設定の形は、変わらない。
- `@yanqirenshi/ihub.core`: `@yanqirenshi/d3.yabane` を `^0.5.0` に上げた。(yanqirenshi/iHub#194) 艦橋の Schedule タブの名前の列 (プロジェクト・WBS) の幅が、列ごとに、名前に合う。名前は省略せずに出す。(全角 30 文字ぶんを超える名前だけ、末尾を `…` にする) **名前の列の幅が、0.8.0 と変わる。**
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(ihub.core 0.8.1 と、版をそろえるだけ)

## 0.8.0 (2026-11)

- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: 艦橋の Schedule タブの `data/master_schedule/` を、d3.yabane の入力と同じ `projects.json`・`wbs.json`・`workpackages.json` にした。(プロジェクトをいちばん左の列に描く。WBS の入れ子・プロジェクト・WBS・ワークパッケージの見た目 (`background`・`stroke`・`font`) を書ける。ワークパッケージの `result`・`progress` は受け取るが、描かない) `@yanqirenshi/d3.yabane` を `^0.4.0` に上げた。参照アプリの `data/master_schedule/` に、d3.yabane のショーケースのサンプルを、そのまま入れた。(雛形には入れていない) **0.7.0 から: `rows.json` は `wbs.json` に、`items.json` は `workpackages.json` に、名前を変える。** (古い名前のファイルがあると、`ihub-srv check` が知らせる)

## 0.7.0 (2026-11)

- `@yanqirenshi/ihub.core`: d3.* で描く 7 つの図 (ER 図・TM・クラス図・画面遷移図・システム構成図・Overview・Schedule) で、グリッド線を描かないのを既定にした。設定の `diagrams` に `std`・`scd`・`overview`・`schedule` を足し、7 つとも `diagrams.{図}.grid` で上書きできる。(`{ draw: true }` で描く) **グリッド線を出していたアプリは、出なくなる。**
- `@yanqirenshi/ihub.core`: 艦橋の Schedule タブに「日・週・月」のボタンを置き、時間の目盛りのサイクルを切り替えられるようにした。(選んだものはブラウザに覚える。初めは週。1 目盛り (1 日・1 週・1 か月) の幅は、どれも 111 にそろえる。図の位置と拡大は、サイクルごとに覚える) `@yanqirenshi/d3.yabane` を `^0.3.0` に上げた。(日・週の見出しが出る)
- `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`: 艦橋の Schedule タブのデータを、WBS のワークパッケージの `plan` から切り離して、新しい `data/master_schedule/` (`rows.json` の行・`items.json` の予定) にした。(行は `rows.json` の順。予定は `parent` (行の id)・`name`・`plan` が必須で、行き先は任意で `wbs` (押すと `/wbs/{id}`) か `url` (新しいタブ) のどちらか 1 つ。どちらも無ければ、押しても何も起きない。ファイルが無くても動く) **データの形が変わるので 0.7.0。ワークパッケージの `plan` は、使えなくなる。(書いてあると `ihub-srv check` が誤りにする) 予定は `data/master_schedule/` に書く。**

## 0.6.1 (2026-11)

- `@yanqirenshi/ihub.core`: サイドメニューで、選択中 (とホバー中) の項目の白い枠の上下の余白が、ほぼ無かった不具合を直した。(yanqirenshi/iHub#177。bulma の `box-sizing: border-box` で、menubook の白い枠が 33px から 25px に縮んでいた) `dependencies` の `@yanqirenshi/menubook` を `^0.1.3` にした。(白い枠 33px の周りに 4px の縁取りが一周し、1 行の高さは 33px のまま。iHub のコードの変更は無い)
- `@yanqirenshi/ihub.core`: 雛形のアプリ (`examples/app/`) に、自分で作る部品を置くフォルダ `src/components/` (`assemblies/`・`pages/`・`panels/`・`parts/`。中身は `README.md` だけ) を入れた。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(ihub.core 0.6.1 と、版をそろえるだけ)

## 0.6.0 (2026-11)

- `@yanqirenshi/ihub.core`: クラス (`/classes`) のページの「クラス図」タブに、何も描かれない不具合を直した。(yanqirenshi/iHub#171。タブはあるが、パネルの表に `class-diagram` が無く、`TabbedPage` が何も描いていなかった) クラス図のパネル `panels.Classes` を足し、`data/classes/` のデータを `@yanqirenshi/d3.classes` で描く。(箱のドラッグで位置を保存し、右クリック・クリックで、インスペクタからクラスと関係を書き換えられる。TM と同じ流儀) 設定 `diagrams.classes` (`grid`・`header`。ヘッダーを、クラスの項目の値ごとに塗り分ける) を足した。PATCH の URL の id を符号化するようにした。
- `@yanqirenshi/ihub.srv`: クラス図のドメイン `classes` (`classes/classes`・`classes/relationships`) のスキーマとルールを足した。(項目は d3.classes の入力の形のまま。アプリ固有の項目も書ける) スキーマに `default` があるコレクションは、ファイルが無くてもよいようにした。(`data/classes/` の無いアプリも、そのまま動く) URL の id が数字だけで、数値で見つからないときは、文字列としても探す。
- 参照アプリ: `data/classes/` (雛形と同じ見本) と、`diagrams.classes.header` で `layer` ごとに塗り分ける設定を足した。

## 0.5.0 (2026-11)

- `@yanqirenshi/ihub.core`: `dependencies` の d3.* などの下限を、最新の版に上げた。(d3.yabane 0.1.17: Schedule タブで、同じ WBS の中で期間が重なる矢羽根が、重ならなくなった。d3.deployment 0.11.1: システム構成図で、線の矢印が描かれる。d3.ter 0.4.1・model.deployment/sitemap/tm 0.1.1・d3.er 0.6.2・d3.sitemap 0.9.1・colonoscope 0.5.1・model.unchi 0.1.1) 参照アプリ (ルートの `package.json`) の `@yanqirenshi/d3.network` も、`^0.10.0` にした。
- `@yanqirenshi/ihub.core`: `FrameWbsNodeTabs` と `TabsSearchParam` に、タブを中央寄せにする props `centered` (省略したときは左寄せ) と、MUI の `Tabs` に渡す props `tabsProps` を足した。(`TabsSearchParam` が決める `value`・`onChange` は、`tabsProps` で上書きできない。`centered` と `tabsProps.centered` の両方があるときは `centered` が優先)
- `@yanqirenshi/ihub.core`: 艦橋の Cockpit タブに出す Issue を、自分が担当の Issue のうち、今日が Project の Plan の期間 (`Plan.Start`〜`Plan.End`・`Plan.From`〜`Plan.To`。当日を含む) に入っているものと、`NextAction.` の日付が入っているものだけに絞るようにした。(Project に Plan も NextAction も書いていない Issue は、出なくなる。複数の Project のどれか 1 つが当てはまれば出す。0 件のときは、わけを出す。日付を読み込めなかったときは、絞らずに全部を出す。Plan の日付は、NextAction と同じ 1 回の呼び出しで読む)
- `@yanqirenshi/ihub.core`: 艦橋の Cockpit タブのカードを、Project の `NextAction.Date` の近い順に並べ、カードに日付を出すようにした。(日付の無い Issue は最後で、元の順。複数の Project で違うときは一番近い日付。過ぎた日付は赤で太字。日付は、自分が担当の Issue だけ、100 件ずつまとめて読む。読み込めなかったときは、これまでの並びで出す。Project に `NextAction.` の日付を書いていなければ、並びは変わらない)
- `@yanqirenshi/ihub.core`: ドックの「Issue の追加」を、ihub.core の部品 `ProjectItemForm` にして公開し、Issue を作るときに、日付と担当を指定できるようにした。(日付: 選んだ Project の `Plan.*`・`NextAction.*` の日付の項目。空は設定しない。担当: 作成先のリポジトリの `assignableUsers` から複数選べ、初めは自分。雛形の `src/operators/ProjectItemForm.js` は消し、ihub.core の部品を使う形に変わった。移らなくても、今のコピーは、そのまま動く) `dependencies` に `@yanqirenshi/markdown.sitter` を移した。
- `@yanqirenshi/ihub.srv`: GitHub の OAuth で認証しても「GitHub に接続していません。」のままになる不具合を直した。(求める権限に `read:user` を足した。画面が接続の確認に使う viewer の問い合わせが `email` を読み、その権限が無いと `INSUFFICIENT_SCOPES` になっていた。すでに認証している人は、この版にしたあと、認証し直す。個人用アクセストークンは、`read:user` の権限を足す)

## 0.4.0 (2026-11)

- `@yanqirenshi/ihub.core`: 艦橋に、Schedule タブを足した。(`panels.bridge.Schedule`。予定の期間 `plan` のあるワークパッケージを、矢羽根 (@yanqirenshi/d3.yabane) で並べる。見るだけ。矢羽根を押すと `/wbs/{id}` へ移る。図の位置と拡大を覚える。`plan` が 1 つも無いときは、書き方の知らせを出す。制限: 同じ WBS の中で期間が重なる矢羽根は、重なって描かれる。d3.yabane 側の件で、[Foolsgolds/Assholes#173](https://github.com/Foolsgolds/Assholes/issues/173)) `dependencies` に `@yanqirenshi/d3.yabane` を足した。(`plan` を書かなければ、何も変わらない)
- `@yanqirenshi/ihub.srv`: ワークパッケージに、任意の `plan: { from, to }` (`'YYYY-MM-DD'`) を書けるようにした。(スキーマと、日付・順序のルール。`ihub-srv check` と API が、誤りを知らせる)
- `@yanqirenshi/ihub.core`: `@yanqirenshi/menubook` を `^0.1.1` に上げた。サイドメニューの見た目と開閉の不具合の修正。アバターが、メニューの上端の枠の中央から右下に 5px ずれていた。メニューの外へマウスを出しても、メニューが閉じないことがあった。選択中・ホバー中の項目の、白い枠の左右の余白が狭くなっていた。(アプリのコードの変更は要らない。`npm update` で menubook も 0.1.1 になる。0.3.2 として出す予定だった分を、この版にまとめた)

## 0.3.1 (2026-11)

- `@yanqirenshi/ihub.core`: 動きの不具合を 4 つ直した。`FrameTabs` が `onChangeTabs` 無しで `TypeError` になる (#124)。`FrameWbsNodeTabs` の WBS の表が、ノードの下ではなく、プロジェクト全体になる (#125)。`TabsSearchParam` が、描画の途中で親の `setState` を呼び、URL の `?tab=` を読まない (#126)。`GithubOAuth` で認証から戻ると、`?tab=` が消える (#127)。見た目とエラーの扱いも 3 つ直した。設計の 3 つのパネルの長い表の下が見えない (#129)。`panels.Loading` が、タブの中でもはみ出す (`width`・`height` の props を足した) (#130)。Scrum の Repositories・Projects と艦橋の Cockpit タブが、GitHub への未接続・読み込みの失敗を知らせない (#131)。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(版をそろえる。戻り先のクエリのテストを足した)

## 0.3.0 (2026-11)

- `@yanqirenshi/ihub.core`: 「コックピット」のページを、「艦橋 (Bridge)」に改めた。(`pages.Bridge`・`panels.bridge`・設定のページの id `PAGE_BRIDGE`。古い名前の `pages.Cockpit`・`panels.cockpit`・`PAGE_COCKPIT` は、別名として残していて、古い書き方のアプリは、そのまま動く。古い名前は、将来の minor で消すことがある) ページの中の「Cockpit」タブは、名前を変えていない。hub が新しい名前に移るときの書き換え (Router.js の `page.Bridge`・メニューの表示) は、パッケージの CHANGELOG の「利用側への影響」にある。
- `@yanqirenshi/ihub.core`: assemblies の `Account` (使われていない作りかけの部品) の公開をやめて、ファイルも消した。Scrum のページの、中身の無い 4 つのタブ (`timeline`・`gantt-chart`・`issues`・`pull-requests`) を外した。(`pages.Account`・`panels.sogh.Account` は、残している。設定の `tabs.PAGE_SCRUM` でこの 4 つの code を指していたアプリへの影響は、パッケージの CHANGELOG にある)
- `@yanqirenshi/ihub.srv`: スキーマの説明文の「コックピット」を、「艦橋」に直した。(動きは変わらない。版をそろえる)

## 0.2.7 (2026-11)

- `@yanqirenshi/ihub.core`: 図の位置と拡大を、ブラウザ (`localStorage`) に自動で覚えて、次に開いたときに戻すようにした。(ER 図・TM・画面遷移図・システム構成図・Overview。人ごと・ブラウザごとの記憶で、`data/` は変わらない。覚えたものが無いときは、これまでと同じ初めの位置。ほかからデータが変わって図を描き直したときは、初めの位置に戻らず、覚えた位置で描き直す) `useDiagramView` を export した。アプリが足したパネルの図でも使える。`dependencies` に `@yanqirenshi/assh0le` の `^0.5.9` を足した。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(版をそろえるだけ)

## 0.2.6 (2026-11)

- `@yanqirenshi/ihub.srv`: `engines` の `node` を、`>=20.12` から `>=22` にした。(docs の「Node.js 22 以上」と、そろえた。保守期間の終わった Node.js 20 を、対象から外す。動きの変更は無い)
- `@yanqirenshi/ihub.core`: コードの変更は無い。(版をそろえるだけ。README に、docs の版の表へのリンクを足した)

## 0.2.5 (2026-11)

- `@yanqirenshi/ihub.core`: 設定の `diagrams` で、ER 図・TM 図の `grid` (d3.er・d3.ter の設定) を渡せるようにした。(`diagrams: { er: { grid: { draw: false } } }` でグリッド線を消す。設定が無いときは、変わらない)
- `@yanqirenshi/ihub.srv`: `ihub-srv migrate-er` が、`column_type` が `ID` の主キーも識別子にするようにした。(これまでは `IDENTIFIER` だけ。0.2.4 以前で変換したアプリは、元のフラット形式のデータから変換し直すと、主キーが識別子になる)
- `@yanqirenshi/ihub.core`: `@yanqirenshi/d3.er` を 0.6.1 にした。(識別子が、テーブルのカラムの先頭に描かれる)

## 0.2.4 (2026-11)

- `@yanqirenshi/ihub.core`: Help の `Slide` を、`HelpSlide` として export した。(Help を書き換えるアプリが、`help.sections` で使える) 「コピー版からの移行」の手順書を、iwo.Studio の移行で分かったことに合わせて直した。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(版をそろえるだけ)

## 0.2.3 (2026-11)

- `@yanqirenshi/ihub.srv`: `ihub-srv migrate-er` が、カラムのインスタンスの名前 (`physical_name` など) を、落とさないようにした。名前の違うインスタンスごとに、別のマスタを作る。0.2.2 以前で変換したアプリは、元のフラット形式のデータから変換し直すと、名前が戻る。
- `@yanqirenshi/ihub.core`: 雛形の `.env.local.template` に、GitHub の OAuth の 2 つの変数の欄を足した。(コードの変更は無い。版をそろえるだけ)

## 0.2.2 (2026-11)

- `@yanqirenshi/ihub.core`: 設計のページの 4 つのパネルが、`start_id` を受け取れるようにし、`panels` から export した。(`panels.DesignPanels` など。設定なしでは、変わらない)
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(版をそろえるだけ)

## 0.2.1 (2026-11)

- `@yanqirenshi/ihub.core`: 「リストの key が無い」警告 (`SystemicDesign`・BPMN のパレット) を、なくした。(画面の見た目と動きは、変わらない)
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(版をそろえるだけ)

## 0.2.0 (2026-11)

- `@yanqirenshi/ihub.core`: React 19 に対応した。(peerDependencies は `^18.3.1 || ^19.0.0`。React 18 のままでも動く) `tion`・`menubook`・`manipulater`・`sogh` を、MUI を peerDependencies にした版に上げて、`@mui/material` の重複 (MUI 5) をなくした。最初の `npx ... init --app` の `--legacy-peer-deps` は、要らなくなった。peerDependencies から `react-router` を消した。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(版をそろえるだけ)

## 0.1.1 (2026-11)

- `@yanqirenshi/ihub.core`: `tion` を 0.1.3 以降にして、アプリの `package.json` の `overrides` を要らなくした。(最初の `npx ... init --app` の `--legacy-peer-deps` は、まだ要る)雛形から `overrides` を消した。
- `@yanqirenshi/ihub.srv`: コードの変更は無い。(版をそろえるだけ)

## 0.1.0 (2026-11)

iHub のコア (`src/ihub/`) と API サーバー (`server/`) を、npm のパッケージにした、最初の版です。
(切り出し・設定の形・ページのタブとパネルと Help の拡張点・GitHub の OAuth・CLI `ihub-srv`・ER のテーブルの色)

iHub をフォルダごとコピーして使っていたアプリは、[コピー版からの移行](docs/src/content/migrate.md) を見てください。
