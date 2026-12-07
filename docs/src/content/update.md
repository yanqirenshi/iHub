# iHub の更新

iHub が新しくなったときに、アプリに取り込む手順です。
iHub 本体 (`@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv`) は `node_modules/` に入っているので、パッケージを新しくするだけで済みます。
(フォルダごとコピーして使っていたアプリは、[コピー版からの移行](#/migrate) を先に済ませてください)

## 新しくする

```
npm update @yanqirenshi/ihub.core @yanqirenshi/ihub.srv
```

- `package.json` の範囲 (例: `^0.17.0`) の中で、新しい版に上がります。
- 0.x の間は、`^0.17.0` は 0.17.x だけを指します。minor (0.18.0 など) に上げるときは、範囲を書き換えます。

```
npm install @yanqirenshi/ihub.core@^0.17.0 @yanqirenshi/ihub.srv@^0.17.0
```

- 2 つのパッケージは、同じ版にそろえてください。
- 新しい版があるかは、`npm outdated` で確かめられます。

更新したあとは、2 つが同じ版になったかを、次のコマンドで確かめます。

```
npm ls @yanqirenshi/ihub.core @yanqirenshi/ihub.srv
```

```
+-- @yanqirenshi/ihub.core@0.17.0
`-- @yanqirenshi/ihub.srv@0.17.0
```

- 出力の最初の行には、アプリの名前と場所が出ます。
その下の 2 行の `@` のあとの版が、同じになっていれば大丈夫です。(上は 0.17.0 の例です)
- 版が違うときは、片方に、`package.json` の範囲に合わない版として `invalid` が付くことがあります。
上の `npm install` で、同じ版を指定して、入れ直してください。

## 版の付け方

iHub は、[semver](https://semver.org/lang/ja/) で版を付けます。
0.x の間は、次のように読みます。

| 上がるところ | 意味 | 取り込むときに |
|---|---|---|
| patch (0.1.0 → 0.1.1) | 不具合の修正。設定の形や公開している部品は変わりません | `npm update` だけで済みます |
| minor (0.1.0 → 0.2.0) | 設定の形・公開している部品・データのフォーマットが変わることがあります | 下の「minor が上がったとき」を見ます |

## minor が上がったとき

1. 変更の内容を、[CHANGELOG](https://github.com/yanqirenshi/iHub/blob/main/CHANGELOG.md) で確かめます。
iHub の PR や Issue には、「アプリで直すところ」を書いていることがあります。
2. `@yanqirenshi/ihub.core` の peerDependencies (React・MUI など) の求める版が変わったときは、アプリの `package.json` の版を合わせます。
CHANGELOG に、peerDependencies の変更が書かれています。(例: 0.2.0 は、React 19 に対応して、`react`・`react-dom` が `^18.3.1 || ^19.0.0` になりました)
[導入のしかた](#/setup) の「アプリで入れるパッケージの版」の表を見て、アプリの `package.json` の `react`・`@mui/material` などを、求める版に直します。
(合っていないと、`npm install` が `ERESOLVE` で止まったり、同じパッケージが 2 つ入って、動かなくなったりします)
直したら `npm install` して、1 つだけ入っていることを確かめます。

```
npm ls @mui/material
```

(出力に `deduped` と付いているものは、同じものを使っています。版の違うものが 2 つ出てきたときは、`package.json` の版を、表に合わせ直します)

3. 設定の形が変わったときは、`src/index.js` の設定 (`config`) を、CHANGELOG のとおりに直します。
(設定の項目は、[カスタマイズ](#/customize) の「設定の渡し方」と、`@yanqirenshi/ihub.core` の README にあります)
4. データのフォーマットが変わったときは、`npx ihub-srv check data` で、直すところを確かめます。
直したら、もう一度 `npx ihub-srv check data` で確かめます。
5. 雛形のファイル (`src/config/`・`src/operators/` など) が変わったときは、新しい雛形を別のフォルダに作って、自分のファイルと見比べます。
新しい版を入れたあとで、アプリのフォルダで、次のコマンドを実行します。

```
npx ihub-srv init --app ../ihub-template
```

(`../ihub-template` の `src/` と、自分の `src/` を比べて、必要なところだけを取り込みます)

- `ihub-srv init --app` は、雛形を、入っている `@yanqirenshi/ihub.core` の `examples/app/` から読みます。
そのため、ihub.core が入っているところ (アプリのフォルダ) で実行します。
作る雛形は、入っている ihub.core の版のものです。(`package.json` に書く 2 つのパッケージの版も、入っている版です)
- ihub.core が入っていないところで実行すると、「雛形 (examples/app) が見つかりません。」と出て、止まります。(`npx -p @yanqirenshi/ihub.srv ihub-srv init --app` のように、ihub.srv だけを入れて実行したときも同じです)
- 上げる前に、新しい版の雛形を見たいときは、[導入のしかた](#/setup) と同じ形で、2 つのパッケージの版を指定して実行します。(0.17.0 の例)

```
npx --yes --package=@yanqirenshi/ihub.core@0.17.0 --package=@yanqirenshi/ihub.srv@0.17.0 -- ihub-srv init --app ../ihub-template-0.17.0
```

(アプリのフォルダの中で実行しても、指定した版の雛形を作ります。アプリに入っている版は、変わりません)
雛形のうち、指定したファイルだけを上書きするときは、`--only` を使います。

```
npx ihub-srv init --app --only src/operators --only src/wbs
```

6. `npm start` で、動きを確かめます。

## iHub 本体を直したいとき

`node_modules/` の中は、直さないでください。
`npm install` をやり直すと、消えてしまいます。

| したいこと | 方法 |
|---|---|
| ページにタブやパネルを足す・差し替える | 設定の `tabs`・`panels` ([カスタマイズ](#/customize)) |
| Help の内容を差し替える | 設定の `help.sections` |
| サイドメニュー・ドック・配色を変える | 設定の `menus`・`operators`・`colors` など |
| API サーバーに、アプリ固有のコレクションやルートを足す | `createApp` の `extensions` ([API サーバー](#/api)) |
| 上のどれでもできない | iHub のリポジトリで直して、新しい版を出してもらいます。(Issue を立ててください) |

## 古いデータの形式から移すとき

古い形式 (`src/data/*.js`・ER のフラット形式) のデータを持つアプリは、[コピー版からの移行](#/migrate) の「データを新しい形式にする」を見てください。

## 0.4.x 以前から上げるとき

0.5.0 から、GitHub と接続するトークンに、`read:user` の権限が要ります。
`read:user` が無いと、画面が「GitHub に接続していません。」のままになります。
上げたあとで、次のどちらかをします。

1. OAuth で認証している人は、Scrum (`/scrum`) の Account タブで、認証し直します。(0.4.x 以前に得たトークンには、`read:user` がありません)
2. 個人用アクセストークンを使っている人は、トークンに `read:user` の権限を足します。(権限は、`repo`・`project`・`read:org`・`read:user` の 4 つです)

詳しくは、[GitHub との連携](#/github) にあります。
このあとの「0.6.x から 0.7.0 以降に上げるとき」「0.8.x から 0.9.x に上げるとき」「0.9.x から 0.10.x に上げるとき」「0.10.x から 0.11.x・0.12.x に上げるとき」「0.12.x から 0.13.x に上げるとき」「0.13.x から 0.14.x に上げるとき」も、順に見てください。

## 0.6.x から 0.7.0 以降に上げるとき

0.7.0・0.8.0 では、データのフォーマットと、図の既定の見た目が変わりました。
`@yanqirenshi/ihub.core` と `@yanqirenshi/ihub.srv` を、同じ版 (0.8.0 以降) にそろえてから、次のものを直します。

### ワークパッケージの `plan` を書いていたとき

艦橋の Schedule タブの予定は、0.7.0 から、`data/wbs/workpackages.json` の `plan` ではなく、`data/master_schedule/` に書きます。
ワークパッケージの `plan` は使えなくなり、書いてあると `npx ihub-srv check data` が誤りにします。

1. Schedule の行になっていた WBS (`plan` のあるワークパッケージを持つ WBS) を、`data/master_schedule/wbs.json` に書きます。(`id`・`name`)
2. ワークパッケージの `name`・`plan` を、`data/master_schedule/workpackages.json` に書きます。`parent` には、1 の WBS の `id` を書きます。
3. 矢羽根を押したときに、これまでどおり、ワークパッケージのページへ移したいときは、`wbs` に `data/wbs/` のワークパッケージの `id` を書きます。
4. `data/wbs/workpackages.json` から、`plan` を消します。
5. `npx ihub-srv check data` で確かめます。

書き方は、[データの管理](#/data) の「Schedule の予定 (`master_schedule`)」にあります。
0.7.0 で `data/master_schedule/rows.json`・`items.json` を作っていたときは、0.8.0 から、`wbs.json`・`workpackages.json` に名前を変えます。(中身は、そのまま使えます。古い名前のファイルがあると、`ihub-srv check` が知らせます)

### 図のグリッド線を出していたとき

d3.* で描く 7 つの図は、0.7.0 から、既定ではグリッド線を描きません。
これまでどおり出したい図は、設定の `diagrams` に `{ grid: { draw: true } }` を書きます。([カスタマイズ](#/customize) の「図のグリッド線を描く」)
グリッド線を消すために `{ draw: false }` を書いていたアプリは、そのままで構いません。

### 見え方が変わるところ (直さなくてよいもの)

- Schedule タブは、図の右上の「日・週・月」のボタンで、目盛りのサイクルを切り替えられます。(0.7.0) 初めは、これまでと同じ週です。
- Schedule タブは、「−」「＋」のボタンで、1 目盛りの幅を変えられます。(0.8.1)
- Schedule タブの名前の列の幅が、名前に合うようになります。(0.8.1)
- Schedule タブの現在線 (今日の位置の縦の線) は、今日が表示する期間の外のときは、描かなくなります。(0.8.2)
- Schedule タブの図の位置は、0.6.x で覚えたものを使わず、初めの位置で開きます。(図の code が、サイクルごとに分かれたため)

0.9.0 以降で変わったところは、次の「0.8.x から 0.9.x に上げるとき」を見てください。

## 0.8.x から 0.9.x に上げるとき

0.9.0〜0.9.2 では、データのフォーマットと設定の形は、0.8.x から変わっていません。
(0.8.3 は、npm に出していません。中身は、0.9.0 に入っています)
`package.json` の 2 つのパッケージの範囲を `^0.9.0` などに書き換えて、上の「新しくする」の `npm install` で入れ直します。

### `init --app` で作ったアプリ

0.9.0 までの `npx ihub-srv init --app` で作ったアプリは、`package.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` が、雛形の `^0.6.0` のままになっています。
このままでは、`npm update` しても、0.6.x のままです。(0.x の `^` は、minor の違う版を入れません)
2 つの版を、`^0.9.1` などに直してから、`npm install` してください。
0.9.1 以降の `init --app` は、`init` に使った版を書きます。([導入のしかた](#/setup))

### 見え方が変わるところ (直さなくてよいもの)

- Schedule タブで、入れ子の子どうしの間にも、行の区切り線を引きます。(0.9.0) 入れ子の無いデータは、0.8.x と同じ見え方です。
- Schedule タブで、矢羽根・WBS の箱・プロジェクトの箱を右クリックすると、インスペクタで、名前・予定・見た目を書き換えられます。(0.9.0。0.11.0 からは、右クリックではなく Ctrl + クリック) 書き換えると、`data/master_schedule/` のファイルが変わります。([図の編集](#/diagrams) の「Schedule で名前・予定・見た目を変える」)
- クラス図の関係の線と、TM の結線の当たり (線の近くをクリックしても、線が開く幅) は、拡大の度合いにかかわらず、画面の上で約 4.5px です。(0.9.2)
  - クラス図は、0.9.0 までは画面の上で 6px、0.9.1 は図と一緒に拡大・縮小する当たり (100% で約 4.5px) でした。
  - 100% のときの動きは、0.9.1 と変わりません。100% より拡大したときは、0.9.1 より狭くなります。(200% のとき、画面の上で約 9px から約 4.5px)

## 0.9.x から 0.10.x に上げるとき

0.10.0・0.10.1 では、データのフォーマットと設定の形は、0.9.x から変わっていません。
(`data/master_schedule/milestones.json` は、マイルストーンを描きたいときに足します。無くても動きます)
`package.json` の 2 つのパッケージの範囲を `^0.10.0` などに書き換えて、上の「新しくする」の `npm install` で入れ直します。
(0.x の `^0.9.0` は、0.10.x を入れません。`npm update` だけでは、0.9.x のままです)

### 見え方が変わるところ (直さなくてよいもの)

- Schedule タブで、`data/master_schedule/milestones.json` に書いたマイルストーンを、WBS かプロジェクトの行に △ で描きます。(0.10.0) インスペクタで書き換えられます。(0.10.x は右クリック、0.11.0 からは Ctrl + クリック)`milestones.json` が無いアプリは、0.9.x と同じ見え方です。(書き方は [データの管理](#/data) の「Schedule の予定 (`master_schedule`)」)
- マイルストーンの日付がワークパッケージの期間の外にあると、Schedule タブの表示する期間が、そこまで広がります。(0.10.0)
- TM の結線のラベルの文字の上をクリックしても、結線がインスペクタに開きます。(0.10.1。0.11.0 からは、Ctrl + クリック) 線の上と線の近くのクリックは、0.9.2 と変わりません。

## 0.10.x から 0.11.x・0.12.x に上げるとき

0.11.0〜0.12.1 では、データのフォーマットと設定の形は、0.10.x から変わっていません。
(データ型 `data_type`・Null 制約 `not_null` は、0.12.0 で書けるようになりました。足したいときに足します。無くても動きます)
`package.json` の 2 つのパッケージの範囲を `^0.12.0` などに書き換えて、上の「新しくする」の `npm install` で入れ直します。
(0.x の `^0.10.0` は、0.11.x・0.12.x を入れません。`npm update` だけでは、0.10.x のままです)
0.12.0 から 0.12.1 へは、範囲を書き換えずに、`npm update` で上がります。

### 操作が変わるところ

- 図の要素のインスペクタは、右クリックではなく、**Ctrl + クリック (Mac は ⌘ + クリック)** で開きます。(0.11.0) 右クリックでは、ブラウザの普通のメニューが出ます。([図の編集](#/diagrams) の「要素の中身を見る」)
- TM の結線 (線とラベル) と、クラス図の関係の線も、クリックだけでは開かなくなりました。Ctrl + クリックで開きます。(0.11.0)
- Schedule の矢羽根は、修飾キーの無いクリックでは、これまでどおり行き先へ移ります。Ctrl + クリックでは、インスペクタが開きます。(0.11.0)

### 見え方が変わるところ (直さなくてよいもの)

- ビジネスのページのタブが 4 つ増えます。(Entities・Identifiers・Attributes・Relationships。0.12.0) 要らないときは、設定の `tabs.PAGE_BUSINESS` で消せます。([TmTables](#/components/panels/TmTables))
- 艦橋の Overview のタブを開いている間だけ、ドックの丸が 4 つになります。(「要素の追加」。0.12.0) ([Overview](#/components/panels/bridge/Overview))
- `FrameWbsNode`・`FrameWbsNodeTabs` で描く WBS のノードのページの見出しが、左寄せから中央寄せに変わります。(0.12.0) 左寄せのままにするページには、`headAlign="left"` を付けます。([FrameWbsNode](#/components/assemblies/FrameWbsNode))
- インスペクタの項目が増えます。(0.12.0)
  1. TM・ER 図の識別子・属性のマスタ: データ型・長さ・小数部の桁数・データ型の説明
  2. TM・ER 図のエンティティ: 属性の行ごとの「NOT NULL: 属性の名前」
  3. Overview のノード: 文字の大きさ・文字の色・文字の太さ・角の丸み・影・背景の不透明度・説明・リンク
- TM の結線は、ポインタが近づくと、線の色が変わります。(0.11.0)
- 艦橋の Overview の線のインスペクタに、「線の種類」(`stroke.type`: `solid`・`dashed`・`dotted`) が増え、破線・点線で描けます。(0.12.1) いままで線の `stroke.type` に何か書いていたデータは、描かれ方が変わります。(0.12.0 までは、無視していました) ([図の編集](#/diagrams) の「Overview でサイズ・色・接続位置・ラベルを変える」)

### 手で直すとよいところ

- 0.11.x までの `ihub-srv init` で作った `data/overview/nodes.json` の「iHub」のノードは、`label.font` に色が無く、文字が白で見えません。`"color": "#333333"` を足してください。([データの管理](#/data) の「Overview の文字 (`label.font`)」)

### 雛形に増えたもの (直さなくてよいもの)

- 0.11.0 から、`init --app` で作るアプリに `src/manegers/` (自分で作るデータのマネージャを置くフォルダ。中身は `README.md` だけ) が入ります。0.10.x までの `init --app` で作ったアプリには、ありません。無くても、動きは変わりません。(自分でマネージャを作るときに、作ります)

## 0.12.x から 0.13.x に上げるとき

0.13.0〜0.13.2 では、データのフォーマットと設定の形は、0.12.x から変わっていません。
`package.json` の 2 つのパッケージの範囲を `^0.13.0` に書き換えて、上の「新しくする」の `npm install` で入れ直します。
(0.x の `^0.12.0` は、0.13.x を入れません。`npm update` だけでは、0.12.x のままです)
0.13.0 から 0.13.1・0.13.2 へは、範囲を書き換えずに、`npm update` で上がります。

`package-lock.json` を持っているアプリは、0.13.1 に上げると、図のライブラリも、次の版が入ります。
d3.* を上げたことによる、見た目と動きの違いはありません。
0.13.2 では、図のライブラリの版は、0.13.1 から変わっていません。

| パッケージ | 0.13.0 の範囲 | 0.13.1 の範囲 |
|---|---|---|
| `@yanqirenshi/d3.ter` | `^0.5.0` | `^0.5.3` |
| `@yanqirenshi/d3.er` | `^0.6.7` | `^0.6.9` |
| `@yanqirenshi/d3.classes` | `^0.14.1` | `^0.14.2` |
| `@yanqirenshi/d3.deployment` | `^0.11.5` | `^0.11.6` |
| `@yanqirenshi/d3.sitemap` | `^0.9.4` | `^0.9.5` |
| `@yanqirenshi/d3.unchi` | `^0.10.4` | `^0.10.5` |
| `@yanqirenshi/d3.yabane` | `^0.9.0` | `^0.9.1` |
| `@yanqirenshi/assh0le` | `^0.5.9` | `^0.5.12` |

### 見え方が変わるところ (直さなくてよいもの)

- TM の、再帰表 (`RECURSION`) を `mapping` に持つ自己結線は、箱の外を回るループではなく、エンティティから再帰表までの直線と、直角の折れ線で描きます。(0.13.0) 結線の記号の場所も変わります。([図の編集](#/diagrams) の「TM で名前・種別・結線の記号を変える」) 再帰表の無い自己結線と、対応表・対照表を `mapping` に持つ自己結線は、これまでどおりのループです。0.12.x のままでは、`npm update` しても、この形にはなりません。(0.12.x が使う d3.ter の範囲が、0.4.x のため)
- WBS の表の Description 列は、説明 (`description`) が段落ごとの文字列の配列のとき、第 1 要素だけを出します。(0.13.0。0.12.x までは、全部の要素を続けて出していました) CSV の書き出しも同じです。`columns` を渡して列を決めている表は、変わりません。([WBSTable](#/components/assemblies/WBSTable))
- WBS のノードのページの見出しは、説明が配列のとき、要素ごとに段落に分けて、全部を出します。(0.13.0。0.12.x までは、区切り無しで 1 行に続けて出していました) ([HeadWbsPage](#/components/parts/HeadWbsPage))
- 図が描けないデータのときは、アプリ全体が真っ白にならず、図の所に「〜を描けませんでした。」と、理由を出します。(0.13.1) ヘッダー・左のナビ・ページのタブは残ります。([図の編集](#/diagrams) の「図が描けないとき」)
- TM で、`identifiers`・`attributes`・`position`・`size` の無いエンティティも描けます。ER 図で、カラムの無いエンティティを、名前だけの箱で描きます。(0.13.1)
- WBS の表は、はじめは Code・Name の 2 列で出ます。Description は、表の上の「Columns」で出せます。出す・出さないは、覚えません。Description を出していないあいだは、CSV にも入りません。(0.13.1。0.13.0 までは、はじめから出ていました) `columns` を渡して列を決めている表は、変わりません。([WBSTable](#/components/assemblies/WBSTable))
- WBS の表の左右に、111px の余白が入ります。窓が狭いとき (幅 1422px 未満) は、表が内側に寄り、左のサイドメニューの下になりません。窓が広いときは、変わりません。(0.13.1)
- WBS のノードのページ (`FrameWbsNode`・`FrameWbsNodeTabs`) の見出し・追加のフォーム・タブも、表と同じ 111px の余白の中に置きます。窓が狭いときに、左のサイドメニューの下になりません。窓が広いときは、変わりません。`children` は、余白の外のままです。(0.13.2) ([FrameWbsNode](#/components/assemblies/FrameWbsNode))
- `FrameWbsNode`・`FrameWbsNodeTabs` に `maxWidth="xl"` を渡したページでは、窓の幅が 1758px 未満のとき、表の幅が左右 111px ずつ狭くなります。(0.13.1) 追加のフォームとタブの幅も、同じに狭くなります。(0.13.2) `maxWidth` に `false` を渡したときは、`"lg"` として扱うので、変わりません。

### 手で直すとよいところ

- TM の、再帰表を持つ自己結線の形がよくないとき (直線が箱を横切るなど) は、TM のインスペクタの「接続元の位置」「接続先の位置」を、再帰表のある側の辺に来る角度に直します。(0 が真下・90 が左・180 が真上・270 が右) d3.ter は、辺を自動では選びません。
- WBS の表の Description 列を、いつも出したいときは、`WBSTable` に `columns` を渡して、列を決めます。(`visible: false` を書かなければ、はじめから出ます) ([WBSTable](#/components/assemblies/WBSTable))
- 0.13.2 に上げたら、`npx ihub-srv check data` を実行します。ER で、カラムの無いエンティティを結線の端にしたデータは、誤りになります。(0.13.1 までは検査を通り、ER 図の所に「ER 図を描けませんでした。」が出ていました) 誤りが出たら、そのエンティティにカラムを 1 つ足すか、その結線を消します。CI などで `ihub-srv check` を回しているアプリは、このデータがあると、落ちるようになります。([図の編集](#/diagrams) の「ER 図で描けるデータ」)

## 0.13.x から 0.14.x に上げるとき

0.14.0 では、データのフォーマットと設定の形は、0.13.x から変わっていません。
`package.json` の 2 つのパッケージの範囲を `^0.14.0` に書き換えて、上の「新しくする」の `npm install` で入れ直します。
(0.x の `^0.13.0` は、0.14.x を入れません。`npm update` だけでは、0.13.x のままです)
画面 (`@yanqirenshi/ihub.core`) は、版だけが上がりました。
図のライブラリの版も、0.13.2 から変わっていません。
API サーバー (`@yanqirenshi/ihub.srv`) には、`ajv-formats` が入ります。

### できるようになったこと

- WBS のノード (プロジェクト・WBS・ワークパッケージ) に、アプリで項目を足せます。([WBS](#/wbs) の「ノードに項目を足す」) 足した項目は、画面には出ないので、ノードのページで読んで出します。
- `ihub-srv` の起動で、`--schemas` を使えます。(0.13.2 までは、`check` だけでした) スキーマだけを足しているアプリは、`createApp` を使わずに、`ihub-srv --schemas` で起動できます。([API サーバー](#/api) の「アプリ固有のコレクションを足すとき」)
- スキーマで、`format` (`date`・`date-time` など) を使えます。

### 変わるところ

- `ihub-srv check --schemas` に、無いフォルダを渡したときは、スタックトレースではなく、「extensions.schemas_dir のフォルダがありません。」とだけ出して、1 で終わります。

WBS に項目を足していないアプリでは、ほかに変わるところはありません。

### 0.14.1〜0.14.4 の小さな修正

データのフォーマットと設定の形は、変わっていません。
`^0.14.0` のままで、`npm update` すれば入ります。

- 0.14.1: 中身が空だったタブを、タブの一覧から外しました。(市場の `user-scenario`・`customer-journey-map`・`use-case`、DevOps の `bpmn`、画面の `screens`) 市場・DevOps の初めに開くタブは、WBS になります。ページの id・メニューの code・残るタブの code は、変わっていません。 ([画面](#/screens))
- 0.14.2: `ihub-srv --static` で画面を配信しているとき、API のページ (`/api`) を URL から直接開いても、404 にならなくなりました。(`/api/` 以下の API は、変わっていません)
- 0.14.3: 画面 (`/screens`) の画面遷移図の、初めの位置を、左と上に 120px 空けました。左上の箱が、サイドメニューの下になりません。位置を動かして覚えているときは、覚えた位置を使います。
- 0.14.4: GitHub の知らせ (「GitHub に接続していません。…」など) の左右に、111px の余白を取りました。窓が狭いときも、文の左端がサイドメニューの下になりません。

#### 手で直すところ (0.14.2)

`ihub.core` を上げても、`src/setupProxy.js` は、書き換わりません。
(アプリのフォルダにある、アプリのファイルです。`ihub-srv init --app` が、はじめに作ったものです)
0.14.1 以前の雛形で作ったアプリは、古い `setupProxy.js` のままなので、開発サーバー (`npm start`) で `/api` を URL から直接開くと、404 のままです。
次のとおり、`'/api'` を `'/api/'` に直します。

```js
module.exports = function (app) {
    app.use(createProxyMiddleware('/api/', {          // '/api' を '/api/' に
        target: `http://127.0.0.1:${API_PORT}`,
    }));
};
```

- 直すのは、`createProxyMiddleware` に渡す、最初の引数だけです。
- 直したら、開発サーバーを止めて、起動し直します。(`setupProxy.js` は、起動したときにだけ読まれます)
- 直さなくても、画面と API は、これまでどおり動きます。(`/api` を URL から直接開いたときだけ、404 になります)
- `ihub-srv --static` で配信しているときは、ihub.srv を上げるだけで直ります。`setupProxy.js` は関係しません。

## 0.14.x から 0.15.x に上げるとき

0.15.0 では、データのフォーマットは、0.14.x から変わっていません。
設定の形も、これまでの書き方は、そのまま効きます。(足したものだけです)
`package.json` の 2 つのパッケージの範囲を `^0.15.0` に書き換えて、上の「新しくする」の `npm install` で入れ直します。
(0.x の `^0.14.0` は、0.15.x を入れません。`npm update` だけでは、0.14.x のままです)
図のライブラリの版は、0.14.x から変わっていません。
画面は、変わりません。

### できるようになったこと

- 設定の `tabs` のタブに、`panel` (パネルの名前) と `props` (パネルに渡す値) を書けます。(例: `{ code: 'ui-panels', props: { start_id: '1007' } }`) `panels` に部品を作って渡さなくても、名前だけでパネルを出せます。([カスタマイズ](#/customize) の「ページのタブとパネルを足す」「パネルの名前」)
- `TabbedPage` の `panels` を、渡さなくてもよくなりました。渡せば、これまでどおり効きます。([TabbedPage](#/components/assemblies/TabbedPage))
- 名前を書き間違えたタブは、中身に「パネル "X" がありません。」と出ます。ほかのタブとページは、そのまま動きます。

### 変わるところ

- 設定の `tabs` で、既定のタブと同じ `code` のタブを書いたとき、書かなかった項目 (`panel`・`props` など) は、既定のまま残ります。(0.14.x までは、既定のタブが `code`・`label` だけだったので、差はありませんでした) 名前 (`label`) だけを変えても、パネルは変わりません。
- `props` を書いたときは、既定の `props` を、丸ごと置き換えます。(項目ごとには重ねません)
- `PAGE_EXTERNAL_RESOURCES` の WBS のタブに渡す `start_id` は、数の `1` から、文字列の `"1"` になりました。(ほかのページと、そろえました。表に出る行は、変わりません)

これまでの `panels` (部品を渡す形)・`withStartId` の形は、そのまま動くので、直さなくてかまいません。

## 0.15.x から 0.16.x に上げるとき

0.16.0 では、データのフォーマットと設定の形は、0.15.x から変わっていません。
(足したものだけです。`data/ui/pages.json` を置かず、`registry` を書かないアプリは、何も変わりません)
`package.json` の 2 つのパッケージの範囲を `^0.16.0` に書き換えて、上の「新しくする」の `npm install` で入れ直します。
(0.x の `^0.15.0` は、0.16.x を入れません。`npm update` だけでは、0.15.x のままです)
図のライブラリの版は、0.15.x から変わっていません。
画面は、変わりません。

### できるようになったこと

- ページのタブとパネルを、`data/ui/pages.json` で変えられます。(名前を変える・消す・足す・初めに開くタブを決める。既定に無いページの id も書けます) 重ねる順は、既定 → 設定の `tabs` → data/ で、data/ がいちばん強いです。([カスタマイズ](#/customize) の「data/ でタブとパネルを変える」、[データの管理](#/data) の「画面の定義」)
- アプリのパネルを、設定の `registry.panels` に名前で登録して、タブの `panel` で使えます。ihub.core の名前と同じ名前は、起動時のエラーになります。([カスタマイズ](#/customize) の「自分のパネルを名前で登録する」)
- ihub.core の登録表の名前の一覧 (`PANEL_NAMES`) を、公開しました。
- `@yanqirenshi/ihub.srv` に、`ui/pages` のスキーマと、同じページの中のタブの `code` の重なりを見るルールが入りました。

### 手で直すところ

- `data/ui/pages.json` を使うときは、`@yanqirenshi/ihub.core` と `@yanqirenshi/ihub.srv` を、両方 0.16 以上にします。(ihub.srv が 0.15 以前のときは、`ihub-srv check` が「ui/pages: スキーマがありません」で止まり、画面にも、定義が届きません。ihub.core が 0.15 以前のときは、届いても、画面は読みません)

### 変わるところ

- `registry.panels` に、ihub.core と同じ名前を書くと、起動時にエラーで止まります。(新しい設定なので、これまでのアプリには影響しません)
- 形の合わない `data/ui/pages.json` は、`ihub-srv check` が止めます。ブラウザを読み直したときは、画面が崩れた所だけ捨てて、`console.warn` を出します。([カスタマイズ](#/customize) の「形の合わないファイルのとき」)

設定の `tabs`・`panels`・`TabbedPage` の `panels` の形は、変わりません。(これまでの書き方は、そのまま動きます)

## 0.16.x から 0.17.x に上げるとき

0.17.0 では、データのフォーマットと設定の形は、0.16.x から変わっていません。
(足したものだけです。`data/ui/pages.json` に `path` を書かず、`registry.pages` を書かないアプリは、画面もルートも、変わりません)
`package.json` の 2 つのパッケージの範囲を `^0.17.0` に書き換えて、上の「新しくする」の `npm install` で入れ直します。
(0.x の `^0.16.0` は、0.17.x を入れません。`npm update` だけでは、0.16.x のままです)
図のライブラリの版は、0.16.x から変わっていません。

### できるようになったこと

- ページの URL (`path`) を、`data/ui/pages.json` に書けます。ルートを、ページの定義から作れます。`frame: "component"` で、タブの無いページも足せます。([カスタマイズ](#/customize) の「ページの URL (path) とルート」)
- アプリの `src/Router.js` を、`<PageRoutes/>` 1 つにできます。([PageRoutes](#/components/assemblies/PageRoutes))
- アプリのページの部品を、設定の `registry.pages` に、名前で登録できます。ihub.core の名前と同じ名前は、起動時のエラーになります。
- ihub.core のページの部品の名前の一覧 (`PAGE_COMPONENT_NAMES`) を、公開しました。
- `@yanqirenshi/ihub.srv` の `ui/pages` のスキーマに、`path`・`frame: "component"`・`component` が入りました。`path` の重なりなどを見るルールも入りました。

### 手書きの Router.js のまま使うとき

何もしなくてかまいません。
`pages.*`・`docPages.*` は、これまでどおり公開しているので、手書きの `src/Router.js` は、そのまま動きます。

### Router.js を `<PageRoutes/>` に替えるとき

`npx ihub-srv init --app --only src/Router.js` で、雛形の `Router.js` に上書きします。
**この上書きは、アプリが `Router.js` に足した、手書きのルートも消します。**
そのため、次の順に進めます。

1. 先に、アプリが足したルートと、変えた URL を、書き写しておきます。(上書きしたあとでも、`git diff src/Router.js` か `git show HEAD:src/Router.js` で見られます)
2. `npx ihub-srv init --app --only src/Router.js` で、上書きします。
3. 書き写したルートを、`<PageRoutes>` の中に、`<Route>` として書きます。(定義のルートより先に見るので、同じ `path` なら、手書きが勝ちます)
4. 全部のページの URL を開いて、前と同じページが出ることを確かめます。

```jsx
<PageRoutes>
  <Route path='/my-page' element={<MyPage/>} />
</PageRoutes>
```

### 手で直すところ

- `@yanqirenshi/ihub.core` と `@yanqirenshi/ihub.srv` を、両方 0.17 以上にします。(`path` を書いた `ui/pages` を、0.16 以前の `ihub-srv check` は止めます。画面は、`ihub.core` が 0.16 以前のときは、`path` を読み飛ばします)
- 参照アプリでは、サイドメニューから、`/ui-design` と `/next.js` の 2 項目を外しました。(ルートも、ページの部品も、もともとありませんでした) アプリの `src/config/ACCOUNT_MENUS.js` は、上書きされません。0.16 以前の雛形で作ったアプリが、この 2 項目を持っていて、開くと何も出ないときは、アプリで外してください。(個人の設定 `data/local/account_menus.json` に鍵が残っていても、無視されます)
- docs の Class 図の URL を、`/classes` から `/class-diagram` に替えました。(`/classes` は、タブのページ (クラス) の URL です) docs の Class 図を `/classes` のまま使っていたアプリは、手書きの `Router.js` の URL と、`ACCOUNT_MENUS.js` の `docs.classes` の `url` を、`/class-diagram` に替えてください。`<PageRoutes/>` にしたときは、ルートは、ページの定義の `path` になります。

### 変わるところ

- 先頭がパラメータの `path` (`/:x`) は、知らない 1 段の URL を、すべて拾います。(新しい書き方なので、これまでのアプリには影響しません)
- data/ で、既定のページの `path` を変えると、新しい URL で開けますが、サイドメニューの項目は、元の URL のままです。(メニューが、ページの id を指すようになるまでの注意です)

設定の `tabs`・`panels`・`registry.panels` の形と、`data/ui/pages.json` のこれまでの書き方は、変わりません。
