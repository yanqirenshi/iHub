# 画面の見方

## 画面の構成

| 場所 | 内容 |
|---|---|
| 左 | サイドメニューです。アイコンを押すと、そのページへ移ります。 |
| 下 | ドックです。丸いボタンが 3 つ並びます。(艦橋の Overview のタブを開いている間は 4 つ。0.12.0 以降) |
| 真ん中 | ページの内容です。ページによっては、上にタブが並びます。 |

## サイドメニュー

サイドメニューは、ページ (iHub・Docs・Etc) ごとに項目をまとめています。

| ページ | 主な項目 |
|---|---|
| iHub | 艦橋・市場・ビジネス・デザイン・画面・API・バッチ・データ・クラス・外部リソース・システム構成・メッセージ・*Ops・Scrum・組織・WBS・Help |
| Docs | ユーザーシナリオ・カスタマージャーニーマップ・ユースケース・Systemic Design・BPMN・UI Design・画面遷移図・Class図・機能一覧・TM・ER図・UML・PAD |
| Etc | System Dynamics・DDD・WBS・アカウント・認証・Next.js |

Docs のページは、モデリングの手法などの参考資料をまとめたページです。
設計のデータを図にしたものは、iHub のページ (データ・ビジネス・画面・システム構成) のタブにあります。

使わない項目は、非表示にできます。(下の「ドック」を見てください)

## 主なページ

| ページ | URL | 内容 |
|---|---|---|
| 艦橋 | `/` | タブ: Cockpit (自分が担当している GitHub の Issue のうち、今日が Plan の期間に入っているものと、NextAction.Date が入っているものを、NextAction.Date の近い順にカードで並べる)・Overview (ポンチ絵。ノードをドラッグすると位置を保存する。ドックの「要素の追加」から、ノードを足せる)・Schedule (`data/master_schedule/` の予定を、矢羽根で並べる。マイルストーンは △ で描く。目盛りのサイクル (日・週・月) と 1 目盛りの幅を、ボタンで変えられる。矢羽根・箱を Ctrl + クリックすると、インスペクタで書き換えられる) |
| ビジネス | `/business` | タブ: Systemic Design・TM・Entities・Identifiers・Attributes・Relationships・機能一覧・WBS・Help。Entities などの 4 つは、`data/tm/` を表で出し、表の上のボタンでレコードを足せる (0.12.0 以降。[TmTables](#/components/panels/TmTables)) |
| 画面 | `/screens` | タブ: 画面遷移図・WBS・Help |
| データ | `/data` | タブ: ER図・WBS・HELP |
| システム構成 | `/system-environment` | タブ: システム構成図・WBS・Help |
| Scrum | `/scrum` | タブ: Repositories・Projects・Account (GitHub との接続)・Help。GitHub の Projects・リポジトリ・Issue などを見ます。 |
| アカウント | `/account` | タブ: Menus・Operators・Pages。Pages タブは、画面の定義 (ページのタブ・パネル・URL) が、既定・設定・data/ のどこで決まったかを見せます (0.19.0 以降)。0.20.0 以降は、自分だけの、タブの表示・並び・初めに開くタブを変えられます (保存を押すまで書き込みません。[カスタマイズ](#/customize) の「タブの並びと、自分だけのタブの表示」)。([カスタマイズ](#/customize) の「Pages タブで、画面の定義を見る」) |
| WBS | `/wbs` | WBS の一覧です。ノードのページは `/wbs/{id}` です。 |
| Systemic Design | `/systemic-design` | Systemic Design のツールキットのカードを並べます。 |

- 艦橋のページは、0.2.x まで「コックピット」という名前でした。(0.3.0 で改めました。中のタブの「Cockpit」は、名前が変わっていません)
- 艦橋の Cockpit タブの絞り込みと並びは、0.5.0 からです。(0.4.x までは、担当の Issue を全部、読み込んだ順に出していました) カードには、NextAction の日付を出し、過ぎた日付は赤で出します。決まりは [GitHub との連携](#/github) の「Cockpit タブに出す Issue」にあります。
- 艦橋の Schedule タブは、0.4.0 で足しました。予定は、0.7.0 から `data/master_schedule/` に書きます。0.9.0 から、図の要素をインスペクタで開いて、名前・予定・見た目を書き換えられます。(0.10.x までは右クリック、0.11.0 からは Ctrl + クリック)(0.8.x までは、見るだけでした) 0.10.0 から、`milestones.json` に書いたマイルストーンを △ で描きます。(書き方は [データの管理](#/data) の「Schedule の予定 (`master_schedule`)」、図でできることは [Schedule](#/components/panels/bridge/Schedule))
- Scrum の Timeline・Gantt Chart・Issues・Pull Requests のタブは、中身が無かったため、0.3.0 で外しました。

図の編集のしかたは [図の編集](#/diagrams)、WBS は [WBS](#/wbs) を見てください。
図の要素を Ctrl + クリック (Mac は ⌘ + クリック) すると、要素の中身を見られます。(0.11.0 以降。0.10.x までは、右クリックでした。[図の編集](#/diagrams) の「要素の中身を見る」)

## ドック

画面の下にある丸いボタンです。
押すと、ボタンの上に吹き出しが開きます。

| ボタン | 内容 |
|---|---|
| X | 予備のボタンです。(今は、空の吹き出しが開きます) |
| GitHub のマーク | Issue を作って、GitHub の Project に追加します。担当と日付も指定できます。(0.5.0 以降。[GitHub との連携](#/github)) |
| メニューのマーク (≡) | サイドメニューの項目の、表示と非表示を切り替えます。 |
| + のマーク (要素の追加) | 艦橋の Overview のタブを開いている間だけ、右端に出ます。ポンチ絵のノードを足します。(0.12.0 以降。[Overview](#/components/panels/bridge/Overview) の「ノードの追加」) |

### サイドメニューの項目を、表示・非表示にする

1. ドックのメニューのボタン (≡) を押します。
2. 吹き出しの上のタブで、ページ (iHub・Docs・Etc) を選びます。
3. 項目ごとのスイッチで、表示 (on) と非表示 (off) を切り替えます。

- 切り替えると、画面を読み直さずに、サイドメニューへすぐ反映されます。
- 切り替えた結果は、個人の設定として `data/local/account_menus.json` に保存されます。
- 個人の設定は git で共有しないので、ほかの人のサイドメニューは変わりません。
- 何も切り替えていない項目は、既定値 (`src/config/ACCOUNT_MENUS.js` の `active`) のとおりに表示されます。
