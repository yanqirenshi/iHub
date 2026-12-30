# 更新履歴 (@yanqirenshi/ihub.core)

`@yanqirenshi/ihub.srv` と同じ版にそろえて出します。
版は [semver](https://semver.org/lang/ja/) で付けます。0.x の間は、設定の形・公開する部品・データのフォーマットを変えるときに、minor を上げます。
(リポジトリ全体の更新履歴は、[ルートの CHANGELOG.md](https://github.com/yanqirenshi/iHub/blob/main/CHANGELOG.md) にあります)

## 0.22.3 (2026-12)

### ER 図の関係を、端の記号のまわりでも開けるようにする (yanqirenshi/iHub#372)

- 端の記号のまわり (縦の棒の端の横・三叉の先の横・白い丸の外側) も、Ctrl + クリック (Mac は ⌘ + クリック) で、その関係をインスペクタに出すようにした。(0.22.2 では、短い線から 4px より離れた所は、1px の記号の線の上だけが開いた)
  - `@yanqirenshi/d3.er` の範囲を `^0.7.1` から `^0.7.2` に上げた。0.7.2 が、記号の形に沿って、太さ 9 の透明な当たり (`.er-symbol-hit`。縮小しても、画面の上で同じ幅) を足す。線の当たりの端も丸くなり、線が折れた所の外側の角も、開きやすくなった。`ER.js` のコードは変えていない。(コメントだけ直した)
  - 記号のまわりの当たりは、テーブルごとの `clipPath` で、テーブルの外側だけに切ってある。テーブルの中 (見出し・カラム) の Ctrl + クリックは、これまでどおり、エンティティ・識別子・属性を開く。
  - 同じ位置に重なった短い線では、これまでどおり、上に描かれた関係が開く。(下の関係は、線の真ん中で開く)
- 記号のまわりの当たりもテーブルの中にあるので、記号のまわりから始めたドラッグは、テーブルを動かす。(0.22.2 では、記号の先のまわりから始めると、図のパンだった) 線の真ん中から始めたドラッグは、これまでどおり、図のパン。
- 雛形の版を `^0.22.3` にそろえた。

## 0.22.2 (2026-12)

### ER 図の関係の線を、端でも押せるようにする (yanqirenshi/iHub#368)

- テーブルから記号までの短い線 (約 37px) と、三叉の中心も、Ctrl + クリック (Mac は ⌘ + クリック) で、その関係をインスペクタに出すようにした。(0.22.1 では、線の真ん中と、端の記号の細い線・白い丸だけが開いた)
  - `@yanqirenshi/d3.er` の範囲を `^0.7.0` から `^0.7.1` に上げた。0.7.1 が、短い線の上に、太さ 9 の透明な当たり (`line.er-port-hit`。縮小しても、画面の上で同じ幅) を足す。`ER.js` のコードは変えていない。
  - 短い線の当たりは、線から 4px まで。それより離れた所は、これまでどおり、1px の記号の線の上だけが開く。(縦の棒の端の横・三叉の先の横・白い丸の外側。初めのズームで、縦の棒の端は線から約 8px)
  - 同じ位置に重なった短い線では、上に描かれた関係が開く。(下の関係は、線の真ん中で開く) テーブルの縁ちょうどは、テーブルに当たる。
  - テーブルの見出し・カラムの Ctrl + クリックは、これまでどおり。(当たりは、見出し・カラムの文字にかぶらない)
- 短い線の当たりはテーブルの中にあるので、短い線の上 (線から 4px まで) から始めたドラッグは、テーブルを動かす。(0.22.1 では、1px の線の真上から始めたときだけテーブルが動き、その横からでは図のパンだった) 線の真ん中から始めたドラッグは、これまでどおり、図のパン。
- 雛形の版を `^0.22.2` にそろえた。

## 0.22.1 (2026-12)

### ER 図の関係の線を、インスペクタで開く (yanqirenshi/iHub#364)

- ER 図の関係の線を Ctrl + クリック (Mac は ⌘ + クリック) すると、インスペクタに出るようにした。(これまでは、テーブルの見出しとカラムだけが開いた)
  - `@yanqirenshi/d3.er` の範囲を `^0.6.9` から `^0.7.0` に上げた。0.7.0 で増えた `callbacks.relationship.click(d, event)` を、`inspectClick` を通して渡す。(TM の結線と同じ形)
  - タブは「プロパティ」「説明」「JSON」の 3 枚。「プロパティ」の欄は、model.er (0.2.3。変えていない) の `fieldsOf` のまま。(ID・種類・接続元 / 接続先のエンティティ (読むだけ)・位置 (角度)・カーディナリティ・オプショナリティ)
  - 適用すると、`er/relationships` のそのレコードの、変えた項目だけが変わる。(`PATCH /api/er/relationships/{id}`) 位置・カーディナリティ・オプショナリティ・種類は、保存したあとに図を作り直して、図に出す。
  - 当たるのは、線の真ん中 (d3.er が足す、太さ 9 の透明な当たりの線 `line.er-hit`) と、端の記号 (カーディナリティ・オプショナリティ) の細い線・白い丸。線の両端の約 37px (テーブルから記号までの短い線) と、三叉の中心には、当たりが無い。(d3.er の側の作り)
  - 修飾キーの無いクリックでは開かない。右クリックでは、ブラウザのメニューが出る。線の上から始めたドラッグは、これまでどおり、図のパンになる。
- 雛形の版を `^0.22.1` にそろえた。

## 0.22.0 (2026-12)

### 図のインスペクタの「説明」タブ (yanqirenshi/iHub#360)

- d3.* で描く 7 つの図のインスペクタに、「説明」タブを足した。説明 (`description`) の欄を持つ要素では、タブが「プロパティ」「説明」「JSON」の 3 枚になる。
  - 画面遷移図のノードと線
  - システム構成図のノードと線
  - 艦橋の Overview のノードと線
  - 艦橋の Schedule のプロジェクト・WBS・作業・マイルストーン
  - ER 図のテーブルと、カラム (識別子・属性)
  - TM のエンティティ・結線と、識別子・属性
  - クラス図のクラスと関係
- 「プロパティ」タブから「説明」の欄を外した。ほかの欄の数と並びは変えていない。(画面遷移図のノードは 14 → 13 項目、線は 9 → 8 項目、など)
- 「説明」タブの動き。
  - 初めはプレビュー (`<markdown-viewer>`)。上の「編集」に切り替えると、エディタ (`<markdown-editor>`) で書ける。(`@yanqirenshi/markdown.sitter`。ihub.core が前から持っている) 左右に並べる表示 (`split`) は使わない。説明が空のときのプレビューは「説明はありません。」と出す。
  - 下の「適用」は、保存されている説明と違うときだけ押せる。保存は「プロパティ」タブと同じ道 (各図の `applyPatch(record, { description })` → これまでと同じ `PATCH`) で、前後の空白を除く・空にすると消すのは、各 model.* のまま。保存できたらプレビューに戻し、できなかったら知らせ (`DiagramErrorAlert`) を出して、書きかけを残す。
  - 書きかけの内容は、「プレビュー」と「編集」・ほかのタブを行き来しても消えない。別の要素を選ぶ・インスペクタを閉じると捨て、プレビューに戻す。
  - 描画した HTML は、DOMPurify を通してから入れる。(`viewer.sanitize`。markdown.sitter の既定は素通しで、marked は生の HTML を通すため) リンクには `target="_blank"`・`rel="noopener noreferrer"` を付ける。フックは、この部品だけの DOMPurify に付ける。
  - 文字の大きさと余白は、markdown.sitter の CSS 変数 (`--md-padding`・`--md-font-size` など) で、インスペクタの幅 (220〜640px) に合わせた。本文が長いときは、タブの中でスクロールし、「適用」は下に残る。
- 説明の形は、図ごとの model.* のまま。
  - クラス図のクラスと関係は、説明を 1 行 1 要素の配列で持つ。(model.classes) タブには改行でつないで出し、保存すると配列に戻す。空行は `""` の要素で残る。行末の空白と、終わりの空行は切り落とされる。(model.core の `toLines`) 見た目は変わらない。(markdown.sitter は 1 つの改行でも改行して描くので、行末の空白 2 つの改行が無くなっても同じ)
  - ほかの図の説明は、文字列。(ER 図・TM の識別子・属性で配列なのは「データ型の説明」(`data_type.description`) で、「プロパティ」タブに残る)
  - 艦橋の Schedule で、説明を段落ごとの配列で書いたレコードには、「説明」タブを出さない。(これまでどおり「プロパティ」「JSON」の 2 枚) ほかの項目を変えて適用しても、配列は、そのまま残る。
- 艦橋の Overview とシステム構成図のノードの、ポインタを乗せたときに出る説明 (SVG の `<title>`) は、これまでどおり。Markdown としては描かず、書いた文字をそのまま出す。
- `dompurify` (`^3.5.2`) を `dependencies` に足した。
- 図のインスペクタの共通の部品 `components/panels/DiagramInspector.js` を足した。(公開しない) colonoscope の `ModelInspector` と同じ props を受け、colonoscope が公開している `Colonoscope`・`resolveFields`・`plainJson` でタブを組む。colonoscope は変えていない。7 つの図は、`ModelInspector` から、この部品に切り替えた。
  - 「説明」タブを出すのは、項目の一覧に、編集できる `description` があり、値が文字列か未設定のとき。(値が配列などのときは出さず、「プロパティ」タブもいまのまま)
  - `fields` は、`ModelInspector` と同じく、配列か、対象を受け取って配列を返す関数。(ER 図・TM・艦橋の Schedule は、関数を渡す)
  - 「説明」タブの「適用」は `onApply({ description })` を呼び、`onApply` が `false` を返したら、保存できなかったとして書きかけを残す。7 つの図の `onApply` は、保存できたら (変えた項目が無いときも) `true`、できなかったら `false` を返すようにした。
- 雛形の版を `^0.22.0` にそろえた。

## 0.21.3 (2026-12)

### 説明と URL パスの位置 (yanqirenshi/iHub#354)

- 5 つのパッケージを上げた。iHub のコードは変えていない。(5 つの図は、`fieldsOf`・`withDefaults`・`applyPatch` をつないでいるだけ)

| パッケージ | 前 | 後 |
| --- | --- | --- |
| `@yanqirenshi/d3.sitemap` | `^0.9.6` | `^0.9.7` |
| `@yanqirenshi/model.sitemap` | `^0.1.4` | `^0.1.6` |
| `@yanqirenshi/model.yabane` | `^0.2.0` | `^0.2.1` |
| `@yanqirenshi/model.deployment` | `^0.1.1` | `^0.1.3` |
| `@yanqirenshi/model.unchi` | `^0.1.3` | `^0.1.4` |

- インスペクタに「説明」(`description`) の欄が増えた。図には描かない。前後の空白は切り落とし、空にして適用すると項目ごと消える。
  - 画面遷移図のノード (11 → 14 項目) と線 (8 → 9 項目)
  - システム構成図の線 (8 → 9 項目。ノードは前からある)
  - 艦橋の Overview の線 (11 → 12 項目。ノードは前からある)
  - 艦橋の Schedule のプロジェクト・WBS・作業・マイルストーン (それぞれ 1 項目増える)
- 画面遷移図のノードに、「URL パスの位置 X」「URL パスの位置 Y」の欄が増えた。(「URL パス」の次) URL パスの文字の位置 (`path.position`) で、書いていなければ、これまでと同じ 0・-8。
  - 文字列の形の `path` のノードで位置を変えると、`{ contents, position: { x, y } }` の形で書く。文字だけを変えたときは、位置は残る。
  - 空・数でない値は、図の上に知らせを出し、書かない。
  - iHub の既定のリンクのアイコン (横が -20〜13) に文字が重ならないのは、X が 15 以上のとき。目安は 20。(文字の頭が、アイコンの右端から約 6px 離れる) 既定の位置を iHub で変えることは、していない。(重なるノードは、インスペクタの「URL パスの位置 X」で右へずらす)
- 艦橋の Schedule の `description` を段落ごとの文字列の配列で書いたレコードでは、インスペクタに「説明」の欄が出ない。(colonoscope の `ModelInspector` が、配列の値の項目を外すため) ほかの項目を変えて適用しても、配列はそのまま残る。
- 項目の数を決め打ちにしているテストは無かった。

### 雛形

- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.21.3` にした。

## 0.21.2 (2026-12)

### 修正 (インスペクタを広げると、図の上の知らせが隠れる。yanqirenshi/iHub#350)

- インスペクタ (colonoscope) は、左の端のドラッグで、幅を 220〜640px に変えられる。これまでは、知らせの右を、初めの幅 (320px) ぶんしか空けていなかったので、広げると、知らせの右の端 (「閉じる」ボタンを含む) がインスペクタの下になった。
- いまは、インスペクタの `onWidthChange` で、いまの幅を持ち、知らせの右を、その幅 + 8px 空ける。ドラッグしている間も付いて動く。インスペクタを閉じて開き直しても、合ったまま。(colonoscope も、閉じている間、幅を覚えている)
- 艦橋の Schedule の右上のボタン (「−」「＋」と「日・週・月」) も、インスペクタのいまの幅に合わせて、その左に出す。
- 画面が狭くて、知らせの幅 (240px) が取れないときは、左は 111px のまま、知らせをインスペクタの上 (z-index 6) に重ねて出す。知らせの全体が見え、「閉じる」も押せる。
- 直したのは、画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule・ER 図・TM の図・クラス図の 7 つ。
  - クラス図 (`Classes`) の知らせ (エラーと、描けなかった関係の知らせ) は、0.21.1 で直し漏れていた。(左右とも 8px で、サイドメニューとインスペクタの下になっていた) ほかの図と同じ部品にした。
  - 艦橋の Schedule の知らせも、同じ部品にした。(上の位置は、右上のボタンの下のまま)
- インスペクタの初めの幅 (320px) と、幅を持つフック (`useInspectorWidth`) は、`components/panels/inspector.js` (公開しない) の 1 か所にまとめた。(Schedule が持っていた分も)

### 画面遷移図の線の種類 (yanqirenshi/iHub#350)

- 画面遷移図の線を Ctrl + クリック (Mac は ⌘ + クリック) したときのインスペクタに、「線の種類」(`stroke.type`) の欄が出る。(線の項目は 7 → 8) `solid`・`dashed`・`dotted` を入れて適用すると、図の線が実線・破線・点線になる。`stroke.type` を書いていない線は `solid` と出て、見た目は変わらない。3 つのどれでもない文字は、図の上に知らせを出し、書かない。
- `@yanqirenshi/d3.sitemap` を `^0.9.5` から `^0.9.6` に、`@yanqirenshi/model.sitemap` を `^0.1.3` から `^0.1.4` に上げた。(Foolsgolds/Assholes#363) `ScreenTransitionDiagram.js` は変えていない。
  - 0.21.1 では、新しく入れたアプリ・lock を作り直したアプリで、model.sitemap だけが 0.1.4 になり、「線の種類」が出ても図には描かれなかった。2 つをそろえて上げたので、描かれる。
  - model.sitemap 0.1.4 は、線の太さ 0 を「線なし」として、0 のまま通す。(これまでは既定の 1.5 になった)
  - d3.sitemap 0.9.6 は、`stroke` を書いていない線も、落ちずに描く。

### 雛形

- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.21.2` にした。

## 0.21.1 (2026-12)

### 修正 (図の上のエラーの知らせが、サイドメニューとインスペクタに隠れる。yanqirenshi/iHub#344)

- 図の上に出るエラーの知らせ (保存できなかったとき・インスペクタの値が正しくないときなど) の位置を変えた。
  - 左は、サイドメニュー (左から 8〜73px) にかからない 111px から出す。(艦橋の Schedule の知らせと同じ)
  - 右は、インスペクタ (幅 320px) が開いている間は、その幅ぶん空ける。閉じているときは、これまでどおり右端から 8px。
  - これまでは左右とも 8px で、左の端 (アイコンと文の頭) がサイドメニューの下に、右の 320px がインスペクタの下になっていた。インスペクタが開いている間は、知らせの「閉じる」ボタンを押せなかった。
- 直したのは、画面遷移図 (`ScreenTransitionDiagram`)・システム構成図 (`SystemConfigurationDiagram`)・艦橋の Overview・ER 図・TM の図の 5 つ。知らせは、1 つの部品 (`components/panels/DiagramErrorAlert.js`。公開しない) にまとめた。インスペクタの幅も、同じ所の定数を使う。
- 艦橋の Schedule の知らせは、変えていない。(もとから、サイドメニューとインスペクタを避けている)

### 雛形

- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.21.1` にした。

## 0.21.0 (2026-12)

### 画面遷移図のインスペクタに、URL パスと余白を足した (yanqirenshi/iHub#339)

- 画面遷移図 (`ScreenTransitionDiagram`) のノードを Ctrl + クリック (Mac は ⌘ + クリック) したときのインスペクタに、「URL パス」(`path.contents`。「URL」の次) と「余白」(`padding`。「高さ」の次) の欄が出る。(項目は 9 → 11。子のノードも同じ)
- 項目を決める `@yanqirenshi/model.sitemap` を、`^0.1.1` から `^0.1.3` に上げた。(Foolsgolds/Assholes#361) `ScreenTransitionDiagram.js` は変えていない。
- URL パス: 保存する形は、もとの形のまま。
  - `path` が文字列のノードは、文字列で書く。`path` の無いノードに入れたときも、文字列で書く。
  - `path` がオブジェクト (`{ contents, link, font }`) のノードは、`contents` だけを変える。(`link`・`font` は残る)
  - 空にして適用すると、`path` を消す。(オブジェクトの形のときも、`link`・`font` ごと消える)
- 余白: 0 以上の整数。(小数は丸める) 書いていないノードは、0 と出る。変えなければ、書かない。空・数でない・負の数で適用すると、図の上に知らせを出し、書かない。
  - 余白は、子のノードの並びと、親の大きさ (幅・高さが 0 のとき) に効く。子の無いノードでは、見た目は変わらない。
- `withDefaults` が返すノードの `path` は、いつも `{ contents, … }` の形になった。(model.sitemap 0.1.3) iHub では、インスペクタに渡す値だけに使っている。保存する patch は、もとのレコードから作る。

### 画面遷移図の背景の色を #f8f8f8 にした (yanqirenshi/iHub#342)

- 画面遷移図 (`ScreenTransitionDiagram`) の背景 (svg) の色を、白 (`#ffffff`) から `#f8f8f8` にした。
  - これまでは d3.sitemap (`Rectum`) に `svg` を渡しておらず、assh0le の既定の白がインラインで付いていた。いまは `svg: { style: { background: '#f8f8f8' } }` を渡す。
  - 図を包む `Box` の背景 (`#f3f3f3`) も、同じ `#f8f8f8` にした。(色は 1 つの定数)
- 変えたのは画面遷移図だけ。ほかの図 (システム構成図・艦橋の Overview・TM・WBS のスケジュール) の背景、ノードの背景色、グリッド (設定の `diagrams.std.grid`) は変わらない。設定で色を変えることはできない。

### 雛形

- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.21.0` にした。

## 0.20.1 (2026-12)

### 修正 (設定の tabs で、消して足し直したタブのパネルが出ない。yanqirenshi/iHub#335)

- 設定の `tabs[ページの id].list` で、既定のタブを `{ code, hidden: true }` で消してから、同じ `list` の中で、同じ `code` のタブを足し直したときは、消す前のタブの項目 (`panel`・`props`・`label` など) を引き継ぐようにした。設定のタブが書いた項目は、設定が勝つ。
  - 0.15.0 から、既定のタブがパネルの名前 (`panel`) を持つようになり、足し直したタブは「新しいタブ」として `panel` が落ちていた。設定の `panels` に部品を書いていないタブ (バッチのページの Help など) は、中身が空になっていた。
  - 足し直したタブは、これまでどおり、末尾に付く。(並びを変えるための書き方なので)
  - 引き継ぐのは、同じ段 (同じ `list`) の中だけ。設定で消したタブを `data/ui/pages` が同じ `code` で足したときは、これまでどおり、新しいタブ。
  - Pages タブの出どころは、タブと、引き継いだ項目は、もとの段 (既定)。設定が書いた項目は、設定。「消されています」には出さない。
- `mergeTabs`・`pageTabs` が、同じに直る。(同じ重ねの関数を使っている)
- この書き方をしていないアプリでは、何も変わらない。並びを変えるだけなら、0.20.0 からの `tabs.order` でも書ける。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.20.1` にした。

## 0.20.0 (2026-12)

### 追加 (自分だけの、タブの表示と並び。yanqirenshi/iHub#328 の 4-B)

- アカウントのページの Pages タブで、自分だけのタブの表示を変えられるようにした。(`PageTabsEditor`)
  - 隠す・出す・並べ替え (上へ・下へ)・初めに開くタブ・変更を捨てる・元に戻す (そのページの自分だけの表示を消す)。
  - 「保存」を押すまで書き込まず、保存で 1 回だけ、`data/local/pages.json` に書く。`data/ui/pages.json` は変えない。既定との違いだけを書く。読み直さなくても反映される。
  - 編集を始めたあとに、ほかで書き換えられていたら、保存を止める。(If-Match の ETag。412。上書きしない)
  - Pages タブは、「守るタブ」。隠す・動かす操作を出さない。すべてのタブは隠せない。
  - Pages タブの出どころの印に、「local/」を足した。並びを書いた段も出す。
- タブを重ねる順に、`local/pages` を足した。(既定 → 設定の `tabs` → `data/ui/pages` → `local/pages`。ルート・サイドメニューは、`local/pages` を見ない)
  - `local/pages` で書けるのは、`tabs` の `selected`・`order`・`list` の { `code`, `hidden: true` } だけ。(`path`・`frame`・`component`・`label`・`panel`・`props`・タブの追加は、書いてあっても使わない)
  - 守るタブの `hidden`・すべてを隠す指定・隠れた (無い) タブを指す `selected` は、読み飛ばして `console.warn` を出す。
  - ファイル全体がオブジェクトでないときは、`console.warn` を出して、無いのと同じにする。古い ihub.srv (0.19 以前) と組んだときも、落ちずに既定のまま。
- タブの並び (`tabs.order`) を、設定の `tabs`・`data/ui/pages` でも書けるようにした。書いていないタブは、後ろに元の並びで付く。配列でない・文字列でない要素・タブに無い `code` は、読み飛ばして `console.warn` を出す。重なった `code` は、先の 1 つだけ使う。
- 公開 API は、名前を増やしていない。`mergeTabs` の 3 つ目の引数 `warn`・設定の `tabs` の `order`・`usePatchCollectionMutation` の `etag` を、省いてよい形で足した。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.20.0` にした。
- docs (`customize.md`・`data.md`・`screens.md`・`troubleshooting.md`・`update.md`) と、この README を、0.20.0 に合わせた。

## 0.19.0 (2026-12)

### 追加 (Pages タブで、画面の定義を見る。yanqirenshi/iHub#328 の 4-A)

- アカウントのページの Pages タブ (`AccountPages`) を、ページの定義を、読むだけで見る画面にした。「ページ」と「パネル」を、切り替えて見る。書き込み・編集の操作は無い。
  - ページの一覧: id・`path` (複数のときは「+ 個数」)・`frame`・`component`・タブの数・どこから来たか。行を押すと、そのページの中身 (`path`・`frame`・`component`・初めに開くタブ・タブの `code`・`label`・`panel`・`props`・`hidden`) が出る。消されたタブは、薄く「消されています」と、消した段を出す。
  - 出どころの印: 既定 (`PAGE_DEFS`)・設定 (config の `tabs`)・data/ (`data/ui/pages`)。項目ごとに、決めた段を出す。登録表に無い `panel`・`component` には、「登録表に無い」の印を出す。
  - パネルの一覧: 登録表 (ihub.core の `PANEL_NAMES` と、設定の `registry.panels`) の名前と、どのページのどのタブで使っているか。登録表に無い名前を使っているものも出す。
  - 設定の `panels` で差し替えたタブは、差し替えた部品の名前と、もとの定義の `panel` を並べて出す。部品の名前は、登録表に同じ部品があれば登録名、無ければ `displayName`、どちらも無ければ「(設定の部品)」。(関数の名前は使わない。本番のビルドで縮むため)
  - `data/ui/pages.json` を直すと、読み直さなくても追いつく。(`data/` がフォーマットに合っていない間は、反映されない。これまでの決まり)
  - 窓が狭いとき、文字が左のサイドメニューの下に入らないよう、左右に 111px の余白を取る。
- 重ねる処理を、出どころを持つ 1 つの関数にまとめた。(`layerTabs`・`layerPage`・`pageTabsWithSources`。公開しない) `mergeTabs`・`pageTabs`・`pageRoutes` の結果は、変わらない。
- 公開 API は足していない。
- Pages タブの、これまでの下書きの見出し (Structures・Actions・Events) をなくした。モデル図は、画面の下に残してある。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.19.0` にした。
- docs (`customize.md`・`screens.md`・`troubleshooting.md`・`update.md`) と、この README を、0.19.0 に合わせた。

## 0.18.0 (2026-12)

### 追加 (サイドメニューの項目の page。yanqirenshi/iHub#322)

- サイドメニューの項目 (`config.menus.pages` の `items`) に、`page` (ページの id) を書ける。`url` は、ページの定義 (`PAGE_DEFS` → data/ の `ui/pages`) の `path` (配列なら先頭) から作る。data/ で `path` を変えても、メニューが追いつく。
- `page` と `url` の両方を書いたときは、`page` が先。`page` が解けない項目 (ページの定義に無い id・`path` が無い・先頭の `path` に `:パラメータ` がある・`page` が文字列でない) は、`url` があればそれを使い、無ければ、`console.warn` を出して外す。`page` も `url` も無い項目も、警告を出して外す。`url` だけの項目は、これまでどおり。
- サイドメニューの強調を、いま出しているページの id で決めるようにした。順は、いま出しているページの id と `page` が同じ項目 (開いているメニューのページを先に) → URL の頭と `url` が同じ項目 → 先頭の項目。手書きの `<Route>` のページは、ページの id が無いので、URL の頭から決める。タブのページは、手書きの `Router.js` でも、ページの id が分かる。
- ストアのメニュー (`accountMenuSlice`)・メニューの `code`・個人の設定 (`data/local/account_menus.json`) は、変えていない。
- 参照アプリと雛形の `src/config/ACCOUNT_MENUS.js` の 33 項目を、`url` から `page` に替えた。作られる `url` は、これまでと同じ。
- 古い ihub.core (0.17 以前) では、`page` だけの項目は、`url` が無いので動かない。(`page` と `url` の両方を書くと、どちらの版でも動く) 雛形の `package.json` は、`^0.18.0` を指す。
- 同じメニューのページの中に、同じ `url` になる項目を 2 つ置くと、メニューの部品の `key` が重なり、React のエラーが出る。(注意書きを docs に足した)
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.18.0` にした。
- docs (`customize.md`・`update.md`・`migrate.md`) と、この README を、0.18.0 に合わせた。

## 0.17.0 (2026-12)

### 追加 (ルートを、ページの定義から作る。yanqirenshi/iHub#316)

- `PAGE_DEFS` の 18 のタブのページに、`path` を足した。(`PAGE_SCRUM` だけは、7 本の URL の配列。先頭が `/scrum`) タブの無いページを、`frame: 'component'` と `component` で、20 足した。新しい id: `PAGE_HELP`・`PAGE_WBS`・`PAGE_WBS_NODE`・`PAGE_SCRUM_PROJECT`・`PAGE_SCRUM_PROJECT_ITEM`・`PAGE_SYSTEMIC_DESIGN`・`PAGE_SYSTEMIC_DESIGN_CONTENTS`・`PAGE_ACTIONS`・`PAGE_SYSTEM_DYNAMICS`・`PAGE_AUTH`・`PAGE_DOCS_*` (Class 図・Customer Journey Map・ER・PAD・Procedures・Screen Transition Diagram・TM・UML・Use Case・User Scenario)。既存の id・タブの code・メニューの code は変えていない。
- `<PageRoutes>` を公開した。ページの定義 (`PAGE_DEFS` → data/ の `ui/pages`) の `path` から、ルート (`<Routes>`) を作る。`frame: 'tabs'` は `<TabbedPage pageId/>` で、`frame: 'component'` は、ページの登録表の部品で描く。`<PageRoutes>` の中の `<Route>` は、定義のルートより先に見る。(同じ `path` なら、手書きが勝つ) 同じ `path` を 2 つのページが持つときは、先のページを残して警告する。登録表に無い名前のページは、枠は出したまま、「ページの部品 "X" がありません。」と出る。
- data/ の `ui/pages` に、`path` (文字列か配列。配列の先頭が、そのページの URL)・`frame: "component"`・`component` を書ける。合わない項目は、捨てて `console.warn` を出す。(`path` の書き方が合わない・`/api/` で始まる `path`・`tabs` と `component` の同居 (`tabs` を捨てる)・`frame` が `component` でないのに `component` がある (`component` を捨てる)・`frame: "component"` で `component` が無い (ルートを作らない))
- config に `registry.pages` を足した。アプリのページの部品を名前で登録し、`frame: "component"` の `component` で使える。ihub.core の名前と同じ名前・書き方の合わない名前・部品の無い名前は、起動時のエラーになる。
- `PAGE_COMPONENT_NAMES` (ihub.core のページの登録表の名前の一覧) を公開した。
- 参照アプリと雛形の `src/Router.js` を、`<PageRoutes/>` 1 つにした。手書きの `Router.js` (`pages.*`・`docPages.*` を並べる形) も、そのまま動く。`pages.*`・`docPages.*` は、これまでどおり公開している。
- 参照アプリの `src/config/ACCOUNT_MENUS.js` から、`/ui-design`・`/next.js` の 2 項目を外した。(ルートもページの部品も無かった) docs の Class 図の URL を、`/classes` から `/class-diagram` にした。(メニューの `docs.classes` の `url` も)
- data/ で、既定のページの `path` を変えると、新しい URL で開ける。サイドメニューの項目の URL は、元のまま。(メニューが、ページの id を指すようになるまでの注意)
- `frame` は、`tabs` と `component` だけ。タブの無いページの外枠 (`plain`)・メニューを data/ で決めること・個人ごとの定義 (`local/pages`) は、まだ無い。config には、ページ (`path`) を書く場所は、まだ無い。
- `path` を使うには、ihub.core と ihub.srv を、両方 0.17 以上にする。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.17.0` にした。
- docs (`customize.md`・`data.md`・`update.md`・`migrate.md`・`PageRoutes.md` など) と、この README を、0.17.0 に合わせた。`examples/data/README.md` に、`path` の例を足した。

## 0.16.0 (2026-12)

### 追加 (data/ の画面の定義・アプリのパネルの登録。yanqirenshi/iHub#310)

- `data/ui/pages.json` の画面の定義を、既定 (`PAGE_DEFS`) と設定の `tabs` に重ねる。重ねる順は、`PAGE_DEFS` → 設定の `tabs` → data/ の `ui/pages` で、data/ がいちばん強い。`PAGE_DEFS` に無いページの id は、新しいページとして足せる。(描くには、アプリの Router に `<TabbedPage pageId="…"/>` のルートが要る) ファイルが無い・古い ihub.srv のときは、これまでどおり。
- 形の崩れた `ui/pages` は、ihub.srv のスキーマと同じ決まりで、捨てて `console.warn` を出し、残りで描く。(知らない項目・書き方の合わない `code` (そのタブ)・`panel` (`panel` だけ)・ページがオブジェクトでないとき (そのページ)) ページの id が `PAGE_` で始まる書き方に合わないときは、画面は警告を出さず、使わない。(`ihub-srv check` は止める)
- 設定に `registry: { panels: { 名前: 部品 } }` を足した。アプリのパネルを名前で登録し、タブの定義 (data/ の `ui/pages`・設定の `tabs`) の `panel` で使える。ihub.core の名前と同じ名前・書き方の合わない名前・部品の無い名前は、起動時のエラーになる。(アプリの名前を前に付けることを勧める)
- `PANEL_NAMES` (ihub.core のパネルの登録表の名前の一覧) を公開した。(`PANEL_REGISTRY`・`PAGE_DEFS` は、公開しない)
- パネルを引く順は変わらない。(設定の `panels[pageId][code]` → `<TabbedPage panels>` → 登録表の名前) 設定の `panels` で差し替えたタブは、data/ の `panel` を変えても変わらない。
- `frame` は `tabs` だけ。ページの URL (`path`)・タブの無いページ・ページの部品を名前で指す書き方・個人ごとの定義 (`local/pages`) は、まだ無い。
- data/ の定義を使うには、ihub.core と ihub.srv を、両方 0.16 以上にする。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.16.0` にした。
- docs (`customize.md`・`data.md`・`update.md`・`migrate.md` など) と、この README を、0.16.0 に合わせた。`examples/data/README.md` に、書き方の例を足した。

## 0.15.0 (2026-12)

### 追加 (パネルの登録表とページの定義。yanqirenshi/iHub#300)

- パネルの登録表 (`components/panels/registry.js`。名前 → 部品。公開しない) と、ページの定義 (`definitions/pages.js` の `PAGE_DEFS`。タブのあるページ 18 個・タブ 61 個) を作った。`TabbedPage` は、パネルを、設定の `panels[pageId][code]` → `panels` (props) → タブの `panel` (登録表の名前) の順で引き、タブの `props` を渡して描く。
- 設定の `tabs` のタブに、`panel` (登録表の名前) と `props` を書ける。例: `{ code: 'ui-panels', props: { start_id: '1007' } }`。これまでの、`panels` に部品を渡す形 (`withStartId` など) も、そのまま効く。
- `TabbedPage` の `panels` (props) を、省略できるようにした。
- `TabbedPage` は、タブを切り替えるたびに、パネルを作り直す。(同じパネルを、`props` の違うタブに置いたときも、切り替えで表が変わる。パネルの `key` に、タブの `code` を付けた。WBS の表 (`WBSTable`) の `key` にも、`start_id` を入れた。yanqirenshi/iHub#308)
- 名前が登録表に無いタブには、中身に「パネル "X" がありません。」の知らせを出し、`console.warn` も出す。ほかのタブ・ページは動く。`panel` も、`panels` の部品も無いタブは、これまでどおり、何も出さない。
- `mergeTabs` を、同じ `code` のタブを「差し替える」から「重ねる」に変えた。(書かなかった項目 (`panel`・`props`) は、既定のまま残る。`props` は、書くと丸ごと置き換わる) これまでの既定のタブは `code`・`label` だけなので、動きは変わらない。
- 各ページの `PANELS` と、包む部品 (`WbsFromRoot`) をなくし、タブのあるページを `<TabbedPage pageId="…"/>` だけにした。`PAGE_EXTERNAL_RESOURCES` の WBS のタブに渡す `start_id` を、数の `1` から文字列の `"1"` にそろえた。
- `hooks/usePageTabs.js` の `TAB_DEFS` をなくし、`PAGE_DEFS` を使う。(`mergeTabs` は、`definitions/tabs.js` に移した。ihub.core の公開は、これまでどおり)
- 画面・ページの id・タブの code は、変えていない。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.15.0` にした。
- docs (`customize.md`・`TabbedPage.md`・`update.md` など) と、この README を、0.15.0 に合わせた。`update.md` に、0.14.1〜0.14.4 の分も足した。

## 0.14.4 (2026-12)

### 修正 (GitHub の知らせの文字の左端が、左のサイドメニューの下になる。yanqirenshi/iHub#303)

- 艦橋の Cockpit・Repositories・Projects のタブに出る、GitHub の知らせ (「GitHub に接続していません。…」「… を GitHub から読み込めませんでした。…」。`GithubNotice`) の左右に、111px の余白を取った。窓が狭いとき (幅 1024px など) に、文の左端が、サイドメニュー (左から 8〜73px) の下にならない。(艦橋の Monitor・WBS の表と同じ余白)
- 上下の空きと、文は変えていない。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.14.4` にした。

## 0.14.3 (2026-12)

### 修正 (画面遷移図の左上の箱が、左のサイドメニューの下になる。yanqirenshi/iHub#298)

- 画面 (`/screens`) の画面遷移図 (`panels.std.ScreenTransitionDiagram`) の、初めの位置を `{ x: 0, y: 0 }` から `{ x: 120, y: 120 }` にした。(艦橋の Overview と同じ) 左と上が空くので、左上の箱が、サイドメニュー (左から 8〜73px) の下にならない。
- 一度でも動かした (ブラウザに保管した) 位置は、これまでどおり優先する。ER・TM・システム構成図は、初めの位置が十分内側なので、変えていない。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.14.3` にした。

## 0.14.2 (2026-12)

- ihub.srv 0.14.2 と、版をそろえる。(yanqirenshi/iHub#296) ihub.core のコードの変更は無い。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.14.2` にした。
- 雛形の `src/setupProxy.js` (開発サーバー) は、`/api` ではなく `/api/` 以下だけを API サーバーへ中継するようにした。(画面のページ `/api` を、URL から直接開けるようにするため)

## 0.14.1 (2026-12)

### 修正 (パネルの無いタブを開くと、中身が空になる。yanqirenshi/iHub#294。#293 の段階 0)

- タブの一覧 (`TAB_DEFS`) と、各ページのパネルの表 (`PANELS`) がずれていた。パネルの無い 5 つのタブを、`TAB_DEFS` から外した。
  1. 市場 (`PAGE_MARKETS`): `user-scenario`・`customer-journey-map`・`use-case`。既定のタブも、`wbs` にした。
  2. DevOps (`PAGE_DEVOPS`): `bpmn`。既定のタブも、`wbs` にした。
  3. 画面 (`PAGE_SCREENS`): `screens`。(既定は、これまでどおり `screen-transition-diagram`)
- 外した理由: どれも、合うパネルが ihub.core に無い。(`panels/bpmn/*` は BPMN の手法の資料で、DevOps の BPMN のタブに合うものではない)
- ページの id・メニューの code・残るタブの code は、変えていない。外したタブの `?tab=` を URL に持つリンクは、既定のタブが開く。
- アプリが設定の `tabs`・`panels` で、外したタブを足す (パネルを渡す) ことは、これまでどおりできる。
- **利用側から見える違い**: 市場・DevOps のページを開くと、WBS のタブが開く。(0.14.0 までは、空だった) 画面のページには、「画面」のタブが出ない。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.14.1` にした。

## 0.14.0 (2026-12)

- ihub.srv 0.14.0 と、版をそろえる。(yanqirenshi/iHub#281) ihub.core のコードの変更は無い。
- ihub.srv 0.14.0 から、WBS の 3 つのコレクション (`wbs/projects`・`wbs/wbs`・`wbs/workpackages`) に、利用側のアプリが項目を足せる。(ihub.srv の CHANGELOG と README の「WBS のノードに項目を足す」を参照)
  - 足した項目は、画面には出ない。`WBSTable` (表の列)・`AddWbsNode` (追加のフォーム)・`FrameWbsNode`・`FrameWbsNodeTabs` は、変えていない。
  - 足した項目は、これまでどおり落とさずに持つ。利用側のページで、`useWbs()` の `wbs.get(id)._core`、または `wbs_node` (ページに渡すもの) から読む。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.14.0` にした。

## 0.13.2 (2026-12)

### 修正 (WBS のノードのページで、窓が狭いとき、見出し・追加のフォーム・タブがサイドメニューの下になる。yanqirenshi/iHub#275)

- `FrameWbsNode`・`FrameWbsNodeTabs` で、次の 3 つも、WBS の表と同じ余白 (枠の外側に、左右 111px) の中に置くようにした。
  1. 見出し (`HeadWbsPage`)
  2. 追加のフォーム (`AddWbsNode` を入れている `Container`。`FrameWbsNode`)
  3. タブ (`TabsSearchParam` を入れている `Container`。`FrameWbsNodeTabs`)
- 余白は、frame の側で取る。`HeadWbsPage`・`AddWbsNode`・`TabsSearchParam` そのもの (公開している部品) は、変えていない。単体で使っているアプリの見た目は、変わらない。
- frame の `children` (利用側が渡す中身) は、包まない。(窓いっぱいに使う中身があるため。余白は、利用側が決める)
- 上下の空き (`pt`・`mb`) と、frame の props は、変えていない。
- 余白の部品 `WbsTableGutter` (公開しない) を、表だけのものではなくなったので、`WbsGutter` に名前を変えた。(`components/assemblies/WbsGutter.js`。定数も `WBS_GUTTER`) 使っている 8 つの所の import も直した。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.13.2` にした。
- **利用側から見える違い**:
  - 窓が狭いとき (幅 1422px 未満)、WBS のノードのページの見出し・追加のフォーム・タブが、左右 111px ずつ内側に寄る。サイドメニュー (左から 8〜73px) とドックの下にならない。(窓の幅 1024px で、3 つの左の端は、24px から 135px になる。表と同じ)
  - 窓が広いとき (1422px 以上) は、位置も幅も変わらない。
  - `maxWidth` に `"lg"` より広い値 (`"xl"`) を渡した `FrameWbsNode`・`FrameWbsNodeTabs` では、窓の幅が 1758px (1536 + 222) 未満のとき、追加のフォーム・タブの幅が、左右 111px ずつ狭くなる。(表は、0.13.1 から同じ) `maxWidth` に `false` を渡したときは、これまでどおり `"lg"` として扱う。
  - hub など、利用側のアプリの画面でも、同じに変わる。

### ER 図が描けないデータを、`ihub-srv check` が誤りにする (yanqirenshi/iHub#276)

- ihub.core のコードは、変えていない。(検査は ihub.srv に足した。ihub.srv の CHANGELOG を参照)
- カラムの無いエンティティを結線の端にしたデータは、0.13.1 までは `ihub-srv check` を通り、ER 図の所に、d3.er の `TerInput: relationship endpoint entity has no instances. …` が出ていた。0.13.2 からは、`ihub-srv check` が誤りにし、API サーバーも、この誤りを新しく作る書き込みを断る。
- README の「図が描けないとき」の、ER 図の項を直した。

## 0.13.1 (2026-12)

### 修正 (図が描けないデータで、アプリ全体が真っ白にならないようにする。yanqirenshi/iHub#265)

- `dependencies` の `@yanqirenshi/d3.ter` を `^0.5.3` に上げた。依存の範囲は、変わっていない。(yanqirenshi/iHub#265・#269)
  - 0.5.1: 同じ rectum に `data()` を呼び直すと、描き直される。(iHub は、データが変わるたびに rectum を作り直しているので、動きは変わらない)
  - 0.5.2: エンティティに `identifiers`・`attributes` が無い (`undefined`・`null`) とき、`data()` が例外にならない。空の配列のときと同じに描く。(Foolsgolds/Assholes#288) 渡した入力に `_obj` を書き足さなくなった。(Foolsgolds/Assholes#285。iHub の `src/` には、`_obj` を読んでいる所は無い)
  - 0.5.3: エンティティの `position` が無い・`null` のときは (0, 0)、`x` だけ・`y` だけのときは無い側を 0 として描く。(Foolsgolds/Assholes#294。既定は model.tm の `ENTITY_DEFAULTS`) データの `relationships` が無い・`null` でも、`data()` が例外にならない。(Foolsgolds/Assholes#293。iHub の API は、いつも配列を返す) 型定義で、`position`・`size` などを省けるようにした。
- `manegers/tm.js` に `entityMovePatch` を足し、TM のエンティティをドラッグしたときの保存に使うようにした。(`panels/TM.js` の `onMove`。yanqirenshi/iHub#269) 描くときと同じ既定値 (`entityWithDefaults`) を補ってから、動かした量を足す。テストを足した。
  - これまでは、保存してあるレコードをそのまま model.tm の `movePatch` に渡していたので、`position` に `x` だけがあるエンティティをドラッグすると、`y` が `NaN` になり、JSON の `null` で消えて、保存されなかった。(図の上では動いて見え、読み込み直すと戻っていた)
  - ER 図・ほかの図の保存は、変えていない。
- `dependencies` の `@yanqirenshi/d3.er` を `^0.6.9` に上げた。依存の範囲は、変わっていない。(0.6.8: Foolsgolds/Assholes#289。0.6.9: yanqirenshi/iHub#269)
  - カラムが 1 つも無いエンティティ (`identifiers`・`attributes` が、無い・`null`・`[]` のどの組み合わせでも) を、名前だけの箱 (カラム 1 行ぶんの高さ) で描く。(0.6.7 までは、図の全体が例外になっていた。両方が空の配列でも)
  - 結線の端のエンティティにカラムが無いときは、これまでどおり例外。(`TerInput: relationship endpoint entity has no instances. entity=<id> name=<名前>. …`) このデータは `ihub-srv check` を通る (`details` を書いていなければ) ので、「検査は通るが、描けない」データとして残る。受け皿が受け止めて、図の所にこのメッセージが出る。
  - 0.6.9: 結線の `details` が、エンティティに無いカラムの id を指すと、`TerInput: relationship details refer to a column that does not exist. relationship=<id> end=from|to entity=<id> id=<id>. …` の例外になる。(Foolsgolds/Assholes#296。0.6.8 までは `TypeError: Cannot read properties of undefined (reading '_table')`)
  - 0.6.9: 同じ rectum に `data()` を呼び直すと、入力から描き直す。(Foolsgolds/Assholes#298) `<D3Er>` を置いてから `data()` を呼んでも、落ちない。(Foolsgolds/Assholes#299) iHub の ER 図 (`panels/ER.js`) は、データが変わるたびに rectum を作り直し、`data()` を呼んでから `<D3Er>` を置いているので、動きは変わらない。(ドラッグで保存した位置は、図が作り直されても、そのまま)
- 図を描く 8 つの所を、エラーの受け皿 (`components/panels/DiagramBoundary.js`。公開しない) で囲んだ。図のライブラリが描くときに例外を投げても、消えるのは図の所だけになる。
  - 対象: `panels/TM.js`・`panels/ER.js`・`panels/Classes.js`・`panels/std/ScreenTransitionDiagram.js`・`panels/scd/SystemConfigurationDiagram.js`・`panels/bridge/components/Overview.js`・`panels/bridge/components/Schedule.js`・`panels/tm/AddTmEntity.js` の左のイメージ (`EntityImage`)
  - 囲むのは、図を描く部品だけ。(インスペクタ・追加のフォーム・表のタブは、囲みの外)
  - 図に渡すデータが変わると、エラーを消して、もう一度描く。(受け皿が、エラーのまま固まらない)
  - 受け止めるのは、render と `useEffect` の中の例外。(`r.data(data)` は `useEffect` の中で呼んでいて、受け止められることを、参照アプリで確かめた) d3 のイベント (ドラッグ・クリック) の中と、非同期の中の例外は、React の受け皿には届かない。
  - 公開している `ErrorBoundary` (`parts/ErrorBoundary`) は、props も動きも変えていない。
- `manegers/tm.js` の `buildTmData` で、エンティティごとに model.tm の `entityWithDefaults` を通して、位置と大きさの既定値 (無ければ 0, 0) を補うようにした。補うのは、d3.ter に渡す複製だけ。保存してあるデータは変えない。テストを足した。(`test/tm.test.mjs`)
  - これまでは、`position` の無いエンティティをドラッグすると、移動量が `NaN` になり、`{ "position": { "x": null, "y": null } }` を送って、API に断られていた。(400。何も保存されず、図の所に誤りが出て、箱は描かれなくなっていた)
  - 「Entity の追加」のイメージ (`manegers/tmEntityForm.js` の `previewEntityData`) は、これまでも位置と大きさを作っているので、変えていない。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.13.1` にした。
- **利用側から見える違い**:
  - 図が描けないデータのときは、アプリ全体が真っ白にならず、図の所に「〜を描けませんでした。」と、例外のメッセージが出る。ヘッダー・左のナビ・ページのタブは残り、ほかのタブ・ページに押して移れる。データを直すと、ページを読み込み直さなくても、描き直される。(0.13.0 までは、真っ白になり、ビジネスのページは、既定のタブが TM なので、開くたびに真っ白になっていた)
  - TM のエンティティに `identifiers`・`attributes` が無くても、TM のタブが描ける。(0.13.0 までは、真っ白になっていた)
  - ER 図で、カラムが 1 つも無いエンティティが、名前だけの箱で描かれる。ドラッグ・Ctrl + クリックも、ほかの箱と同じ。(0.13.0 までは、真っ白になっていた) ただし、そのエンティティを結線の端にすると、ER 図は描けない。(図の所に、上のメッセージが出る。カラムを 1 つ足すと描ける)
  - `position`・`size` の無いエンティティは、(0, 0) に、内容に合わせた大きさで描かれる。ドラッグすると、動かした先の位置が、数で `position` に保存される。(`size` は書かない)
  - `position` が `{ x: null, y: null }` のエンティティも (0, 0) に、`x` だけ・`y` だけのエンティティは、無い側を 0 として描かれる。ドラッグすると、x・y とも数で保存される。(どちらも `ihub-srv check` が誤りにする形で、ファイルを手で書いたときにだけ、ありうる)
  - ER 図の結線の `details` が、無いカラムを指すデータでは、図の所に出る文が、`TerInput: relationship details refer to a column that does not exist. relationship=<id> end=from|to entity=<id> id=<id>. …` になる。(どのエンティティの、どの id かが分かる。このデータは、`ihub-srv check` が誤りにする)
  - lock を持っているアプリは、0.13.1 に上げると、d3.ter 0.5.3 と d3.er 0.6.9 が入る。(範囲は `^0.5.0` から `^0.5.3`、`^0.6.7` から `^0.6.9` に上がった)
  - 図が描けるデータでは、見た目と動きは変わらない。データの形・設定の形・公開している部品の props は、変わらない。

### 変更 (WBS の表の Description 列を、はじめは出さない。yanqirenshi/iHub#267)

- `components/assemblies/WBSTable.js` の既定の列 (`defaultColumns`) の Description に、`visible: false` を足した。(`@yanqirenshi/table.wbs` 0.0.22 の列の定義。table.wbs は変えていない)
- **利用側から見える違い**:
  - `columns` を渡していない `WBSTable` の全部 (`/wbs`・WBS のノードのページ・各ページの「WBS」のタブ・設計のページの 4 つのタブ) で、表が、はじめは Code・Name の 2 列で出る。(0.13.0 までは、Description も出ていた)
  - Description は、表の上の「Columns」のボタンを押して出る一覧の、Description の行の「表示」のボタンで出せる。もう一度押すと、消える。出したときの中身は、0.13.0 と同じ。(配列の説明は、はじめの段落だけ) Code・Name は、これまでどおり消せない。
  - 出す・出さないは、覚えない。WBS のデータが変わったとき (表が作り直されたとき) と、ほかのページやタブに移って戻ったときは、出さない状態に戻る。WBS のノードのページから、別のノードのページに移ったときは、出したまま。(同じ表のまま)
  - Description を出していないあいだは、CSV の「階層」「フラット」に、Description の列が入らない。(出している列だけを書き出す。出すと入る)
  - `columns` を渡して列を決めている表は、変わらない。
  - WBS の表の左右に、余白が入る。(下の「表の左右の余白」)

### 変更 (WBS の表の左右に余白を取り、サイドメニューの下にならないようにする。yanqirenshi/iHub#267)

- WBS の表 (`WBSTable`) を置いている 8 つの所 (`pages/Wbs.js`・`panels/Wbs.js`・`panels/design/` の 4 つ・`FrameWbsNode`・`FrameWbsNodeTabs`) で、表の枠 (`Container`) の外側に、左右 111px の余白を取るようにした。(`components/assemblies/WbsTableGutter.js`。公開しない) 余白は、艦橋の Monitor・Schedule と同じ 111px。
- `FrameWbsNode` は、追加のフォーム (`AddWbsNode`) と表を 1 つの枠に入れていたので、表だけを別の枠に分けた。(フォームの位置は変えない。枠の幅 `maxWidth` と、上下の空きは、これまでと同じ) `FrameWbsNode`・`FrameWbsNodeTabs` の props は、変えていない。
- **利用側から見える違い (表の左右の余白)**:
  - 窓が狭いとき (幅 1422px 未満。枠 1200px と左右の余白 111px ずつを足した幅より狭いとき) は、表が、左右 111px ずつ内側に寄る。表の「Wp」のボタン・Code の列・「Columns」の一覧 (「表示」のボタン) が、左のサイドメニュー (左から 8〜73px) の下にならない。(0.13.0 までは、窓の幅 1024px で、表が左から 24px から始まり、これらがサイドメニューの下になっていた)
  - 窓が広いとき (1440px・1920px で確かめた) は、表の位置と幅は変わらない。
  - hub など、利用側のアプリの画面でも、同じに変わる。
  - `maxWidth` に `"lg"` より広い値 (`"xl"`) を渡した `FrameWbsNode`・`FrameWbsNodeTabs` では、窓の幅が 1758px (1536 + 222) 未満のとき、表の幅が、左右 111px ずつ狭くなる。`maxWidth` に `false` を渡したときは、`"lg"` として扱う。(0.13.1 を出したときは、「`false` (幅の上限なし) では、窓が広くても狭くなる」と書いていたが、`false` は `"lg"` になるので、当たらなかった。0.13.2 で直した。yanqirenshi/iHub#275・#276)
  - WBS のノードのページの見出し (`HeadWbsPage`)・追加のフォーム (`AddWbsNode`)・`FrameWbsNodeTabs` のタブは、置き方を変えていない。窓が狭いときは、これまでどおり、左の端がサイドメニューの下になる。

### 変更 (d3.* を最新の版にする。yanqirenshi/iHub#271)

- `dependencies` の範囲を上げた。(d3.er `^0.6.9`・d3.ter `^0.5.3` は、もう最新なので、変えていない)

| パッケージ | 前 | 後 | 変わったこと |
|---|---|---|---|
| `@yanqirenshi/assh0le` | `^0.5.9` | `^0.5.12` | 0.5.12: データがまだ無いときは `draw()` を呼ばない。(Foolsgolds/Assholes#305) 0.5.10: ESM の Node・TypeScript の nodenext から読めるように、名前つきでも出す。0.5.11: Babel の patch の更新 |
| `@yanqirenshi/d3.classes` | `^0.14.1` | `^0.14.2` | lint のスクリプトと eslint の依存を外した整理。(Foolsgolds/Assholes#226・#227) |
| `@yanqirenshi/d3.deployment` | `^0.11.5` | `^0.11.6` | 部品 (`<D3Deployment>`) を置いてから `data()` を呼んでも、落ちない。(#305) |
| `@yanqirenshi/d3.sitemap` | `^0.9.4` | `^0.9.5` | 部品を置いてから `data()` を呼んでも、落ちない。(#305) |
| `@yanqirenshi/d3.unchi` | `^0.10.4` | `^0.10.5` | 部品を置いてから `data()` を呼んでも、落ちない。(#305) |
| `@yanqirenshi/d3.yabane` | `^0.9.0` | `^0.9.1` | ESM の Node・TypeScript の nodenext から読めるように、名前つきでも出す。Babel の patch の更新。(Foolsgolds/Assholes#247) |

- assh0le は、ihub.core の `src/` からは直接読んでいない。(7 つの d3.* の基盤として使う) lock の中で 0.5.12 の 1 つにまとまった。
- iHub のコードの変更は無い。どの図も、`r.data(data)` を先に呼んでから部品を置いているので、#305 で直った落ち方には、もともと当たっていない。d3.yabane・assh0le の読み方 (既定の import) も、変えていない。
- **利用側から見える違い**: 無い。(参照アプリの 7 つの図で、上げる前と後の SVG の中身が、同じだった)
- lock を持っているアプリは、0.13.1 に上げると、上の版が入る。

## 0.13.0 (2026-12)

### 変更 (TM の再帰の線の形を変えた版を取り込む。yanqirenshi/iHub#256)

- `dependencies` の `@yanqirenshi/d3.ter` を `^0.5.0`、`@yanqirenshi/model.tm` を `^0.1.5` に上げた。(Foolsgolds/Assholes#277) 2 つの依存の範囲は、変わっていない。
- d3.ter 0.5.0 は、再帰表 (RECURSION) を `mapping` に持つ自己結線を、「エンティティから再帰表の辺までの直線 + 直線の上の○ + ○から直角に折れて `to` のポートに戻る折れ線」で描く。(0.4.8 までは「箱の外を回るループ + 中点の○ + 再帰表への垂下線」) DOM は、再帰の線が `path.connector-recursion`・`path.connector-recursion-hit`、○が `circle.recursion-junction`。再帰では、`path.connector-loop`・`circle.mapping-junction`・`line.mapping-drop` は出なくなる。iHub の `src/` には、これらのクラス名を探している所は無いので、コードの変更は無い。
- model.tm 0.1.5 は、説明の文だけの変更。(スキーマの `description`・コメント・README) データの形・検査・インスペクタの項目は、変わらない。
- `manegers/tmAddForms.js` の `LOOP_POSITIONS` (`{ from: 340, to: 20 }`) のコメントを、d3.ter 0.5.0 の README に合う言い方に直した。(値は変えない。「Relationship の追加」のフォームは `mapping` を書かないので、できる線は、再帰表の無い自己結線 (ループのまま)) README の「Relationship の追加」と、インスペクタの節にも書いた。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.13.0` にした。
- **利用側から見える違い**:
  - TM の、再帰表を `mapping` に持つ自己結線の、線の形と記号の場所が変わる。`from` の記号 (鳥の足・○・棒) は直線のエンティティの側、`to` の記号は直線の再帰表の側に描かれる。`to` のポートの所には、記号を描かない。
  - データは、変えなくてよい。(データの形は変わらない。データの移行は無い)
  - 形を整えるには、両端の接続位置 (`from.position`・`to.position`) を、再帰表のある側の辺に来る角度にする。(TM のタブのインスペクタの「接続元の位置」「接続先の位置」で直せる。0 が真下・90 が左・180 が真上・270 が右) d3.ter は、辺を自動では選ばない。
  - `from` の辺が再帰表に向いていないと、直線が箱を横切ることがある。(たとえば、再帰表がエンティティの上にあるのに、`from` を下の辺 (0) にすると、直線が、エンティティと再帰表の箱を縦に貫く)
  - 再帰表の無い自己結線と、対応表・対照表を `mapping` に持つ自己結線は、0.12.1 と同じループのまま。(`style().relationship.loop.distance` は、再帰表の無い自己結線にだけ効く)
  - 再帰の線の上でも、Ctrl + クリック (直線の所・折れ線の所・ラベル)・ポインタを乗せたときの色の変わり方・エンティティと再帰表のドラッグは、ほかの結線と同じに動く。
  - 自己結線でない結線・対応表・対照表・サブセットの見た目と動きは、変わらない。参照アプリと雛形のデータには、再帰表は無い。(描かれ方が変わる線は無い)
  - **0.12.1 までを使っているアプリには、自動では入らない。** (d3.ter の範囲が `^0.4.x` で、0.5.0 を受けないため) 新しい形にするには、0.13.0 に上げる。

### 変更 (WBS の表の Description 列で、配列の説明は、はじめの段落だけを出す。yanqirenshi/iHub#258)

- `components/assemblies/WBSTable.js` の既定の列 (`defaultColumns`) の Description を、WBS の説明 (`description`) のはじめの段落だけを出すようにした。(`value` と `contents` の両方。`@yanqirenshi/table.wbs` の `supporter.cellDescription` は使わず、`supporter.valueOrEmpty` に、はじめの段落を渡す) table.wbs は変えていない。
- はじめの段落を取り出す関数 `firstParagraph` を、`manegers/wbsDescription.js` に置いた。(ただの関数) テストを足した。(`test/wbsDescription.test.mjs`)
- **利用側から見える違い**:
  - `description` が段落ごとの文字列の配列 (例: `["1 文目。", "2 文目。"]`) のときは、表のセルに、第 1 要素だけが出る。(0.12.1 までは、全部の要素が続けて出ていた)
  - 文字列のときは、これまでどおり、そのまま出る。空の配列・`description` が無いときは、空で出る。
  - `columns` を渡していない `WBSTable` の全部に効く。(`/wbs`・WBS のノードのページ (`FrameWbsNode`・`FrameWbsNodeTabs`)・各ページの「WBS」のタブ (`panels/Wbs.js`。市場・ビジネス・データ・画面・クラスなど 13 のページ)・設計のページの 4 つのタブ) `columns` を渡して列を決めているアプリの表は、変わらない。
  - WBS のノードのページの見出し (`HeadWbsPage`) は、この変更では変えていない。(見出しの出し方は、下の節。yanqirenshi/iHub#260)
  - データの形・設定の形は、変わらない。(スキーマは、これまでも「文字列、または段落ごとの文字列の配列」を許している)

### 変更 (WBS のノードのページの見出しで、配列の説明は、段落に分けて全部を出す。yanqirenshi/iHub#260)

- `components/parts/HeadWbsPage.js` の説明を、`description` が配列のときは、要素ごとに 1 つの段落 (tion の `S`。MUI の `Typography` の `<p>`) にして、上から順に、全部を出すようにした。2 つ目からの段落は、上に 8px (`sx={{ mt: 1 }}`) 空ける。
  - 段落の間の空きは、参照アプリで見て決めた。0px では、長い段落の折り返しと区別がつかない。16px では、見出しの名前と 1 つ目の段落の間より広くなり、見出しとしてのまとまりが弱くなる。
- 段落の一覧を作る関数 `descriptionParagraphs` を、`manegers/wbsDescription.js` に足した。(配列なら、文字列の要素のうち、空でない (空白だけでない) ものを順に返す。配列でなければ `null`) テストを足した。
- **利用側から見える違い**:
  - `description` が段落ごとの文字列の配列のときは、WBS のノードのページの見出しに、要素ごとの段落で、全部が出る。(0.12.1 までは、全部の要素が、区切り無しで 1 行に続けて出ていた)
  - 配列の中の空の文字列 (空白だけのものも)・文字列でない要素は、段落にしない。(空の行を作らない) 空の配列・全部が空の配列は、`description` が無いときと同じに出る。
  - 文字列のとき・`description` が無いときは、これまでどおり。(DOM も変わらない)
  - 見出しの寄せ (`FrameWbsNode`・`FrameWbsNodeTabs` の `headAlign`、`HeadWbsPage` の `align`) は、全部の段落に効く。
  - 表 (WBSTable) は、上の節のとおり、第 1 要素だけ。(表ははじめの段落、見出しは全部)
  - データの形・設定の形は、変わらない。

## 0.12.1 (2026-11)

### 変更 (艦橋の Overview の線を、破線・点線で描ける版を取り込む。yanqirenshi/iHub#252)

- `dependencies` の `@yanqirenshi/d3.unchi` を `^0.10.4`、`@yanqirenshi/model.unchi` を `^0.1.3` に上げた。(Foolsgolds/Assholes#275) 2 つの依存の範囲は、変わっていない。
- d3.unchi 0.10.4 は、線 (`data/overview/edges.json`) の `stroke.type` を読んで、`solid` (実線。既定)・`dashed` (破線。6px の線・4px のすき間)・`dotted` (点線。2px の線・3px のすき間) で描く。書かない・空・知らない文字は、実線。(実線の DOM は、0.10.3 と同じ) 両端の 12px は、破線・点線でも隠れる。マーカーは、線の種類によらず、実線の形で描かれる。線・すき間の長さは、データでは変えられない。
- model.unchi 0.1.3 は、線のインスペクタ (`fieldsOf`) に「線の種類」(`stroke.type`) を足した。`Overview.js` は `fieldsOf` をそのまま渡しているので、iHub のコードの変更は無い。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.12.1` にした。
- **利用側から見える違い**:
  - 艦橋の Overview の線を Ctrl + クリックすると、インスペクタに「線の種類 (solid / dashed / dotted)」の欄が出る。(文字で入れる欄。ノードの「枠線の種類」と同じ出方) `stroke.type` を書いていない線は、`solid` と出る。
  - 適用すると、その線の `stroke.type` だけが書き換わる。(`{ stroke: { type: 'dashed' } }` の patch。ほかの項目と、ほかの線は変わらない) 何も変えなければ、「適用」は押せず、データは書き換わらない。
  - **空にして適用すると、誤りになる。** (「線の種類は、solid / dashed / dotted のどれかで入力してください。」と図の上に出て、書かない。項目は消えない) 知らない文字のときも、同じ。
  - 破線・点線から実線に戻すときは、`solid` を入れる。そのときは、`"type": "solid"` がデータに書かれる。(項目は消えない。描かれ方は、書いていないときと同じ)
  - データにも、線の `stroke.type` を書ける。**いままで線の `stroke.type` に何か書いていたデータは、描かれ方が変わる。** (0.12.0 までは、無視されていた) 参照アプリと雛形のデータには、`stroke.type` を書いた線は無い。
  - 長さ 24px 以下の短い線は、破線・点線を指定しても、破線にならない。(両端の 12px を隠すと、見える区間が無いため)
  - 範囲が `^` なので、0.12.0 を新しく `npm install` したアプリにも、d3.unchi 0.10.4・model.unchi 0.1.3 が入る。(lock を持っているアプリは、0.12.1 に上げると、必ず入る)
  - データの形・設定の形は、変わらない。(データの移行は無い)

## 0.12.0 (2026-11)

### 追加 (ビジネスのページに、TM のデータを表で見るタブを足す。yanqirenshi/iHub#224)

- ビジネスのページ (`pages.Business`) の既定のタブに、`entities` (Entities)・`identifiers` (Identifiers)・`attributes` (Attributes)・`relationships` (Relationships) を、「TM」と「機能一覧」の間に、この順で足した。(`hooks/usePageTabs.js` の `TAB_DEFS.PAGE_BUSINESS`) 初めに開くタブは、これまでどおり `tm`。
- 4 つのタブは、`data/tm/` の `entities.json`・`identifiers.json`・`attributes.json`・`relationships.json` を、表 (MUI の `Table`) で出す。並びはファイルの順。(並べ替え・絞り込み・編集・削除は無い) 4 つのタブとも、表の上の右端のボタンで、レコードを 1 件足せる。(Entities は yanqirenshi/iHub#232、ほかの 3 つは #238。下の節)
  - Entities: ID・種別・名称・識別子・属性・説明。識別子・属性は、エンティティが持つ行の名前 (行に `name` があればそれ、無ければ参照しているマスタの名前)。
  - Identifiers・Attributes: ID・論理名・物理名・説明。名前が論理名と物理名の組なら、それぞれの列に出す。(片方しか無ければ、無い方は空) 名前が文字列なら、論理名の列に出し、物理名の列は空。(yanqirenshi/iHub#230)
  - Relationships: ID・種類・接続元のエンティティ・接続先のエンティティ・ラベル・サブセット (区分・区分コード)・説明。接続元・接続先は、エンティティの名前。
  - Entities・Relationships の名前は、文字列ならそのまま、論理名と物理名の組なら「論理名 (物理名)」。(同じなら 1 つ) 列の見出しは、TM のインスペクタ (model.tm の `fieldsOf` のラベル) に合わせた。
  - 指す先が見つからない (無い id の) ときは、id をそのまま出す。
  - レコードが無いとき (ファイルが空) は、表の代わりに、知らせを出す。(TM の 4 つのファイルは、スキーマに既定の値が無いので、ファイルが無いときは、これまでどおり API サーバーがデータを返さない)
  - 表がコンテンツエリアより長い・広いときは、表の中でスクロールする。見出しの行は、上に残る。
  - データは、API サーバーから読んだもの (`useCollections`)。TM タブのインスペクタで書き換えると、表も新しい値になる。
- パネル `panels.TmEntities`・`panels.TmIdentifiers`・`panels.TmAttributes`・`panels.TmRelationships` を足した。(`components/panels/tm/TmTables.js`。4 つで同じ表の部品を使う)
- 行の作り方 (名前の解決・論理名と物理名の分け方) は、`manegers/tmTables.js` にまとめ、テストを足した。(`test/tmTables.test.mjs`)
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.12.0` にした。
- **利用側から見える違い**:
  - ビジネスのページのタブが 4 つ増える。(Systemic Design / TM / **Entities / Identifiers / Attributes / Relationships** / 機能一覧 / WBS / Help)
  - 設定の `tabs.PAGE_BUSINESS` でタブを足しているアプリでは、足したタブは、これまでどおり末尾に並ぶ。新しい 4 つは、TM と機能一覧の間に入る。
  - 足したタブの code が、新しい 4 つのどれかと同じ (`entities` など) ときは、新しいタブの位置で、アプリのタブに差し替わる。(`mergeTabs` の重ね方。パネルも、設定の `panels.PAGE_BUSINESS` のものが使われる)
  - 新しいタブが要らないときは、`tabs.PAGE_BUSINESS` の `{ code: 'entities', hidden: true }` などで消せる。
  - データの形・設定の形は、変わらない。(データの移行は無い)

### 追加 (ビジネスのページの Entities のタブ: 「Entity の追加」。yanqirenshi/iHub#232)

- Entities のタブの表の上の右端に、「Entity の追加」ボタンを足した。(Entities のタブだけ。エンティティが無くて、知らせを出しているときも出す)
- ボタンを押すと、モーダル (MUI の `Dialog`) のフォームが出る。「作成」で、`POST /api/tm/entities` に、エンティティを 1 件足す。(id は、API サーバーが振る) 表と、TM のタブの図に、新しいエンティティが出る。
- フォームは、叩き台。(画面を見ながら、項目を足し引きする) モーダルは横に広く、左右に 2 つの枠が並ぶ。
  - 左の枠: エンティティのイメージ。フォームの入力から作るレコード 1 件を、d3.ter で描く。(TM のタブの図と同じ描き方。種別のバッジと色・名前・選んだ識別子・選んだ属性) 入力が変わるたびに描き直す。見るだけ。(枠の上の操作は止めている) 描いたあとの大きさを測って、枠の真ん中に収める。(大きくはしない) 論理名が空のあいだは、名前を、薄い色の斜体の「(論理名)」で描く。(d3.ter の既定の「????????」は出さない。イメージだけで、保存するレコードには入れない。yanqirenshi/iHub#240)
  - 右の枠: タブ「基本」「Identifiers」「Attributes」。
    - 基本: 種別 (model.tm の `ENTITY_TYPES`。既定は `RESOURCE`)・論理名 (必須)・物理名・説明。
    - Identifiers・Attributes: 中を左右に分ける。左は「選択した一覧」(選んだ順。行の「×」で外す)。右の上は「検索」、右の下は「全ての一覧」(マスタの全部をファイルの順で。選んだものは出さない。行を押すと、左の末尾に入る)。外したものは、右の、ファイルの順の位置に戻る。検索は、論理名・物理名・ID・説明のどれかに含むもので、右の一覧だけを絞り込む。(大文字と小文字は区別しない) 1 行には、論理名と、物理名・ID を出す。(説明は出さない) 検索に合うものが無いとき・全部を選び終えたとき・マスタが無いときは、知らせを出す。保存する `identifiers[]`・`attributes[]` の並びは、選んだ順。
  - タブを切り替えても、入力と選択と検索の文字は消えない。
  - タブ・項目の定義・初めの値・入力の確かめ・イメージに描くデータ・保存するレコードの作り方は、`manegers/tmEntityForm.js` にまとめた。(`ENTITY_FORM_TABS`・`ENTITY_FORM_FIELDS`・`previewEntityData`・`buildEntityRecord`。選ぶ一覧の並びと絞り込みは `masterItems`・`pickerLists`・`selectMaster`・`unselectMaster`。画面の部品 `components/panels/tm/AddTmEntity.js` は、タブと項目の定義を見てフォームを組み立てる) テストを足した。(`test/tmEntityForm.test.mjs`)
  - d3.ter の部品 (`D3Ter`) は、初めに描いた SVG にだけ Rectum をつなぐので、イメージを描き直すときは、部品ごと作り直している。(`key`。d3.ter 0.4.7 のままで作れた。d3.ter の側に足すものは無い)
- 保存するレコード:
  - `name`: 物理名が空なら、論理名の文字列。物理名があれば、`{ logical, physical }` の組。
  - `description`: 空なら、書かない。
  - `identifiers[]`・`attributes[]`: 選んだマスタの行。行の `id` は、全部のエンティティの行 (識別子と属性の両方) を通して、数の id の最大 + 1 から順に振る。(model.tm の `check` の決まり。行が 1 つも無ければ 1 から)
  - `position`: いまあるエンティティの `position.x` の最大 + 400、`position.y` の最小。(重ならないように、右に置く。エンティティが無ければ `{ x: 0, y: 0 }`) TM のタブの図で、ドラッグして動かせる。
  - `size`: `{ w: 0, h: 0 }`。(中身に合わせる)
- 論理名が空のまま「作成」を押すと、基本のタブに切り替えて、その項目に誤りを出し、保存しない。保存できなかったとき (API サーバーの検査の誤りなど) は、閉じずに、誤りの文を出す。保存の間は、「作成」を押せない。
- 「キャンセル」・モーダルの外のクリック・Esc で、何も保存せずに閉じる。開き直したときは、入力は初めの値に戻る。
- 識別子・属性のマスタが 1 件も無いときは、そのタブに、マスタが無いことの知らせを出す。
- モーダルは、画面の中央に置く。モーダルを開いている間は、サイドメニューも、モーダルの背景 (暗い幕) の下になり、押せない。(yanqirenshi/iHub#240。下の節)
- 左右の枠の高さは 888px。高さ 1080px の画面 (1920x1080) では、モーダルの中にスクロールが出ない。(枠の下の余白を 8px に詰めた。yanqirenshi/iHub#240) 画面が低いとき (768px など) は、題とボタンを出したまま、その間がスクロールする。

### 追加 (ビジネスのページの Identifiers・Attributes・Relationships のタブ: 「〜 の追加」。yanqirenshi/iHub#238・#240)

- Identifiers・Attributes・Relationships のタブの表の上の右端に、「Identifier の追加」「Attribute の追加」「Relationship の追加」ボタンを足した。(#238) 押すと、モーダルのフォームが出る。「作成」で、`POST /api/tm/identifiers`・`/api/tm/attributes`・`/api/tm/relationships` に、レコードを 1 件足す。(id は、API サーバーが振る)
  - ボタンとモーダルの題は、「Entity の追加」とそろえて、「〜 の追加」。(#240)
  - パネルは `components/panels/tm/AddTmMaster.js` (識別子・属性で共通)・`AddTmRelationship.js`。
- Identifier・Attribute のフォーム: 論理名 (必須)・物理名・データ型・長さ・小数部の桁数・説明。
- Relationship のフォーム: 接続元と接続先のエンティティ (必須)・それぞれのカーディナリティ (1・多)・オプショナリティ (任意・必須)・種類・ラベル・サブセットの区分 (`same`・`different`) と区分コード・説明。エンティティが無いときは、知らせを出し、「作成」を押せない。
- 保存するレコードは、`manegers/tmAddForms.js` の `buildMasterRecord`・`buildRelationshipRecord` が作る。(#240。フォームの項目と動きは、#238 のまま) テストを足した。(`test/tmAddForms.test.mjs`)
  - `name`: 物理名が空なら、論理名の文字列。物理名があれば、`{ logical, physical }` の組。
  - 空の項目 (説明・種類・ラベルなど) は、書かない。
  - `data_type`: 型・長さ・小数部の桁数のうち、入れたものだけ。(長さ・小数部の桁数は数) 1 つも無ければ、書かない。(データ型の説明は、フォームに無い。TM タブのインスペクタで入れる)
  - 結線の両端: `entity`、選んだときだけ `cardinality`・`optionality` (数)、接続位置 `position`。
  - `subset`: 区分を選んだときだけ、`{ kind, code }`。
- **結線の接続位置 (`from.position`・`to.position`) を保存する。** (#240) 接続元と接続先のエンティティの位置から、向かい合う向きを決める。(`facingPositions`)
  - 上下左右の 4 つのうち、相手に近い向き。(横のずれと縦のずれの、大きい方。同じなら横) 接続先が右なら 270 (右) → 90 (左)、左なら 90 → 270、下なら 0 (下) → 180 (上)、上なら 180 → 0。
  - 比べるのは、エンティティの中心。(大きさが 0 (中身に合わせる) のときは、左上の位置)
  - 接続元と接続先が同じエンティティ (再帰) のときは、340 → 20。(箱の下に U 字のループが下がる。d3.ter の README の例と同じ)
  - 位置がわからない・同じ位置のときは、270 → 90。
  - フォームに、接続位置の欄は無い。TM のタブのインスペクタで変えられる。
- モーダルを開いている間は、サイドメニューも、モーダルの背景の下になり、押せない。(#240。4 つの「〜 の追加」のモーダルで共通)
  - サイドメニュー (`@yanqirenshi/menubook`) は z-index 8888887 で、MUI の既定のモーダル (1300) より手前に出ていた。モーダルの側の重なりの順を 8888889 に上げた。(`components/panels/tm/tmDialog.js` の `TM_DIALOG_Z_INDEX`) サイドメニューの側は変えていないので、ほかのページの重なりは、そのまま。
  - 「Entity の追加」の種別の選択肢 (MUI の `Menu`) も、モーダルより手前に出す。(8888890)
  - これで、「Entity の追加」のモーダルの左端をサイドメニューの右から始める回り道は、要らなくなったので、外した。(モーダルは、画面の中央)
- **利用側から見える違い**:
  - Identifiers・Attributes・Relationships のタブに、追加のボタンが出る。要らないときは、これまでどおり、設定の `panels.PAGE_BUSINESS` で、そのタブのパネルを差し替える。
  - 「〜 の追加」のモーダルを開いている間、サイドメニューが暗くなり、押せない。
  - データの形・設定の形は、変わらない。

### 追加 (タブだけのドックの丸 `useDockOperator`。艦橋の Overview のタブ: 「ノードの追加」。yanqirenshi/iHub#242)

- タブ (やページ) の部品が、表示されている間だけ、ドックの右端に丸を足せるフック `useDockOperator` を足して、公開した。(`components/assemblies/frames/dockOperators.js`)
  - 部品が表示されたときに丸を足し、消えたとき (タブ・ページを離れたとき) に丸を消す。丸の数が変わると、ドックは、丸を画面の中央にそろえて並べ直す。(Redux の `operators.initialized` を偽にして、`@yanqirenshi/manipulater` 0.1.0 に、位置を計算し直させる)
  - 丸を押したときの吹き出しは、足した部品が描く。(設定の `operators.Leafs` には回さない) アイコンも、ihub.core が描く。(設定の `operators.labels.withIcons` が知らない code でも出る)
  - 足した丸の code には `ihub.core:` を付ける。(アプリの丸の code と重ならない) 吹き出しを出したまま部品が消えたときは、選択も外す。
  - Redux の operators に、操作 `dockOperatorAdded`・`dockOperatorRemoved`・`dockOperatorClosed` を足した。(`redux/slices/operatorsSlice.js`。state の作り直し方は `manegers/dockOperators.js`。テストは `test/dockOperators.test.mjs`)
- 艦橋の Overview のタブ (`/?tab=overview`) を開いている間だけ、ドックの右端に「要素の追加」の丸 (MUI の `Add` のアイコン) を出す。押すと、吹き出しの中に、ノードの登録フォーム「ノードの追加」(叩き台) が出る。(見た目は、GitHub の丸の吹き出し `ProjectItemForm` に近づけた。ユーザーの補正で、モーダルはやめた)
  - 項目は、名称 (必須)・幅 (既定 160)・高さ (既定 80)・背景色・枠線の色。項目の名前は、Overview のインスペクタ (model.unchi の `fieldsOf`) に合わせた。
  - 「作成」で、`POST /api/overview/nodes` に、最上位のノードを 1 件足す。(id は API サーバーが振る) 名前は箱の中央。空の色は書かない。幅・高さが空なら、既定の大きさ。
  - 置く所は、いまある最上位のノードの右端 (子のノードで広がった幅を含む) の最大 + 60、y の最小。(ノードが無ければ `{ x: 0, y: 0 }`)
  - 足せたら、フォームを初めの値に戻し、足したことを短い知らせで出す。吹き出しは開いたまま。(続けて足せる) 吹き出しは、丸をもう一度押すと閉じる。(「キャンセル」は無い) 開き直すと、入力は初めの値に戻る。
  - 画面の高さが足りないときは、吹き出しを低くし、項目の所をスクロールさせる。(「作成」のボタンは、いつも見える)
  - 名称が空なら、誤りを出して、保存しない。保存できなかったときは、誤りの文を、吹き出しの中に出す。
  - 足したあとは、図を作り直す。図の見ている位置と拡大の度合いは変えない。(足したノードが見えない所にあっても、図は動かさない)
  - 項目と、保存するレコードの作り方は、`manegers/overviewNodeForm.js` にまとめ、テストを足した。(`test/overviewNodeForm.test.mjs`) 吹き出しは `components/panels/bridge/components/AddOverviewNode.js`。
- **利用側から見える違い**:
  - 艦橋の Overview のタブを開いている間だけ、ドックの丸が 4 つになる。(いまの 3 つが少し左に寄る)
  - 設定の `operators` (丸の一覧・`Leafs`・`labels`) の形は、変わらない。

### 追加 (艦橋の Overview のタブ: 「ノードの追加」の項目を足す。yanqirenshi/iHub#244)

- ドックの吹き出しの中の「ノードの追加」のフォームに、項目を 10 個足した。(全部で 15 個)
  - 背景: 背景の不透明度 (`background.opacity`。0〜1。1 で不透明。yanqirenshi/iHub#246 で「背景の透明度」から直した)
  - 枠線: 枠線の種類 (`border.type`。実線・破線・点線)・枠線の太さ (`border.width`)・角の丸み (`border.r`。0 以上)・影 (`shadow`。「なし」のときだけ `false` を書く)
  - 文字: 文字の大きさ (`label.font.size`)・文字の色 (`label.font.color`)・文字の太さ (`label.font.weight`。標準・太字)
  - そのほか: 説明 (`description`。複数行)・リンク (`link.url`。`http://`・`https://` で始まる URL か、`/` で始まるパス)
- 見出しと名称は、いつも上に出す。ほかは、名称の下の、まとまりごとのタブ (基本・背景・枠線・文字・そのほか。初めは「基本」) に分ける。(ユーザーの補正で、見出しを並べる形から、タブにした) タブを切り替えても、値は消えない。「作成」で誤りがあれば、誤りのある項目のタブに切り替える。足せたら、「基本」に戻る。吹き出しの幅を 444px から 520px に、高さの上限を 300px から 460px に広げた。(高さは、タブを切り替えても変わらない。足りないときは、タブの中身がスクロールし、「作成」はいつも見える)
- 入れなかった項目 (選ぶ項目の「指定なし」も) は、レコードに書かない。(d3.unchi の既定で描かれる) 名称だけを入れたときのレコードは、これまでと同じ。ただし、文字 (大きさ・色・太さ) は、どれか 1 つでも入れたら、`label.font` に 3 つとも書く。(入れなかったものは、大きさ 16・色 `#333333`・太さ `normal`。`label.font` を一部だけ書くと、書いていない文字の色が白になるため)
- 入力の確かめは、フォームの側で行う。(API サーバーのスキーマは、これらの項目を確かめない) 色は、ブラウザの `CSS.supports('color', 値)` で確かめる。(Overview のインスペクタと同じ判定)
- 項目の定義・確かめ・レコードの作り方は `manegers/overviewNodeForm.js` に足し、テストを足した。(`test/overviewNodeForm.test.mjs`)
- **利用側から見える違い**: これまでの背景色・枠線の色も、色でない文字を入れると、誤りが出て、保存しないようになった。(0.12.0 の #242 では、確かめずに保存していた)

### 変更 (TM・ER のデータ型 (`data_type`)・Null 制約 (`not_null`) の版を取り込む。yanqirenshi/iHub#234)

- 依存の版を上げた。
  - `@yanqirenshi/model.core`: `^0.1.1` (データ型の形をそろえる `normalizeDataType` が入った版)
  - `@yanqirenshi/model.tm`: `^0.1.3`
  - `@yanqirenshi/d3.ter`: `^0.4.8`
  - `@yanqirenshi/model.er`: `^0.2.2`
  - `@yanqirenshi/d3.er`: `^0.6.7`
- TM・ER 図のインスペクタで、識別子・属性のマスタに、項目が 4 つ増える。(データ型・長さ・小数部の桁数・データ型の説明。model.tm・model.er の `fieldsOf` が出すものを、そのまま出す)
  - 入れて適用すると、マスタの `data_type` (`{ type, length, scale, description }`) に保存する。4 つとも空に戻して適用すると、`data_type` ごと消える。1 つだけ空にすると、その項目だけが消える。
  - ER 図の、文字列の `data_type` (`"varchar"` など。これまでの形) を持つマスタは、何も変えずに適用しても、書き換えない。長さなどを入れて適用すると、`{ type: "varchar", length: 20 }` のような組の形で保存する。(型の名前は残る)
  - データ型の説明の行の前後の空白は、そのまま保存する。(model.tm・model.er の決まり)
- ビジネスのページの Identifiers・Attributes のタブの表に、「データ型」の列を足した。(物理名と説明の間) `data_type` を、`decimal(10, 2)`・`varchar(20)`・`date` のように出す。(型の名前・長さ・小数部の桁数。データ型の説明は出さない) 長さが無く、小数部の桁数だけがあるときは、`decimal(?, 2)` のように出す。`data_type` が無いときは、空。文字列の `data_type` は、そのまま出す。
  - 出し方は、`manegers/tmTables.js` の `dataTypeText` にまとめ、テストを足した。(`test/tmTables.test.mjs`)
- TM・ER の図の見た目は、変わらない。(`data_type`・`not_null` は、図には描かない)
- **利用側から見える違い**:
  - TM・ER 図のインスペクタで、識別子・属性のマスタの項目が 4 つ増える。(データ型・長さ・小数部の桁数・データ型の説明)
  - Identifiers・Attributes のタブの列が 1 つ増える。(ID・論理名・物理名・**データ型**・説明)
  - データの形が増える。マスタ (`data/tm/`・`data/er/` の identifiers・attributes) の `data_type` と、エンティティの属性の行 (`attributes[]`) の `not_null` (真偽値。`true` で NOT NULL)。どちらも書かなくてよい。
  - いまのデータは、そのまま読める。(データの移行は無い) ER の文字列の `data_type` も、これまでどおり使える。
  - `not_null` は、この節の版では、画面からは書き換えられなかった。(yanqirenshi/iHub#246 で、エンティティのインスペクタで書き換えられるようにした。下の節)

### 変更 (インスペクタの項目を足した版を取り込む。Overview のノードの 8 項目・エンティティの属性の NOT NULL。yanqirenshi/iHub#246)

- 依存の版を上げた。
  - `@yanqirenshi/model.unchi`: `^0.1.2` (Foolsgolds/Assholes#269)
  - `@yanqirenshi/model.core`: `^0.1.2` (Foolsgolds/Assholes#267)
  - `@yanqirenshi/model.tm`: `^0.1.4` (同)
  - `@yanqirenshi/model.er`: `^0.2.3` (同)
- 艦橋の Overview のノードのインスペクタに、項目が 8 つ増える。(文字の大きさ・文字の色・文字の太さ・角の丸み・影・背景の不透明度・説明・リンク。model.unchi の `fieldsOf` が出すものを、そのまま出す。iHub のコードの直しは無い)
  - 「ノードの追加」のフォーム (#244) が保存する所と、同じ項目。フォームで作ったノードを開くと、入れた値が、同じ名前の欄に出る。
  - 影は `true` / `false`、文字の太さは `normal` / `bold` を、文字で入れる。説明とリンクは、空にして適用すると消える。(patch は `{ description: null }`・`{ link: { url: null } }`。リンクは、`link` が空の `{}` で残る。図には「link」は出ない)
- 「ノードの追加」のフォームのラベル「背景の透明度」を、インスペクタと同じ「背景の不透明度」に直した。(`opacity` は 1 で不透明なので、「透明度」だと、値の向きが逆に読める) 保存する所と、書ける値は、変えていない。ほかの 14 個のラベルは、インスペクタと同じだった。(インスペクタの「背景の不透明度」には、「(0〜1。1 で不透明)」の添え書きが付く)
  - テストを、15 個すべてがインスペクタにあり、ラベルが同じ (末尾の括弧の添え書きを除く) ことを確かめる形にした。(`test/overviewNodeForm.test.mjs`)
- TM・ER 図のエンティティのインスペクタに、属性の行ごとに「NOT NULL: 属性の名前」の欄が出る。(model.tm・model.er の `fieldsOf` が出すものを、そのまま出す)
  - 欄の名前に属性のマスタの名前を出すため、`TM.js`・`ER.js` で、`fieldsOf` の 3 つ目の引数に、属性のマスタの一覧 (`{ attributes }`) を渡すようにした。(渡さないと、属性の id が出る)
  - 値は `true` (NOT NULL) か `false` (Null を許す)。空にして適用すると、その行の `not_null` のキーを消す。(「制約なし」)
  - 適用すると、PATCH の patch に、`attributes` の配列が丸ごと入る。API サーバーは、配列を丸ごと入れ替える。(ihub.srv は、これまでどおり。テストを足した) その属性の行の `not_null` だけが変わり、ほかの行と項目 (識別子の行・位置など) は変わらない。
  - いまのデータ (`not_null` を持たない ER のデータなど) は、そのまま読める。
- **利用側から見える違い**:
  - 艦橋の Overview のノードのインスペクタの項目が 8 つ増える。
  - TM・ER 図のエンティティのインスペクタに、属性の数だけ「NOT NULL: 属性の名前」の欄が増える。(エンティティの項目の最後)
  - 「ノードの追加」のフォームのラベルが、「背景の透明度」から「背景の不透明度」に変わる。

### 修正 (雛形のデータ: 艦橋の Overview の「iHub」の文字が白で見えない。yanqirenshi/iHub#248)

- 雛形のデータ (`examples/data/overview/nodes.json`) の「iHub」のノードの `label.font` に、色 (`"color": "#333333"`) を足した。(`label.font` を色なしで書くと、d3.unchi で文字が白になり、見えなかった)

### 追加 (FrameWbsNode・FrameWbsNodeTabs: WBS の表の表示/非表示。yanqirenshi/iHub#176)

- WBS のノードのページの枠 `FrameWbsNode`・`FrameWbsNodeTabs` に、props `showWbsTable` を足した。`false` のとき、ノードから下の WBS の表 (`WBSTable`) を出さない。省略したとき (既定は `true`) は、0.11.x までと同じく出す。
  - `FrameWbsNode` では、消えるのは WBS の表だけで、子のノードを追加するフォーム (`AddWbsNode`) は、そのまま出る。

### 追加・変更 (FrameWbsNode・FrameWbsNodeTabs: 見出しの寄せ。yanqirenshi/iHub#176)

- `FrameWbsNode`・`FrameWbsNodeTabs` に、props `headAlign` を足した。見出し (ノードの種類・名前・説明) を、`'left'` (左寄せ)・`'center'` (中央寄せ)・`'right'` (右寄せ) から選べる。
- **2 つの枠の見出しの既定を、中央寄せに変えた。** 0.11.x までは左寄せだった。左寄せのままにするときは、`headAlign="left"` を付ける。(`'left'`・`'center'`・`'right'` 以外の値のときも、中央寄せ)
- 見出しを描く `HeadWbsPage` に、props `align` を足した。`HeadWbsPage` だけを使うときの既定は、0.11.x までと同じく左寄せ。(`'left'`・`'center'`・`'right'` 以外の値のときも、左寄せ)
- 寄せの値を決める処理 (`headAlignOf`) は、`HeadWbsPage` と 2 つの枠で共通に使う。(公開はしていない)
- `headAlign` は、見出しにだけ効く。タブの並びの寄せ (`centered`。0.5.0 以降)・`children`・WBS の表は、変わらない。
- **利用側から見える違い**:
  - `FrameWbsNode`・`FrameWbsNodeTabs` で描く WBS のノードのページの見出しが、**左寄せから中央寄せに変わる。**(専用のページが無いノードを描く雛形の `src/wbs/NotFoundWbsNodeComponent.js` も、`FrameWbsNode` を使っている) 左寄せのままにするページには、`headAlign="left"` を付ける。
  - `showWbsTable`・`headAlign` (と `HeadWbsPage` の `align`) を、props で渡せるようになった。渡さなければ、WBS の表は 0.11.x までと同じく出る。
  - `HeadWbsPage` だけを使っているページの見出しは、変わらない。(左寄せのまま)

## 0.11.0 (2026-11)

### 変更 (インスペクタを開く操作を、右クリックから Ctrl + クリック (Mac は ⌘ + クリック) に変える。yanqirenshi/iHub#222)

- 7 つの図 (ER 図・TM・クラス図・画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule) で、d3.* に `contextmenu` のコールバックを渡すのをやめ、`click` のコールバックで、Ctrl か ⌘ を押しているときだけ、インスペクタを開くようにした。
  - 判定は `manegers/inspectClick.js` の 1 か所にまとめた。d3.* の `click` の最後の引数 (DOM の MouseEvent) の `ctrlKey || metaKey` が真のときだけ開き、開くと決めたときに `event.preventDefault()` を呼ぶ。(リンクを持つ要素で、ブラウザがリンクを開くのを止めるため)
  - 開くもの: ER 図はテーブルの見出し・カラム。TM はエンティティの見出し・識別子の行・属性の行・結線 (線とラベル)。クラス図は箱・関係の線。システム構成図・画面遷移図・Overview はノード・線。Schedule は矢羽根・WBS の箱・プロジェクトの箱・マイルストーン。
  - Schedule の矢羽根の `click` は、Ctrl・⌘ があればインスペクタ (行き先へは移らない)、無ければ、これまでどおり行き先へ移る。
- `inspectClick(open, otherwise)`・`isInspectClick(event)` を公開した。(`import { inspectClick } from '@yanqirenshi/ihub.core'`。`manegers` からも引ける)
- 判定の関数のテストを足した。(`test/inspectClick.test.mjs`)
- `dependencies` を上げた。(`click` に `event` が渡る版。Foolsgolds/Assholes#253・#254・#257)
  - `@yanqirenshi/d3.er`: `^0.6.2` → `^0.6.6`
  - `@yanqirenshi/d3.ter`: `^0.4.3` → `^0.4.7`
  - `@yanqirenshi/d3.deployment`: `^0.11.1` → `^0.11.5`
  - `@yanqirenshi/d3.sitemap`: `^0.9.1` → `^0.9.4`
  - `@yanqirenshi/d3.unchi`: `^0.10.0` → `^0.10.3`
  - d3.classes (`^0.14.1`)・d3.yabane (`^0.9.0`) は、もとから `click` に `event` が渡るので、上げていない。model.* も、上げていない。
- 間の版で変わったこと (利用側から見える違いは、下の 3 つだけ):
  - 5 つとも: `click` のコールバックの最後の引数に、DOM の MouseEvent が渡る。(Foolsgolds/Assholes#253)
  - d3.ter 0.4.7: 結線の、クリックが届く範囲にポインタが入ると、線の色が変わる。(`relationship.click` を渡したときだけ。左ボタンを押している間は変わらない。Foolsgolds/Assholes#254) iHub は、色を d3.ter の既定 (`#1a73e8`) のまま使う。(設定は足していない)
  - d3.deployment 0.11.5・d3.sitemap 0.9.4・d3.unchi 0.10.3: リンクの部分 (ノードに添えたリンクのアイコンなど) の上でも、Ctrl・⌘ + クリックなら `click` のコールバックを呼ぶ。(修飾キーの無いクリックは、これまでどおりリンクを開く。Foolsgolds/Assholes#257)
  - そのほか (コメントの直し・既定の export のコンポーネントを名前つきでも出す・型の定義・`@babel/preset-react` を d3.er の依存から外す) は、動きを変えない。iHub のコードの直しは要らなかった。
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.11.0` にした。
- **利用側から見える違い**:
  - 図の要素の**右クリックでは、インスペクタが開かなくなった。**ブラウザの普通のメニューが出る。
  - インスペクタは、**Ctrl + クリック (Mac は ⌘ + クリック)** で開く。(Mac の Ctrl + クリックは、OS が右クリックとして扱うので、使えない)
  - **TM の結線 (線・ラベル) と、クラス図の関係の線は、クリックだけでは開かなくなった。**Ctrl + クリックで開く。
  - Schedule の矢羽根は、修飾キーの無いクリックでは、これまでどおり行き先へ移る。Ctrl + クリックでは、行き先へは移らず、インスペクタが開く。
  - 画面遷移図などのリンクのアイコンを Ctrl + クリックすると、インスペクタが開き、リンクは開かない。修飾キーの無いクリックでは、これまでどおりリンクが開く。
  - TM の結線は、ポインタが近づくと、線の色が変わる。
  - データの形・設定の形は、変わらない。(データの移行は無い)
- **制限**:
  - ⌘ + クリックは、押している間に 1px でも動くと、クリックにならず、ドラッグかパンになる。(修飾キーの無いクリックと同じ。Ctrl では起きない)
  - 触って操作する端末 (修飾キーの無い端末) では、インスペクタを開けない。
  - Mac の実機では、確かめていない。(`metaKey` のクリックのイベントを送って確かめた)

### 追加 (雛形のアプリに `src/manegers/` を入れる。yanqirenshi/iHub#175)

- 雛形のアプリ (`examples/app/`。`ihub-srv init --app` がコピーする) に、自分で作るデータのマネージャを置くフォルダ `src/manegers/` を入れた。中身は `README.md` だけ。(自分で作る部品を置く `src/components/` (0.6.1 から) と同じ扱い)
  - 雛形にコピーするものの一覧 (`scripts/copy-assets.mjs` の `REF_SRC`) に、`manegers` を足した。参照アプリにも、`src/manegers/README.md` を足した。
  - 0.10.x までの `init --app` で作ったアプリには、このフォルダは無い。自分でデータのマネージャを作るときに、作る。(無くても、動きは変わらない)

## 0.10.1 (2026-11)

### 修正 (TM の結線のラベルをクリックしても、インスペクタが開かない。yanqirenshi/iHub#218)

- `dependencies` の `@yanqirenshi/d3.ter` を `^0.4.3` に上げた。(範囲は、0.10.0 のままでも 0.4.3 を受けられる。下限を上げたのは、lock を持っているアプリが ihub.core を上げたときに、直った版が必ず入るようにするため。0.9.2 と同じ)
- d3.ter 0.4.3 は、結線のラベルのクリックも、結線のクリック (`callbacks.relationship.click`) として知らせるようになった。(Foolsgolds/Assholes#213) d3.ter 0.4.3 から、npm のパッケージにテストと開発用のファイルが入らなくなった。(Foolsgolds/Assholes#212。動きは同じ)
- iHub のコードの変更は無い。(`TM.js` は、`callbacks.relationship.click` を受けているだけ)
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.10.1` にした。
- **利用側から見える違い**:
  - TM の結線のラベルの文字の上をクリックすると、結線がインスペクタに開く。(0.10.0 までは、ラベルの上では開かず、線の上か、線の近くをクリックする必要があった)
  - 線の上・線の近く (線から約 4.5px) のクリックは、変わらない。
  - データの形・設定の形は、変わらない。(データの移行は無い)

## 0.10.0 (2026-11)

### 追加 (艦橋の Schedule タブ: マイルストーンを △ で描く。yanqirenshi/iHub#216)

- `dependencies` の `@yanqirenshi/d3.yabane` を `^0.9.0` に、`@yanqirenshi/model.yabane` を `^0.2.0` に上げた。
- `master_schedule/milestones` (`data/master_schedule/milestones.json`。`{ id, name, date, parent か project, description?, background?, stroke?, font? }`) を読み、WBS かプロジェクトの行の中の、`date` の位置に、△ と名前を描く。(d3.yabane 0.9.0 の `milestones`) 矢羽根やほかのマイルストーンと横に重なるものは、d3.yabane が下の段へ積む。
- 置く行の決め方は、ワークパッケージと同じ。(`parent` があれば `parent` の WBS だけを見る。無ければ `project` のプロジェクト) `date` が実在しない日・置く行が見つからないものは、描かない。(`ihub-srv check` が知らせる誤り)
- 表示する期間に、マイルストーンの日付を入れる。(これまでは、ワークパッケージの一番早い `from` と一番遅い `to` だけから決めていた) ワークパッケージの期間の外のマイルストーンも、描かれる。
- ワークパッケージが 1 つも無くても、描けるマイルストーンがあれば、図を描く。(知らせ「予定がありません。」は、どちらも無いとき)
- △ は、押しても何もしない。(行き先は持たない) 右クリックで、インスペクタを出す。(d3.yabane 0.9.0 の `events.milestone.contextmenu`) 項目は model.yabane の `fieldsOf` で、名称・ID (読むだけ)・親の WBS・親のプロジェクト (読むだけ)・日付・背景色・枠線の色・枠線の太さ・枠線の種類・文字の大きさ・文字の色。並び順 (`order`) は、ほかと同じく出さない。
- 保存は、ほかと同じ。(変えた項目だけを `PATCH /api/master_schedule/milestones/{id}` で保存する) 日付に実在しない日を入れたときは、インスペクタが誤りを出して、保存しない。
- `manegers/schedule.js`: `SCHEDULE_COLLECTIONS` に `master_schedule/milestones` を足した。`buildScheduleData` は `milestones` を返し、`count` (図を描くかの判定) にマイルストーンを数え、`first`・`last` にマイルストーンの日付を入れる。
- `buildScheduleData` のテストを足した。(`npm test -w @yanqirenshi/ihub.core`。ihub.core の初めてのテスト。node の `node:test` で、`src/manegers/schedule.js` をそのまま読む)
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.10.0` にした。
- **利用側から見える違い**:
  - `milestones.json` が無いアプリでは、0.9.2 と同じに描く。(データの移行は無い)
  - `milestones.json` を書くと、△ が出る。マイルストーンの日付がワークパッケージの期間の外にあると、表示する期間が広がる。
  - 設定の形は、変わらない。

## 0.9.2 (2026-11)

### 修正 (クラス図の関係の線・TM の結線の当たりが、縮小すると狭くなる。yanqirenshi/iHub#212)

- `dependencies` の `@yanqirenshi/d3.classes` を `^0.14.1` に、`@yanqirenshi/d3.ter` を `^0.4.2` に上げた。(範囲は、0.9.1 のままでも、この 2 つを受けられる。下限を上げたのは、lock を持っているアプリが ihub.core を上げたときに、直った版が必ず入るようにするため)
- 2 つとも、線に重ねる透明な当たりの線を、`vector-effect: non-scaling-stroke` で描くようになった。(Foolsgolds/Assholes#209) 当たりの太さが、図の拡大率ではなく、画面の px で決まる。
- iHub のコードの変更は無い。(当たりの太さ `style().relationship.hit.width` を設定しているところは無い)
- 雛形の `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.9.2` にした。
- **利用側から見える違い**:
  - クラス図の関係の線と、TM の結線の当たりが、拡大率に関わらず、線から約 4.5px になった。(0.9.1 は、図と一緒に拡大・縮小して、100% で約 4.5px、50% で約 2px、25% で約 1px だった。100% の約 4.5px は、0.9.1 の項目と README で「約 4px」と書いたものと同じ当たり)
  - 100% のときの動きは、変わらない。
  - 100% より拡大したときは、当たりが 0.9.1 より狭くなる。(200% のとき、画面の上で、約 9px から約 4.5px に)
  - データの形・設定の形は、変わらない。(データの移行は無い)

## 0.9.1 (2026-11)

### 修正 (雛形のアプリの package.json の iHub の版。yanqirenshi/iHub#207)

- `examples/app/package.template.json` の `@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` を、`^0.6.0` から `^0.9.1` にした。(`ihub-srv init --app` は、0.9.1 から、この版ではなく、動かしている版を書く。雛形の版は、パッケージの版とそろっていることを、`@yanqirenshi/ihub.srv` のテストで確かめる)
- 画面の部品の変更は無い。

### 変更 (クラス図: 図の知識を `@yanqirenshi/model.classes` に、操作の受け取りを d3.classes のコールバックに替える。yanqirenshi/iHub#206)

- `dependencies` の `@yanqirenshi/d3.classes` を `^0.14.0` に上げ、`@yanqirenshi/model.classes` `^0.1.0` を足した。
- インスペクタの項目・入力の検証・patch への変換 (`withDefaults`・`fieldsOf`・`titleOf`・`applyPatch`・`movePatch`) は、`manegers/classes.js` から model.classes に移った。(iHub のコードを移したもので、項目・文言・保存する patch は変わらない) `manegers/classes.js` に残るのは、iHub 固有のもの (`CLASSES_COLLECTIONS`・`buildClassesData`・設定によるヘッダーの色 `headerOf`) だけ。
- 箱のドラッグの終わり・箱の右クリック・関係の線のクリックと右クリックは、DOM のリスナーで拾うのをやめ、d3.classes 0.14.0 のコールバック (`callbacks.class.dragend`・`callbacks.class.contextmenu`・`callbacks.relationship.click`・`callbacks.relationship.contextmenu`) で受ける。
- 動かした位置は、移動量 (`dragend` の `{ dx, dy }`) を、id で引いた保存済みのレコードの位置に足して保存する。(d3.classes 0.14.0 は、入力の `position` を書き換えない) 動かさずに離したとき (クリック) は、これまでどおり保存しない。
- クラス・属性・メソッドの名前は、文字列でも組でも、そのまま d3.classes に渡す。(d3.classes 0.14.0 が両方を受ける)
- **利用側から見える違い**:
  - 関係の線は、クリックでも右クリックでも開ける。(右クリックは 0.9.0 でも開けた。線の右クリックでブラウザのメニューが出ないのも、0.9.0 と同じ)
  - 関係の線の当たりが、線から 6px 以内から、約 4px 以内 (d3.classes が重ねる、透明な 9px の線) になった。これまでの 6px は画面の上の距離だったが、新しい当たりは図と一緒に拡大・縮小する。(拡大が 100% のとき約 4px、縮小して 58% のときは約 2.5px)
  - データの形・設定の形は、変わらない。(データの移行は無い)

## 0.9.0 (2026-11)

### 追加 (艦橋の Schedule タブ: 右クリックで、インスペクタを出して書き換える。yanqirenshi/iHub#204)

- `dependencies` の `@yanqirenshi/d3.yabane` を `^0.8.0` に上げ、`@yanqirenshi/model.yabane` `^0.1.1` を足した。
- 矢羽根 (ワークパッケージ)・WBS の箱・プロジェクトの箱を右クリックすると、コンテンツエリアの右端に、インスペクタ (colonoscope の `ModelInspector`) を出す。(d3.yabane 0.8.0 の `events.reaf.contextmenu`・`events.branch.contextmenu`・`events.project.contextmenu`。ブラウザのメニューは出ない。図の何も無いところでは、これまでどおりブラウザのメニューが出る)
- 作りは、Overview タブと同じ。編集できる項目・検証・patch への変換・d3.yabane の既定の見た目は、model.yabane (`fieldsOf`・`applyPatch`・`withDefaults`・`titleOf`) が決める。iHub は、model が返す `{ collection, id, patch }` を `PATCH /api/master_schedule/{collection}/{id}` で保存するだけ。
- 出す項目: 名称・ID (読むだけ)・背景色・枠線の色・枠線の太さ・枠線の種類・文字の大きさ・文字の色。WBS とワークパッケージは、親の WBS・親のプロジェクト (読むだけ)。ワークパッケージは、予定の開始日・終了日。並び順 (`order`) は出さない。(iHub は、プロジェクトと WBS を、ファイルの配列の順で並べる)
- インスペクタに出すレコードは、読み込んだデータ (`master_schedule/projects`・`wbs`・`workpackages`) から id で引く。(d3.yabane に渡したデータは、名前を省略したり、親を付け替えたりしているので、使わない)
- 「適用」で、変えた項目だけを保存し、図を作り直す。位置・拡大・サイクル・1 目盛りの幅は、変えない。(位置をまだ覚えていないときは、今の位置を覚えてから作り直す) 名前を変えたときは、名前の列の幅も、新しい名前に合う。
- 入力の誤り (終了日が開始日より前・日付でない・色でない など) と、保存の失敗は、図の上に知らせる。(保存しない)
- インスペクタを開いているあいだは、右上の「− 100% ＋」と「日・週・月」を、インスペクタの左へずらす。(押せる) サイクルや幅を変えても、インスペクタは開いたまま。ほかからデータが変わって、選んでいたレコードが無くなったら、閉じる。
- 矢羽根の左クリック (行き先へ移る) は、これまでどおり。
- **利用側への影響**: Schedule タブで、データを書き換えられるようになる。(これまでは見るだけ) データの形・設定の形は、変わらない。

## 0.8.3 (2026-11)

### 変更 (艦橋の Schedule タブ: 行の区切り線。d3.yabane 0.7.0。yanqirenshi/iHub#202)

- `dependencies` の `@yanqirenshi/d3.yabane` を `^0.7.0` に上げた。
- 行の区切り線を、最上位の箱どうしの間に加えて、入れ子の子どうし (子の WBS・親の箱の直下のワークパッケージの帯) の間にも引くようになった。(d3.yabane 0.7.0 の変更。子どうしの線は、間の真ん中の高さに、親の箱の右端から時間軸の右端まで。同じ帯の中の段の間には、引かない) 色は、これまでどおり `style.body.row.stroke.color` (`#aaa`)。
- iHub のコードの変更は無い。(d3.yabane の入力の形・`Rectum` の使い方は、変わっていない)
- **利用側への影響**: 入れ子があるとき、区切り線が増える。入れ子の無いデータは、0.8.2 と同じ見え方。

## 0.8.2 (2026-11)

### 変更 (艦橋の Schedule タブ: d3.yabane 0.6.0。yanqirenshi/iHub#198)

- `dependencies` の `@yanqirenshi/d3.yabane` を `^0.6.0` に上げた。
- 初めの拡大の度合いを、描いたあとの実際の幅で決め直す作り (位置を覚えていないとき) を、d3.yabane の描き終わりを知らせる口 `rectum.onDraw(fn)` で受けるようにした。(0.8.1 の、Rectum の `draw` を包む作り (`onFirstDraw`) は、やめた) 初めの 1 回だけ使うので、呼ばれた中で `onDraw(null)` で外す。動きは 0.8.1 と同じ。
- 図を作り直すとき (サイクル・幅・データが変わったとき) は、前の図が測った名前の幅 (`rectum.labelWidths()`) を、新しい Rectum に渡す (`new Rectum({ labelWidths })`)。測り直しの描き直しが要らず、1 度の描画で済む。(前の図が無いとき (初めて開いたとき) は、渡さない。名前を書き換えたときは、新しい名前だけ、d3.yabane が測って描き直す)
- 現在線: 今日が表示する期間の外のときは、出なくなった。(d3.yabane 0.6.0 の直し。iHub のコードの変更は無い。0.8.1 までは、時間軸の外に出ていた)
- **利用側への影響**: 無い。(現在線が、時間軸の外に出なくなるだけ)

## 0.8.1 (2026-11)

### 追加 (艦橋の Schedule タブ: 1 目盛りの幅を、画面から変える。yanqirenshi/iHub#192)

- Schedule タブの右上の「日・週・月」のボタンの左に、1 目盛り (1 日・1 週・1 か月) の幅を変える「−」「＋」のボタンを置いた。(これまでは 111 で固定)
  - 幅は、決まった段を上り下りする。段は `50%`・`75%`・`100%`・`150%`・`200%`・`300%`・`400%`。(100% = これまでの 111。初めは 100%) ボタンの間に、今の段を出す。いちばん端の段では、その向きのボタンを押せない。
  - 選んだ段は、サイクルごとに、ブラウザの `localStorage` に覚える。鍵は `ihub:{app.name}:schedule:width:{d|w|M}`。覚えたものが無い・壊れている・段に無い値・`localStorage` が使えないときは、100%。
  - 変わるのは、時間軸の横の長さ (`scheduleScale` の `size` = 目盛りの数 × 111 × 段) だけ。表示する期間・行の高さ・名前の列の幅は、変わらない。初めの拡大の度合いは、変えたあとの `size` で決める。
  - 幅を変えたときは、画面の中央にあった日付が、ほぼ中央に残るように、図の位置の横だけを合わせて保管してから、図を作り直す。(拡大の度合いと縦の位置は、そのまま。中央が名前の列のときは、合わせない) 位置をまだ覚えていないとき (開いてから、動かしていないとき) は、今、画面に出ている位置と拡大の度合いを元にする。(拡大の度合いが変わらないので、1 目盛りの画面の幅が、段のとおりに変わる) 図の位置は、これまでどおりサイクルごとに覚え、幅の段ごとには分けない。
  - 幅を変えずに開いたときの初めの拡大の度合いは、その段の `size` で決める。(図の全体が画面に収まる度合い。式は、これまでのまま)
  - 100% より狭い段では、目盛りの見出し (d3.yabane の `style.head.cycle`) の文字の大きさ (既定 26) と、線から文字までの間 (既定 6) を、段に比例して小さくする。(隣の見出しと重ならないように。50% で 13) 100% 以上の段は、これまでと同じ見出し。
- `manegers/schedule.js`: `scheduleScale(data, cycle, width)` に、幅の段の引数を足した。(既定は 100。0.8.0 と同じ幅) `SCHEDULE_WIDTHS`・`DEFAULT_WIDTH`・`isWidth`・`unitWidth`・`stepWidth`・`headOfWidth`・`viewForWidth`・`WIDTH_KEY`・`readWidth`・`writeWidth` を足した。
- `manegers/diagram.js`: 保管した図の位置を、図の外から読み書きする `readDiagramView`・`writeDiagramView` を足した。
- データの形・設定の形は、変わらない。

### 変更 (艦橋の Schedule タブ: 名前の列の幅を、名前に合わせる。d3.yabane 0.5.0。yanqirenshi/iHub#194)

- `dependencies` の `@yanqirenshi/d3.yabane` を `^0.5.0` に上げた。(名前の列 (プロジェクト・WBS) の幅が、列ごとに、描いた名前の幅に合う。左の余白 33 + 名前の幅 + 右の余白 33。時間軸の始まる位置も、それに合わせて変わる)
- 名前を、省略せずに d3.yabane に渡すようにした。(これまでは、決まった箱の幅 (555・333) に収まるように、末尾を `…` にしていた) 全角 30 文字ぶん (全角 1・半角 0.55 として数える) を超える名前だけ、末尾を `…` にする。(極端に長い名前で、列が広がりすぎないように)
- `style.body.row.w` (1 列の幅。名前の列が 1 つのとき 555、2 つ以上のとき 333) は、名前を測れなかった列の幅と、描く前の見積もりにだけ使う。(値は 0.8.0 のまま)
- 初めの拡大の度合い: 描いたあと (d3.yabane が名前を測って列の幅を決め、描き直したあと) の、実際の時間軸の右端で決め直す。(図の全体が画面に収まる度合い。下限 0.1・上限 0.4 は、これまでのまま) 位置を覚えているときは、覚えた位置のまま。
- 幅を変えたときの位置合わせ (`viewForWidth`) の時間軸の左端 (`start_x`) を、見積もり (`columnsWidth(columns) + ROW_MARGIN`) から、画面に出している図の実際の値 (`rectum.scale().range()[0]`) にした。
- `manegers/schedule.js`: `labelUnits` を消した。`LABEL_MAX_UNITS` を 14 から 30 にして、export した。`columnsWidth` の 2 つ目の引数 (`span`) を消した。(描く前の見積もりにだけ使う)
- **利用側への影響**: 名前の列の幅が、0.8.0 と変わる。(名前が短ければ細く、長ければ太く。0.8.0 で `…` になっていた名前も、30 文字ぶんまでは全部出る) データの形・設定の形は、変わらない。

### 利用側への影響 (0.8.1)

- 名前の列の幅が、名前に合うようになる。(#194) それ以外は、0.8.0 と同じ見え方。(1 目盛りの幅が 100% のとき)

## 0.8.0 (2026-11)

### 変更 (艦橋の Schedule タブ: プロジェクト・WBS の入れ子・見た目。yanqirenshi/iHub#188・#190)

- `dependencies` の `@yanqirenshi/d3.yabane` を `^0.4.0` に上げた。(入力の `projects` で、プロジェクトをいちばん左の列に描ける)
- Schedule タブが読むコレクションを、d3.yabane の入力と同じ 3 つにした。`master_schedule/projects` (新しい)・`master_schedule/wbs` (0.7.0 の `rows`)・`master_schedule/workpackages` (0.7.0 の `items`)。`Pippala().build(from, to, { projects, wbs, workpackages })` で渡す。
  - プロジェクト: いちばん左の列に描く。WBS とワークパッケージは、`project` でプロジェクトの直下に入る。(`parent` があれば、`parent` が優先。d3.yabane と同じ)
  - WBS の入れ子 (`parent`): 深さごとに列が分かれる。ワークパッケージは、どの深さの WBS にも置ける。
  - 見た目: プロジェクト・WBS・ワークパッケージの `background`・`stroke`・`font` (d3.yabane の共有型) を渡す。
  - 並び: プロジェクトは `projects.json` の順、WBS は `wbs.json` の順 (配列の順を `order` として渡す)。子の WBS を持つ箱の直下のワークパッケージは、子の WBS のあとに、開始日の順で並ぶ。(d3.yabane のショーケースは `order` を書かず開始日の順なので、サンプルの `Task 1200` の位置は、ショーケースと違う)
  - 名前の列: 名前の列が 2 つ以上になるとき (プロジェクトの下に WBS がある・WBS の入れ子がある) は、1 列の幅を 333 にした。(1 列のときは、0.7.0 と同じ 555) 名前は、箱の幅 (子の WBS を持たない箱は、右端の列まで伸びる) と `font.size` に合わせて、末尾を `…` にする。初めの拡大の度合いは、名前の列の全体の幅も入れて決める。
  - 無い先を指す WBS・輪になった入れ子は、描くときは最上位として扱い、無い先を指すワークパッケージは描かない。(`ihub-srv check` が知らせる誤り。d3.yabane に輪を渡さない)
  - ワークパッケージの `result`・`progress` は、d3.yabane に渡さない。(描かない)
  - 予定が無いときの知らせを、新しいファイルの名前 (`wbs.json`・`workpackages.json`) にした。
- `manegers/schedule.js`: `SCHEDULE_COLLECTIONS` を 3 つのコレクションにした。`buildScheduleData` は、`projects`・`wbs`・`workpackages`・`columns` (名前の列の数) を返す。(0.7.0 の `rows` は無くなった) `wbsParents`・`rowColumnWidth`・`columnsWidth`・`labelUnits`・`NESTED_ROW_WIDTH`・`COLUMN_GAP` を足した。
- 参照アプリの `data/master_schedule/` に、d3.yabane のショーケースのサンプル (Foolsgolds/Assholes の `showcase/src/demos/data/yabane/` の `projects.json`・`wbs.json`・`workpackages.json`) を、そのまま入れた。(雛形 `examples/data/` には入れていない)
- **利用側への影響 (0.7.0 から)**: `data/master_schedule/rows.json` は `wbs.json` に、`items.json` は `workpackages.json` に、名前を変える。(中身は、そのまま使える。古い名前のファイルがあると、`ihub-srv check` が知らせる) プロジェクト・入れ子・見た目を書かなければ、0.7.0 と同じ見え方。`@yanqirenshi/ihub.srv` 0.8.0 とセットで使う。

## 0.7.0 (2026-11)

### 変更 (図のグリッド線を、既定で描かない。yanqirenshi/iHub#186)

- d3.* で描く 7 つの図 (ER 図・TM・クラス図・画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule) で、グリッド線を描かないのを既定にした。(d3.* に `grid: { draw: false }` を渡す)
- 設定の `diagrams` に、`std` (画面遷移図)・`scd` (システム構成図)・`overview`・`schedule` を足し、7 つの図とも `diagrams.{図}.grid` で上書きできるようにした。(名前は、図の位置を覚える code と同じ) 既定の `{ draw: false }` に、設定の `grid` を重ねる。`classes.header` など、今ある設定は、そのまま。
- `DEFAULT_CONFIG.diagrams` は、7 つの図の `{ grid: { draw: false } }` になった。`DIAGRAMS` (図の名前の一覧) を `config.js` に足した。
- **利用側への影響**: グリッド線を出していたアプリ (設定に何も書いていないアプリ) は、出なくなる。出したいときは、設定に `diagrams: { {図}: { grid: { draw: true } } }` を書く。すでに `{ draw: false }` を書いているアプリ (Bokasafn の hub など) は、そのままでよい。(消しても同じ)

### 追加 (艦橋の Schedule タブ: サイクル (日・週・月) の切り替え。yanqirenshi/iHub#184)

- Schedule タブの右上に「日・週・月」のボタンを置き、時間の目盛りのサイクルを切り替えられるようにした。(これまでは、週で固定)
  - 選んだサイクルは、ブラウザの `localStorage` に覚える。鍵は `ihub:{app.name}:schedule:cycle`。覚えたものが無い・壊れている・`localStorage` が使えないときは、週。
  - 1 目盛り (1 日・1 週・1 か月) の幅を、どのサイクルでも 111 (これまでの 1 週の幅) にそろえる。(`size` = 目盛りの数 × 111。月は、時間に比例する軸なので、月の日数で少し違う)
  - 表示する期間の前後の余白を、サイクルごとに 1 目盛りずつにした。(これまでは 1 週ずつ) 目盛りの最小の数は、日 28・週 15 (これまでと同じ)・月 12。足りないときは、右へ延ばす。(これまでは、図を引き伸ばしていた)
  - 図の位置と拡大は、サイクルごとに分けて覚える。(図の code は `schedule:d`・`schedule:w`・`schedule:M`。0.6.x までの `schedule` で覚えたものは、見出しの高さが変わったので、使わない) 初めの拡大の度合いも、サイクルごとの幅で決める。
  - `manegers/schedule.js`: `SCHEDULE_CYCLES`・`DEFAULT_CYCLE`・`UNIT_WIDTH`・`scheduleScale` (サイクルごとの表示期間と幅)・`readCycle`・`writeCycle`・`CYCLE_KEY` を足した。`buildScheduleData` は、サイクルによらない部分 (行・予定・行き先・予定の一番早い日と遅い日 `first`・`last`) を返す形にした。`SCHEDULE_CYCLE`・`WEEK_WIDTH` は、無くした。
- `dependencies` の `@yanqirenshi/d3.yabane` を `^0.3.0` に上げた。(日・週の見出しが出る。Foolsgolds/Assholes#180)
  - 日・週では、目盛りの見出しが 1 段増え、月の見出しが上の段に動く。見出しは、図の座標で -112 まで上に伸びるが、初めの位置 (上から 60px・拡大 0.4 まで) に収まる。(画面で確かめた)
  - 週の点線が、図の右端にも 1 本引かれる。(d3.yabane 0.3.0)
  - d3.yabane 0.3.0 は、行を `order` の順 (無ければ開始日の順) に並べるので、`rows.json` の順を `order` にして渡す。同じ行の予定は、これまでどおり開始日の順に並べ、重なるものを下の段へ回す。(`order` は渡さない)
  - 行の箱は、d3.yabane 0.3.0 で `rect` から `path` になった。(見た目は同じ。予定の無い行にも、箱が出るようになった)

### 変更 (艦橋の Schedule タブのデータを、WBS から切り離す。yanqirenshi/iHub#182)

- 艦橋の Schedule タブ (d3.yabane の矢羽根) が見るデータを、WBS のワークパッケージの `plan` から、新しい **`data/master_schedule/`** に替えた。予定は WBS とは別のファイルで管理し、WBS に無い予定も書ける。
  - `master_schedule/rows` (行) と `master_schedule/items` (予定)。どちらも、ファイルが無くてもよい。(無いときは、予定が無いものとして、知らせを出す)
  - 行は、`rows.json` の並びのまま、上から行になる。(これまでの、WBS の入れ子を 1 段の行に直す処理は、無くなった) 予定の無い行も出す。行の名前が長いときは、末尾を `…` にする。
  - 予定: `{ id, parent (行の id), name, plan: { from, to }, wbs?, url?, description? }`。表示する期間・目盛り・幅・段への分かれ方・図の位置と拡大を覚える作りは、これまでどおり。
  - 矢羽根を押したとき: `wbs` があれば `/wbs/{id}` へ、`url` (`http`・`https` だけ) があれば新しいタブ (`noopener`) で開く。どちらも無ければ、何もしない。(これまでは、いつも、ワークパッケージのページへ移った)
  - 予定が 1 つも無いときの知らせを、`data/master_schedule/rows.json`・`items.json` の書き方にした。
  - `manegers/schedule.js`: `SCHEDULE_COLLECTIONS` を `master_schedule/rows`・`master_schedule/items` にした。`rowLabel` は、名前 1 つを受け取る形になった。`linkOf` (押したときの行き先) を足した。
- **利用側への影響 (データの形が変わるので 0.7.0)**:
  - ワークパッケージの `plan` は、**使えなくなる**。書いてあると、`ihub-srv check` と API の書き込みが、誤りにする。(`plan` を書いていたデータは、`data/master_schedule/` の予定に移して、ワークパッケージからは消す。2026-11-17 に確かめたところ、iHub・雛形・3 つの hub のデータには、まだ書かれていない)
  - ワークパッケージで予定を書いていたときの移し方: 行 (これまで、行になっていた WBS) を `rows.json` に、ワークパッケージの `name`・`plan` を `items.json` に書く。(`parent` は行の `id`。押したときに、これまでどおり、ワークパッケージのページへ移したいときは、`wbs` にワークパッケージの `id` を書く)
  - 見本の予定は、参照アプリ・雛形の `data/` には、足していない。(ファイルが無くても動く)
- `@yanqirenshi/ihub.srv` 0.7.0 とセットで使う。(`master_schedule` のスキーマとルールは、ihub.srv にある)

## 0.6.1 (2026-11)

### 修正 (サイドメニュー: yanqirenshi/iHub#177)

- サイドメニューで、選択中 (とホバー中) の項目の白い枠の上下の余白が、ほぼ無かった不具合を直した。(文字とアイコンが、白い枠の上下の端に付いて見えていた)
  - 原因: サイドメニューの部品 (@yanqirenshi/menubook 0.1.1) の項目は、外の枠が高さ 33px・余白 4px で、`box-sizing` を指定していなかった。iHub が読み込む bulma がページ全体を `box-sizing: border-box` にするため、外の枠の 33px に余白が含まれ、白い枠が 25px に縮んでいた。(文字の行の高さは 24px)
  - menubook 0.1.3 で直った。(`box-sizing` を明示し、選択中・ホバー中は、白い枠を 33px にして、外の枠を 41px・上下の margin -4px にする。白い枠の周りに 4px の縁取りが一周し、1 行の高さは 33px のまま) `dependencies` の `@yanqirenshi/menubook` の下限を、`^0.1.1` から `^0.1.3` に上げた。(直った版を、必ず使うようにする)
  - menubook 0.1.2 は、上下の余白は付くが、白い枠の上下の縁取りが消えるので、使わない。
  - 1 行の高さ (33px)・メニュー全体の高さ・未選択の項目の見た目は、変わらない。ホバーしても、項目の並びは動かない。iHub のコードの変更は無い。
  - **利用側への影響**: ihub.core の次の版を待たずに直したいときは、アプリで `npm update @yanqirenshi/menubook` を実行して、menubook を 0.1.3 にする。(`^0.1.1` の範囲に入るので、`package.json` は変えなくてよい)

### 追加 (雛形のアプリ: `src/components/`)

- 雛形のアプリ (`examples/app/`。`ihub-srv init --app` がコピーする) に、自分で作る部品を置くフォルダ `src/components/` (`assemblies/`・`pages/`・`panels/`・`parts/`) を入れた。中身は、それぞれの `README.md` だけ。
  - これまでは、参照アプリにはあるが、雛形にコピーするものの一覧 (`scripts/copy-assets.mjs` の `REF_SRC`) に無かったので、雛形から作ったアプリには無かった。

## 0.6.0 (2026-11)

### 修正 (クラス図: yanqirenshi/iHub#171)

- クラス (`/classes`) のページの「クラス図」タブ (`?tab=class-diagram`) に、何も描かれない不具合を直した。
  - 原因: `PAGE_CLASSES` のタブには `class-diagram` があり、初めに選ばれるタブもこれだが、Classes ページのパネルの表には `wbs` と `help` しか無かった。`TabbedPage` は、表に無い code のタブを選ぶと、何も描かない。(エラーも出ない) そもそも、クラス図を描くもの (データのコレクション・描画のライブラリ・パネル) が、iHub 本体に無かった。
  - Classes ページのパネルの表に、`class-diagram` → クラス図のパネル (`panels.Classes`) を足した。

### 追加 (クラス図)

- クラス図のパネル `panels.Classes` を足した。`data/classes/` のデータを、`@yanqirenshi/d3.classes` で描く。(TM と同じ流儀)
  - 箱をドラッグすると、動かした位置を `classes/classes` の `position` に PATCH で保存する。(整数に丸める)
  - 箱を右クリックするとクラスを、線をクリック (か右クリック) すると関係を、右端のインスペクタ (colonoscope の `ModelInspector`) に出し、書き換えられる。(クラス: 名前・ステレオタイプ・位置・幅・説明。関係: 種類・端のクラスと位置 (辺か角度)・ラベル・多重度・端名・説明) 線は細いので、線から 6px の内のクリックも、その線と見なす。
  - 図の知識 (図に渡す形・編集できる項目・patch への変換) は、`manegers/classes.js` に置いた。(TM の model.tm に当たるもの。クラス図の model.* パッケージは無い)
  - 初めて開いたときは、クラスが全部見えるように描く。そのあとは、ほかの図と同じく、動かした位置と拡大の度合いを `localStorage` に覚える。(図の code は `classes`。d3.classes にはカメラを読み書きする口が無いので、d3-zoom の現在値と `g.viewport` の `transform` を使う)
  - 端のクラスが見つからない関係は描かずに、上に知らせる。(エディタで直接変えたファイルは、起動のときには検証しないため) id の重複などで描けないときは、理由を出す。
  - クラスが無いときは、「クラスがありません。data/classes/classes.json に書くと、ここに描きます。」と出す。
- 設定 `diagrams.classes` を足した。
  - `grid`: d3.classes の `grid` の設定を、そのまま渡す。(例: `{ draw: false }`)
  - `header`: クラスの箱のヘッダー (クラス名の行) の色。`{ by: 'layer', colors: { domain: '#fde68a', ... } }` の形で、`by` はクラスのレコードの項目のパス、`colors` は項目の値 → 色 (文字列は背景の色。d3.classes の `header` の形 `{ background, font }` でもよい)。レコードに `header` があれば、設定の色に重ねる。(レコードを優先する)
- 雛形のデータ (`examples/data/classes/classes.json`・`relationships.json`) を足した。(iHub の WBS とデータの読み書きを例にした 8 クラス・6 関係) 雛形のアプリ (参照アプリの `src/index.js`) に、`diagrams.classes.header` で `layer` ごとに塗り分ける設定を足した。
- `dependencies` に `@yanqirenshi/d3.classes` (`^0.13.0`) と `@yanqirenshi/model.core` (`^0.1.0`。入力の読み取りと patch の道具) を足した。

### 変更

- レコードの PATCH (`patchRecord`) で、URL の id を `encodeURIComponent` で符号化するようにした。(クラス図の `Plan->Workpackage` のような、記号を含む文字列の id のため。数の id は、これまでと同じ URL になる)

### 利用側への影響

- `data/classes/` が無いアプリも、そのまま動く。(クラス図のタブは、空の図になる。ihub.srv 0.6.0 が、ファイルの無いクラス図のコレクションを空の配列として扱う) ihub.core と ihub.srv は、どちらも 0.6.0 にする。
- クラス図を使うときは、`data/classes/classes.json`・`relationships.json` を作る。(雛形は `examples/data/classes/`。`ihub-srv check` で確かめられる)
- `pages.ClassDiagram` (「ClassDiagram」の文字を出すだけの、使われていない仮のページ) は、公開しているので、そのまま残した。

## 0.5.0 (2026-11)

ドックの「Issue の追加」を、ihub.core の部品 **`ProjectItemForm`** にして公開し、Issue を作るときに、**日付と担当を指定できる**ようにしました。(yanqirenshi/iHub#149)

### 変更 (d3.* などのライブラリを、最新の版にする。yanqirenshi/iHub#164)

- `dependencies` の下限を、最新の版に上げた。(直った版を、必ず使うようにする)
  - `@yanqirenshi/d3.yabane` `^0.1.15` → `^0.1.17`
  - `@yanqirenshi/d3.deployment` `^0.11.0` → `^0.11.1`
  - `@yanqirenshi/d3.ter` `^0.4.0` → `^0.4.1`
  - `@yanqirenshi/model.deployment`・`model.sitemap`・`model.tm` `^0.1.0` → `^0.1.1`
  - `@yanqirenshi/d3.er` `^0.6.1` → `^0.6.2`・`d3.sitemap` `^0.9.0` → `^0.9.1`・`colonoscope` `^0.5.0` → `^0.5.1`・`model.unchi` `^0.1.0` → `^0.1.1`
- **Schedule タブ: 同じ WBS の中で、期間が重なる矢羽根が、重ならなくなった。** (d3.yabane 0.1.17。0.4.0 の「制限 (d3.yabane 0.1.15)」が直った。[Foolsgolds/Assholes#173](https://github.com/Foolsgolds/Assholes/issues/173)) 重なる矢羽根は、重ならない段に分かれて描かれ、行の高さも、段の数に合う。
- d3.yabane 0.1.17 では、`plan` の無いワークパッケージを渡しても、TypeError にならなくなった。([Foolsgolds/Assholes#174](https://github.com/Foolsgolds/Assholes/issues/174)) iHub の Schedule タブは、これまでどおり、`plan` の無いワークパッケージを渡さない。
- システム構成図 (d3.deployment 0.11.1) で、線の矢印が描かれる。([Foolsgolds/Assholes#175](https://github.com/Foolsgolds/Assholes/issues/175))
- 0.4.0 の節の制限の記述は、そのときの記録なので、そのまま残す。

### 追加 (FrameWbsNodeTabs・TabsSearchParam: タブの中央寄せ。yanqirenshi/iHub#145)

- `TabsSearchParam` に、props `centered` (省略したときは `false` = 左寄せ) と `tabsProps` (MUI の `Tabs` に渡す props。例: `{ variant: 'scrollable' }`) を足した。
  - `value`・`onChange` は `TabsSearchParam` が決めるので、`tabsProps` に入っていても無視する。
  - `centered` と `tabsProps.centered` の両方があるときは、`centered` を優先する。
- `FrameWbsNodeTabs` も `centered`・`tabsProps` を受け取り、そのまま `TabsSearchParam` に渡す。省略したときは、今までどおり左寄せ。
- これまで必要だった、`FrameWbsNodeTabs` を `Box` で囲んで MUI のクラス名 (`.MuiTabs-flexContainer`) に CSS を当てる方法は、要らなくなる。(`children` の中のタブには効かない)

### 変更 (艦橋の Cockpit タブ: 出す Issue を絞る。yanqirenshi/iHub#148)

- 艦橋の Cockpit タブに出す Issue を、自分が担当の Issue のうち、次のどちらかに当てはまるものだけに絞るようにした。**Project に Plan も NextAction も書いていない Issue は、出なくなる。**
  1. 今日が、Issue が入っている Project の Plan の期間に入っている。(始まりは `Plan.Start` か `Plan.From`、終わりは `Plan.End` か `Plan.To`。日の単位で比べ、始まりの日と終わりの日の当日も含む。始まりと終わりの両方が入っている Project だけを見る)
  2. 1 に当てはまらなくても、`NextAction.` で始まる日付の項目が入っている。(過ぎていても、先でもよい)
  - 複数の Project に入っている Issue は、どれか 1 つの Project が当てはまれば、出す。並びは、#150 のまま。(NextAction の日付の近い順。日付の無いものは、最後で、元の順)
  - 絞った結果が 0 件のときは、「今日が Plan の期間に入っている Issue と、NextAction.Date が入っている Issue がありません。」と出す。(絞らずに全部を出す切り替えは、付けていない)
  - 日付を読み込めなかったときは、絞らずに、自分が担当の Issue を全部、読み込んだ順で出し、「日付を読み込めなかったので、Issue を絞らずに、読み込んだ順に出しています。(理由)」と、カードの上に控えめに出す。(#150 の「NextAction の日付を読み込めなかったので…」の文を、これに替えた)
  - Plan の日付は、#150 の NextAction の日付と**同じ 1 回の呼び出し**で読む。(呼び出しは増えない) 判定は、純粋な関数 `manegers/cockpitFilter.js` (`planRangesOf`・`isInPlan`・`isCockpitTarget`・`filterForCockpit`)。
  - `bridge` の state の `nextActionsError` を、`datesError` に改め、`plans` (Issue の id → Plan の期間) を足した。(ihub.core の内部。公開の API ではない)

### 追加 (艦橋の Cockpit タブ: NextAction.Date で並べる。yanqirenshi/iHub#150)

- 艦橋の Cockpit タブの Issue のカードを、Project の `NextAction.Date` の**近い (早い) 順**に並べるようにした。
  - 日付の無い Issue は、最後で、その中は、これまでの並び (GitHub から読み込んだ順) のまま。同じ日付のものも、これまでの並びのまま。
  - 1 つの Issue が複数の Project に入っていて、日付が違うときは、一番近い (早い) 日付を使う。名前が `NextAction.` で始まる日付の項目 (`NextAction.Date` など) の値を使う。(#149 の日付の欄と同じ考え)
  - カードに、「Next: 2026-11-24」のように、日付を出す。過ぎた日付 (今日より前) は、赤で太字にする。(今日は、過ぎていない)
  - 日付は、Issue を読んだあと、**自分が担当の Issue (カードになるもの) だけ**を、GitHub の GraphQL (`nodes(ids:)`) で、100 件ずつまとめて読む。(Issue の数だけは呼ばない。sogh は変えていない)
  - 日付の読み込みに失敗しても、カードは、これまでの並びで出し、その旨を、カードの上に控えめに出す。(#148 の絞り込みでは、絞らずに全部を出す)
  - Project の項目の値を読む部分 (`manegers/githubProject.js` の `fetchIssueDateValues`・`valuesByFieldPrefix`) は、項目の名前の頭で選ぶ作りにした。(Project の `Plan.*` で Issue を絞る iHub#148 でも使える) 並べ替えと過ぎた日付の判定は、`manegers/nextAction.js`。GraphQL を呼ぶ共通の部分は `manegers/githubGraphql.js` (`githubIssue.js` も、これを使う)
  - `panels.bridge.Monitor` に、カードの上に出す知らせの props `notice` (省略できる) を足した。

### 追加 (Issue の追加: 日付と担当。yanqirenshi/iHub#149)

- 日付: 選んだ Project の日付 (`DATE`) の項目のうち、名前が `Plan.` で始まるもの (`Plan.Start`・`Plan.End`・`Plan.From`・`Plan.To` など) と、`NextAction.` で始まるもの (`NextAction.Date`) を、日付の欄にして出す。(並びは、Project の項目の順。実績の `Result.*` と、それ以外の日付の項目 (`Start date` など) は、出さない) Project に足したあと、入れた日付を `updateProjectV2ItemFieldValue` で設定する。空の欄は、設定しない。当てはまる項目が無い Project では、日付の欄を出さない。
- 担当: 作成先のリポジトリで担当にできる人 (`assignableUsers`) から、複数選べる。初めは、ログイン中の自分が選ばれている。(自分が担当にできないリポジトリなら、空) 外すと、担当なしで作る。`createIssue` の `assigneeIds` で渡す。
- 失敗の知らせ: Issue は作れたが、Project に足せなかったとき・日付を設定できなかったときは、どの Issue かが分かるリンクと、理由 (日付は、設定できなかった項目の名前) を出す。(日付は、1 つが失敗しても、残りを設定する) 項目や担当を読み込めなかったときは、その旨を出して、日付なし・担当なしで作れる。

### 変更

- ドックの「Issue の追加」の吹き出しの中身を、雛形 (`src/operators/ProjectItemForm.js`) から、ihub.core の `assemblies` に移して、`ProjectItemForm` として公開した。(`import { ProjectItemForm } from '@yanqirenshi/ihub.core'`) GitHub の呼び出し (Issue の作成・Project への追加・項目の設定・担当の取得) は、`manegers/githubIssue.js` にある。
  - 吹き出しの位置 (`root`) は、これまでどおり、使う側 (雛形の `src/operators/Operators.js`) から渡す。
  - 吹き出しの枠の色は、雛形の `dockColor.js` ではなく、設定の `colors` (配色の主の色。ドックのボタンと同じ) から決める。
  - 作成先のリポジトリの決め方 (Project に紐づいた先頭のリポジトリ) は、そのまま。
- `dependencies` に `@yanqirenshi/markdown.sitter` の `^0.1.5` を足した。(本文の Markdown の編集。雛形の `package.template.json` と、参照アプリの `package.json` からは、外した)
- 雛形の `src/operators/ProjectItemForm.js` を消し、`src/operators/Operators.js` は、ihub.core の `ProjectItemForm` を使う。

### 利用側への影響

- Cockpit タブの並び: Project に `NextAction.` の日付を書いている Issue があると、並びが、日付の近い順に変わる。書いていなければ、これまでと同じ並び。(カードに、日付が出るだけ)
- **移らなくても、アプリの今のコピー (`src/operators/ProjectItemForm.js`) は、そのまま動く。** (日付と担当の欄は、出ない。アプリの `package.json` の `@yanqirenshi/markdown.sitter` は、残す)
- 日付と担当を使うには、アプリを、ihub.core の部品を使う形に移す。
  1. `src/operators/ProjectItemForm.js` を消す。
  2. `src/operators/Operators.js` の `import ProjectItemForm from './ProjectItemForm.js'` を、`import { ProjectItemForm } from '@yanqirenshi/ihub.core'` にする。(`<ProjectItemForm root={root}/>` の書き方は、そのまま)
  3. `src/operators/dockColor.js` は、ほかの吹き出し (`Other.js`・`AccountMenuSettings.js`・`labels.js`) が使っていれば、残す。
  4. `package.json` の `@yanqirenshi/markdown.sitter` は、アプリのほかのところで使っていなければ、消せる。
- 日付の項目の名前 (`Plan.`・`NextAction.`) は、iHub の Project の決まりに合わせてある。この名前の日付の項目が無い Project では、日付の欄は出ない。

### 確かめた

- Cockpit タブの NextAction の並び (#150):
  - 実際の GitHub に対して、**読み取りだけで**、実装と同じ問い合わせ (`nodes(ids:)` で、Issue の `projectItems` の日付の値) を、自分が担当の open の Issue 16 件に、1 回の呼び出しで流して、16 件ぶんの値が返ることを確かめた。(iHub の Project 50 (71 件) には、いまは `NextAction` の日付が 1 つも無く、実データでは、並びを確かめられなかった。`Plan.*` の値は、自分が担当の 9 件に入っていて、読めた)
  - 偽の `fetch` で、純粋な関数と読み込みを、25 項目確かめた。(複数の Project で違うときは一番近い日付・`Plan.`・`Result.` は NextAction に使わない・近い順で、日付なしは最後で元の順・同じ日付も元の順・今日は過ぎていない・250 件は 100 件ずつ 3 回・失敗は例外・#149 の Issue の作成が、共通の GraphQL の部分でも動く)
  - 参照アプリを、別のポートで起動し、GitHub の応答を偽物にした確認用のページ (確かめたあと消した) で、本物の艦橋のページを動かした。7 件の Issue (日付なし 2・過ぎた日付・今日・先の日付・2 つの Project に別の日付・他の人の担当) で、自分が担当の 6 件の日付が、1 回の呼び出しで読まれ、「過ぎた日付 (赤・太字) → 今日 → 2 つの Project の早い方 → 先の日付 → 日付なし 2 件 (元の順)」に並んだ。他の人の担当は、出なかった。
  - 日付の読み込みを失敗させると、カードは、読み込んだ順に出て、知らせが出た。GitHub に未接続のときの知らせ (0.3.1 の #131) は、これまでどおり。
- GitHub の GraphQL の問い合わせ (#149) を、**実際の GitHub に対して、読み取りだけで**確かめた。
  - スキーマ: `CreateIssueInput.assigneeIds` は `[ID!]`。`UpdateProjectV2ItemFieldValueInput` は `projectId`・`itemId`・`fieldId`・`value`。`ProjectV2FieldValue.date` は `Date`。`ProjectV2FieldCommon` (`id`・`name`・`dataType`) は、各項目の型が実装する。
  - iHub の Project の日付の項目は、`Result.Start`・`Result.End`・`Plan.Start`・`Plan.End`・`NextAction.Date`。作成先は `yanqirenshi/iHub`。担当にできる人と、ログイン中の自分も、取れた。
  - 別の Project では、`Start date`・`Target date` (名前が `Plan.` で始まらない日付) もあり、日付の欄から除かれることを、判定の関数で確かめた。
- 偽の `fetch` (GitHub の応答だけ偽物) で、GitHub への呼び出しの順序と中身を確かめた。(26 項目): 日付の項目の判定 (`Plan.*`・`NextAction.*` だけ。`Result.*`・`DATE` でないもの・`Plan.` で始まらないものは、除く)・Project の順の並び・担当の初めの選び方・`createIssue` に `assigneeIds` が渡る・空の日付は設定しない・担当なしは `[]`・Project に足せないとき・日付の 1 つが失敗しても残りを設定する・Issue を作れないとき。
- 参照アプリを、別のポートで起動し、GitHub の応答を偽物にした確認用のページで、本物の `ProjectItemForm` を動かして確かめた。(確認用のページは、確かめたあとに消した)
  - 日付の欄: iHub 型の Project は `Plan.Start`・`Plan.End`・`NextAction.Date` (`Result.*` は出ない)。Assholes 型は `Plan.From`・`Plan.To`。日付の項目が無い Project は、欄なし。
  - 担当: 初めは自分。複数選べ、外すと `assigneeIds: []`。
  - 日付 2 つ + 担当 2 人で作ると、`createIssue` → `addProjectV2ItemById` → 日付 2 回の順で呼ばれ、空の `Plan.End` は設定されなかった。作ったあと、タイトル・日付が空に戻り、担当が初めの選び方に戻った。
  - 日付の設定の失敗・Project への追加の失敗・Issue の作成の失敗の、どれも、リンクと理由が出た。(日付の失敗では、残りの日付は設定された)
- ドックの GitHub のボタンから、雛形の `Operators.js` を通して、ihub.core の `ProjectItemForm` が開いた。(未接続のときは「Github に接続していません。」) 枠の色は、ドックのボタンと同じ。
- `npm run build` が通った。
- 確かめていない: **本物の GitHub に、Issue を作ること** (Issue の作成・Project への書き込みは、確認を取ってからにするため、していない)。hub が使う個人用アクセストークン・OAuth のトークンの権限での動き。

## 0.4.0 (2026-11)

艦橋に **Schedule タブ**を足し、WBS のワークパッケージに、予定の期間 (`plan`) を書けるようにしました。(yanqirenshi/iHub#133)
あわせて、`@yanqirenshi/menubook` を `^0.1.1` に上げました。(サイドメニューの見た目と開閉の不具合の修正。yanqirenshi/iHub#140。0.3.2 として出す予定だった分を、この版にまとめた)

### 追加

- 艦橋 (`pages.Bridge`) のタブの最後に、Schedule (code `schedule`) を足した。(Cockpit・Overview・Schedule。初めに開くのは Cockpit のまま。`?tab=schedule` で開ける) パネルは `panels.bridge.Schedule` として公開した。
  - 予定の期間 (`plan`) のあるワークパッケージを、矢羽根 ([@yanqirenshi/d3.yabane](https://github.com/Foolsgolds/Assholes/tree/main/packages/d3.yabane)) で並べる。見るだけ。(期間は、JSON を直接書く)
  - 行になるのは、`plan` のあるワークパッケージを直接持つ WBS。d3.yabane の行は入れ子にできないので、入れ子の WBS は 1 段の行に直し、行の名前に、上の WBS の名前を `/` でつないで入れる。(例: 「開発 / 画面」。長いときは、上の WBS の名前を左から省く。行が 2 つ以上のプロジェクトにあるときは、先頭にプロジェクトの名前) 並びは、WBS の木を上から順にたどった順。
  - 表示する期間は、`plan` の一番早い `from` から、一番遅い `to` まで。前後に 1 週の余白を付ける。目盛りは週。図の幅は、期間に比例する。(最小は 15 週分)
  - 矢羽根 (と、名前の文字) を押すと、そのワークパッケージのページ (`/wbs/{id}`) へ移る。
  - 図の位置と拡大の度合いは、ほかの図と同じく、ブラウザに覚える。(図の code は `schedule`。`useDiagramView('schedule')`)
  - `plan` のあるワークパッケージが 1 つも無いときは、図の代わりに、書き方の知らせを出す。使えない `plan` (`to` が `from` より前・実在しない日) は、描かない。
  - ほかからデータが変わったときは、図を作り直す。(位置と拡大は、覚えた値で戻る)
  - **制限 (d3.yabane 0.1.15)**: 同じ WBS の中で、期間が重なる矢羽根は、同じ高さに重なって描かれる。(d3.yabane 側の制限。[Foolsgolds/Assholes#173](https://github.com/Foolsgolds/Assholes/issues/173) に、issue を立てた。直す時期は、決まっていない。d3.yabane が直れば、更新で直る)
- データの形: `data/wbs/workpackages.json` の各レコードに、任意の `plan: { from, to }` (`'YYYY-MM-DD'`) を書けるようにした。(`@yanqirenshi/ihub.srv` 0.4.0 のスキーマとルール)

### 変更

- `dependencies` に `@yanqirenshi/d3.yabane` の `^0.1.15` を足した。(`package-lock.json` では、`dayjs` が 1.11.10 から 1.11.23 に上がる。d3.yabane が `^1.11.11` を求めるため)
- `dependencies` の `@yanqirenshi/menubook` を、`^0.1.0` から `^0.1.1` にした。(下の「修正 (menubook 0.1.1)」)

### 修正 (menubook 0.1.1)

- アカウントのアイコン (アバター) が、メニューの上端の枠の中央から、右下に 5px ずれていたのを、中央に置くようにした。(yanqirenshi/MenuBook#3)
- メニューの外へマウスを出しても、メニューが閉じないことがあったのを、閉じるようにした。(yanqirenshi/MenuBook#3)
  - アバターからメニューへ移ったあと、メニューの外へ出たとき。
  - アバターにホバーしたあと、メニューを通らずに外へ出たとき。
- 選択中とホバー中のメニュー項目で、白い枠の左右の余白が、指定 (11px) より狭くなっていたのを、直した。(リセット CSS の `img { max-width: 100% }` などがかかると起きていた。yanqirenshi/MenuBook#4)

### 変更

- `dependencies` の `@yanqirenshi/menubook` を、`^0.1.0` から `^0.1.1` にした。(直った版を、必ず使うようにするため) `package-lock.json` も 0.1.1 にした。

### 利用側への影響

- `plan` を書かなければ、データも画面も変わらない。(Schedule タブが増えて、「予定の期間 (plan) のあるワークパッケージがありません」と出る) `plan` を書いたワークパッケージが、Schedule タブに出る。
- Schedule タブは、既定のタブとして増える。設定の `tabs.PAGE_BRIDGE` で、タブの一覧 (`list`) を足している・差し替えているアプリでも、増える。出したくないときは、`tabs.PAGE_BRIDGE.list` に `{ code: 'schedule', hidden: true }` を書く。
- アプリの `package.json` に、d3.yabane を足す必要はない。(ihub.core の `dependencies` に入る)
- `npm update` @yanqirenshi/ihub.core @yanqirenshi/ihub.srv` で、menubook も 0.1.1 になる。(`package-lock.json` が menubook 0.1.0 のままのアプリも、ihub.core の下限が `^0.1.1` になったので、更新で 0.1.1 になる)
- アプリのコードの変更は要らない。サイドメニューの配色の設定 (`menuColors` の `background`・`text`・`avatar`) は、これまでどおり効く。
- `Frame.js` の、menubook を上書きする書き方 (`menuColors` の `text`・`avatar` のための CSS) は、3 つの不具合をよけるものではなく、0.1.1 でも使う作り (クラス `pair-color1`・文字の色・アイコンの反転) が変わっていないので、そのまま残した。

### 確かめた

- Schedule タブ: 参照アプリを、別のポートで起動し、入れ子の WBS (プロジェクト → WBS → WBS → ワークパッケージ。WBS が、WBS とワークパッケージの両方を直接持つものも入れた)・plan の無いワークパッケージ・使えない plan・長い名前の行・期間の重なる矢羽根を置いて確かめた。(確かめたあと、データは消した。見本のデータは、変えていない)
  - 行が、WBS の木を上から順にたどった順で、「開発」「開発 / 画面」「開発 / API」「… / とても長い名前の WBS…」と出た。plan の無いワークパッケージは、出なかった。
  - `?tab=schedule` で Schedule タブが開いた。Cockpit・Overview タブは、これまでどおりだった。
  - 矢羽根の図形と、名前の文字の、どちらを押しても、`/wbs/{id}` へ移った。
  - ホイールで拡大し、ドラッグして動かした位置が、`localStorage` (`ihub:iHub:view:schedule`) に入り、読み込み直すと、同じ位置と拡大で戻った。
  - API を通して plan を変えたとき、図が作り直され (矢羽根が動き)、位置と拡大は、そのままだった。
  - plan をすべて消すと、知らせが出た。(サイドメニューにかからない位置) 戻すと、図に戻った。
  - 画面を行き来する間、コンソールのエラーと警告は、出なかった。
- 日付の検査: `to` が `from` より前・実在しない日・形の誤りの plan を、API の書き込みが 400 で断り、理由を日本語で返した。
- menubook 0.1.0 と 0.1.1 を、参照アプリで見比べた。(`package-lock.json` を直す前と、直したあと)
  - アバター: 0.1.0 は、メニューの上端の枠の中心から、右下に (5, 5) ずれていた。0.1.1 は、(0, 0)。
  - 開閉: 0.1.0 は、アバターにホバー → メニューへ移動 → メニューの外へ出ても、開いたまま (アイコン 17 個のまま)。アバターにホバーしたあと、メニューを通らずに外へ出ても、開いたまま。0.1.1 は、どちらも閉じた (17 個 → 0 個)。
  - 選択中の項目の、白い枠の左の余白: 0.1.0 は 2px (枠の幅 78px)。0.1.1 は、指定どおりの 11px (枠の幅 96px)。ホバー中の項目も、11px。
  - 配色: 標準の設定 (背景 `{ r: 157, g: 91, b: 139 }`・文字 `null`・アバター `#A6A5C4`) と、変えた設定 (背景 `{ r: 255, g: 217, b: 0 }`・文字 `#2b2b2b`・アバター `#cc3366`) の、どちらも、背景・選択中の文字の色・アバターの円の色・アイコンの反転が、0.1.0 と 0.1.1 で同じ値だった。
- `npm run build` が通った。

## 0.3.1 (2026-11)

動きの不具合を 4 つと、見た目とエラーの扱いを 3 つ直しました。(yanqirenshi/iHub#124・#125・#126・#127・#129・#130・#131)
どれも、部品に渡す値を、いままでどおりにしているアプリは、そのまま動きます。

### 修正 (動き)

- `FrameTabs`: `onChangeTabs` を渡さずにタブを押すと、`TypeError` になっていたのを、何も起きないようにした。(#124)
- `FrameWbsNodeTabs`: ノードのページ (`pages.WbsNode`) が渡す `wbs_node` (データのレコードそのままで、`_id` と `_class` が無い) を、そのまま渡しても、WBS の表がノードの下だけになり、見出しに種類 (`_class`) も出るようにした。(#125)
  - 0.3.0 までは、`_id` が無いため、表がノードの下ではなく、プロジェクト全体になり、見出しの `_class` の欄が空だった。
  - 中で、`useWbs().get(id)` で、`_id` を持つノードを引き直す。`_id` を持つノードを渡していたアプリは、そのまま動く。(引けないときは、渡されたものを使う)
- `TabsSearchParam`: 初めのタブを、描画の途中ではなく、描画のあと (`useEffect`) に `onChange` で知らせるようにした。(React の「Cannot update a component while rendering a different component」の警告が、出なくなる) (#126)
  - `value` が空のときの初めのタブは、URL の `?tab=` (`tabs` にあるもの)。無い・`tabs` に無い値のときは、先頭のタブにした。(`usePageTabs` と同じ動き)
  - **利用側への影響**: `value` が空で、URL に `?tab=` があるとき、これまでは先頭のタブが選ばれていた。いまは、URL のタブが選ばれる。
  - `onChange` を渡さなくても、`TypeError` にならない。
- `GithubOAuth`: 認証から戻ったときに、`?tab=` などのクエリが消えていたのを、戻るようにした。(`return_to` に、`location.pathname + location.search` を渡す) 例: `/scrum?tab=account` で認証すると、Account タブに戻る。(0.3.0 までは `/scrum` に戻り、既定の Projects タブが開いた) (#127)
  - API サーバー (`@yanqirenshi/ihub.srv` の `safeReturnTo`) は、クエリ付きの戻り先を、もともと受け付けて、そのまま戻す。サーバーの変更は要らない。(テストを足して確かめた)

### 修正 (見た目とエラーの扱い)

- `panels.DesignAssemblies`・`DesignParts`・`DesignEvents`: 長い WBS の表の下が見えなかったのを、見えるようにした。(外側の Box に `height: '100%'`・`overflow: 'auto'` と、下の余白 `pb: 22` を付けた。`DesignPanels` と同じ) (#129)
  - 0.3.0 までは、表が窓より長いと、スクロールできず、下の行が見えなかった。
- `panels.Loading`: 大きさを、`width`・`height` の props で決められるようにした。(既定は、いままでどおり窓の全体 (`100vw`・`100vh`)) タブの中で使っているところ (Scrum の Repositories・Projects タブ、艦橋の Cockpit タブ) は、`'100%'` を渡して、親の大きさに合わせる。(#130)
  - 0.3.0 までは、タブの中でも窓の全体の大きさで、タブの見出しの分だけ、下にはみ出していた。
  - 窓の全体に出すところ (ページの読み込み中: `pages.WbsNode`・`ScrumProject`・`ScrumProjectItem`) は、変えていない。
- Scrum の Repositories・Projects タブと、艦橋の Cockpit タブ: GitHub に接続していないときと、読み込みに失敗したときに、知らせを出すようにした。(#131)
  - 接続していないとき: 「GitHub に接続していません。Account タブから、GitHub に接続してください。」(Account タブ `/scrum?tab=account` へのリンク付き。この URL は、参照アプリのもの)
  - 読み込みに失敗したとき (status が `failed`): 「Repositories を GitHub から読み込めませんでした。(エラーの文章)」と、Account タブへのリンク。
  - `ErrorBoundary` の文を、「取得・表示でエラー」から「表示でエラー」に直した。(読み込み (thunk) の失敗は、`ErrorBoundary` では受け止めないため)
  - **利用側への影響**: GitHub に接続していないとき、3 つのタブの表示が、空の一覧 (Cockpit は、空のカード置き場) から、知らせの文章になる。
  - 知らせの部品 (`panels/sogh/GithubNotice.js`) は、内部のもので、公開していない。

### 確かめた

- 参照アプリを、別のポートで起動し、一時的な確認用のページ (`FrameTabs`・`FrameWbsNodeTabs` を使うもの) で、直す前と後を比べた。(確かめたあと、ページは消した)
  - #124: 直す前は、タブを押すと `onChangeTabs is not a function`。直したあとは、エラーが出ない。
  - #125: 直す前は、表の最初の行が、プロジェクト (`1 iHub`) で、見出しに `WBS` が出なかった。直したあとは、表が、そのノード (`1001 W-A`) とその下だけで、見出しに `WBS` が出た。
  - #126: 直す前は、「Cannot update a component」の警告が出て、`?tab=b` で開いても、タブ A が選ばれた。直したあとは、警告が出ず、`?tab=b` で B が選ばれた。`?tab=` が無いときと、`tabs` に無い値 (`?tab=zzz`) のときは、先頭の A。タブを押すと、URL の `?tab=` が変わる。
  - #127: 直す前は、`/scrum?tab=account` の認証ボタンが、`return_to=/scrum` で API サーバーを呼んだ。直したあとは、`return_to=/scrum?tab=account`。
- `@yanqirenshi/ihub.srv` のテスト (60 件。クエリ付きの戻り先の 2 件を足した) と、参照アプリのビルド (`react-scripts build`) が通った。
- (#129・#130・#131) 別のポートの参照アプリで、直す前と後を比べた。(一時的な確認用のページ・データは、確かめたあとに消した)
  - #129: 60 行の WBS で、直す前は、中間組立品・部品・UI イベントの 3 つのタブで、最後の行が画面の下 (2218px。窓の高さは 768px) にあり、スクロールできなかった。直したあとは、4 つのタブ (パネルを含む) とも、スクロールして、最後の行が見えた。
  - #130: タブの中の Loading は、直す前は、親より 48px (タブの見出しの分) 高く、はみ出した。直したあとは、Repositories・Projects・Cockpit の 3 つで、親とぴったり (はみ出し 0)。props を渡さない Loading は、これまでどおり窓の全体の大きさ。
  - #131: GitHub の状態 (読み込み中・失敗・未接続・成功) を固定して、3 つのタブを確かめた。直す前は、失敗と未接続で、空の一覧 (Cockpit は何も無し) だけだった。直したあとは、失敗と未接続で、上の文章 (Account タブへのリンク付き) が出る。成功 (空) は、これまでどおり。Account タブのリンクを押すと、`/scrum?tab=account` が開き、Account タブが選ばれた。GitHub につながない実際の状態でも、3 つのタブに「GitHub に接続していません。…」が出た。エラーは出なかった。
- 確かめていない: GitHub の実際の接続での読み込みの失敗。(トークンが無いため。Redux の状態を固定して確かめた)
- 確かめていない: GitHub での実際の認証 (OAuth App が無いため)。クライアントが送る `return_to` と、サーバーが戻す先 (テスト) を、別々に確かめた。

## 0.3.0 (2026-11)

「コックピット」のページを、「艦橋 (Bridge)」に改めました。(yanqirenshi/iHub#122)
**古い名前も、別名として残しているので、古い書き方のアプリは、そのまま動きます。**
あわせて、使われていない部品と、中身の無いタブを外しました。(yanqirenshi/iHub#128・#132)

### 変更

- 公開している名前を、cockpit から bridge に改めた。

| 新しい名前 | 古い名前 (別名。そのまま使える) |
|---|---|
| `pages.Bridge` | `pages.Cockpit` (同じ部品) |
| `panels.bridge` (`Monitor`・`Card`・`Overview`) | `panels.cockpit` (同じもの) |
| 設定のページの id `PAGE_BRIDGE` | `PAGE_COCKPIT` |

- 設定の `tabs.PAGE_COCKPIT`・`panels.PAGE_COCKPIT` を書いているアプリも、そのまま効く。`PAGE_BRIDGE` と両方あるときは、`PAGE_BRIDGE` を優先して重ねる。(`tabs` は、古い id の `list` のあとに、新しい id の `list` を重ねる。`selected` は `PAGE_BRIDGE` を優先。`panels` は、同じ code を `PAGE_BRIDGE` が上書きする)
- **古い名前は、将来の minor で消すことがある。** 新しい名前に移しておくとよい。
- 艦橋のページの中の「Cockpit」タブ (自分が担当している GitHub の Issue をカードで並べる) は、名前を変えていない。(code `cockpit`・表示 `Cockpit`)
- 中だけの名前も、bridge に改めた。(ファイル・フォルダ・Redux のスライス。`components/pages/Bridge.js`・`components/panels/bridge/`・`Monitor.js`・`redux/slices/bridgeSlice.js`)
  - Redux のストアのキーは `cockpit` から `bridge` に、アクションの型は `cockpit/fetchIssues` から `bridge/fetchIssues` になった。(ストアは内部のもので、公開している名前ではない。アプリのパネルが `useSelector(s=> s.cockpit)` と読んでいたときだけ、`s.bridge` に直す)
- README の「公開しているもの」の表で、`HelpSlide` の行が 2 回出ていたのを、1 つにした。説明の「コックピット」も、「艦橋」に直した。
- 見本データ (`examples/data/overview/nodes.json`) の、Overview のノードの文字「Cockpit」を、「Bridge」にした。(データの形は変わらない)
- 参照アプリ (雛形のもと): サイドメニューの表示を「コックピット」から「艦橋」に、`src/Router.js` を `<page.Bridge/>` に、`src/config/ICONS.js` のアイコンの名前を `bridge` にした。(アイコンの形は同じ)
  - サイドメニューの項目の code は、`cockpit` のままにした。code は、ドックの Z から切り替えた on/off を保存する個人の設定 (`data/local/account_menus.json`) の鍵なので、変えると、保存した設定が効かなくなるため。

### 削除

- assemblies の `Account` の公開をやめた。ファイル (`components/assemblies/Account.js`・`Account/`) も消した。(使われていない作りかけの部品。yanqirenshi/iHub#128)
  - `pages.Account` (参照アプリの `/account`) と `panels.sogh.Account` (Scrum の Account タブ) は、別のものなので、残している。
  - 3 つの hub (UkiyoSnow・iwo.Studio・Bokasafn) が、この部品を使っていないことは、確かめてある。
- Scrum のページの、中身の無い 4 つのタブ (`timeline`・`gantt-chart`・`issues`・`pull-requests`) を外した。(中身ができるまで。yanqirenshi/iHub#132) タブは、`repositories`・`projects`・`account`・`help` の 4 つになった。初めに開くタブ (`projects`) は、同じ。
  - **利用側への影響**: 設定の `tabs.PAGE_SCRUM` で、この 4 つの code を指していたアプリは、次のようになる。
    1. `list` に書いていたときは、アプリが足したタブとして出る。(パネルは、設定の `panels.PAGE_SCRUM` で足さないと、中身は空。これまでも、既定のタブの中身は空だった)
    2. `hidden: true` で消していたときは、何も起きない。
    3. `selected` に指していて、`list` に書いていないときは、先頭のタブ (`repositories`) になる。
    4. URL の `?tab=issues` などは、初めに開くタブ (`projects`) になる。
  - 設定に書いていないアプリは、4 つのタブが出なくなるだけで、ほかは変わらない。

### 利用側への影響 (hub が新しい名前に移るとき)

どれも、しなくても動く。(古い名前は別名として残している)

1. `src/Router.js`: `<page.Cockpit/>` を `<page.Bridge/>` にする。
2. サイドメニューの表示 (`label`): 「コックピット」を「艦橋」にする。項目の `code` (`cockpit`) は、変えないほうがよい。(個人の設定の鍵。変えると、保存した on/off が効かなくなる)
3. 設定の `tabs`・`panels` で `PAGE_COCKPIT` を使っているときは、`PAGE_BRIDGE` にする。`panels.cockpit` を使っているときは、`panels.bridge` にする。
4. Overview のノードの文字「Cockpit」は、アプリのデータ (`data/overview/nodes.json`) のものなので、変えたいときだけ直す。

### 確かめた

- 参照アプリで、`/` に艦橋のページが出て、サイドメニューに「艦橋」と出た。Cockpit・Overview タブが、これまでどおり動いた。(Overview には、ノード「Bridge」が出た。タブを切り替えると、`?tab=` が変わる)
- 参照アプリを、一時的に古い名前 (`<page.Cockpit/>`・設定の `tabs.PAGE_COCKPIT`・`panels.PAGE_COCKPIT`・`panels.cockpit.Card`・`Monitor`) にして、そのまま動いた。(タブの追加・既定のタブを消す・パネルの差し替えも効いた)
- ビルドした `dist` で、`PAGE_COCKPIT` だけ・`PAGE_BRIDGE` だけ・両方・どちらも無い・ほかのページの設定の 5 つの場合に、`tabs`・`panels` が、上の説明どおりに重なることを確かめた。
- `npm run build`・`ihub-srv check` (参照アプリの `data/` と、`examples/data/`)・`@yanqirenshi/ihub.srv` のテスト (58 件) が通った。
- 参照アプリで、Scrum (`/scrum`) のタブが 4 つ (Repositories・Projects・Account・Help) で、Projects が初めに開く。Account タブの GitHub 接続の部品と、`/account` のページ (`pages.Account`) は、これまでどおり動いた。`?tab=issues` は、Projects になった。
- 外した 4 つの code を設定で指していたときの 4 つの場合 (上の 1. から 4.) を、ビルドした `dist` の `mergeTabs` で確かめた。
- `assemblies/Account` を import しているファイルが、ほかに無いことと、参照アプリのビルド (`react-scripts build`) が通ることを確かめた。
- 確かめていない: GitHub に接続した状態の Cockpit タブ (Issue のカード)。トークンが無いため。(Redux のスライスの改名は、ストアのキー `bridge` を、ページが読めることまで確かめた)

## 0.2.7 (2026-11)

### 追加

- 図の位置と拡大を、ブラウザ (`localStorage`) に自動で覚えて、次に開いたときに戻すようにした。(yanqirenshi/iHub#115)
  - 対象は、ER 図・TM・画面遷移図・システム構成図・Overview の 5 つ。図ごとに別々に覚える。
  - 人ごと・ブラウザごとの記憶で、`data/` は変わらない。鍵は `ihub:{app.name}:view:{図の code}`。(図の code: `er`・`tm`・`std`・`scd`・`overview`。開発中は、どのアプリも `localhost:3000` で開くので、アプリの名前で分けた)
  - 操作が終わったとき (ホイールを止めたとき・ドラッグを離したとき) に覚える。覚えたものが無いとき (初めて開くとき) は、これまでと同じ初めの位置。
  - 覚えた値が壊れているとき・`localStorage` が使えないときは、何も言わずに初めの位置で開く。
  - ほかのタブ・エディタ・git でデータが変わって図を描き直したときは、**初めの位置に戻らず**、覚えた位置で描き直す。(0.2.6 までは、初めの位置に戻った)
  - Overview の、描き直すときに svg の `__zoom` を読んで位置を引き継ぐ処理は、この仕組みに置き換えた。
- `useDiagramView(code)` を export した。アプリが足したパネルの図 (d3.* の `Rectum`) でも、同じように覚えられる。(`const bindView = useDiagramView('dfd'); bindView(rectum);`)

### 変更

- `dependencies` に `@yanqirenshi/assh0le` の `^0.5.9` を足した。(カメラを取り出して戻す `view`・`onViewChange` を持つ版。`package-lock.json` が古いアプリでも、assh0le 0.5.9・d3.svg 0.4.2 以上になる)
- 確かめた: 5 つの図それぞれで、動かして拡大 → ページを読み直す → 同じ位置と拡大で開いた。ほかのタブに移って戻る・ノードのドラッグ・ほかからの変更・インスペクタでの変更 (Overview) の描き直しのあとも、位置は変わらなかった。覚えたものが無いときは、これまでと同じ初めの位置。`app.name` を変えると、位置は混ざらなかった。壊れた値や、`localStorage` が使えないときも、図は出た。

## 0.2.6 (2026-11)

- コードの変更は無い。(`@yanqirenshi/ihub.srv` 0.2.6 と、版をそろえるだけ)
- README の peerDependencies の一覧に、マニュアルの「導入のしかた」の「アプリで入れるパッケージの版」の表へのリンクと、「Node.js は 22 以上」を足した。(`ihub.srv` の `engines` を `>=22` にしたことに合わせた)

## 0.2.5 (2026-11)

### 追加

- 設定に `diagrams` を足した。ER 図・TM 図が、設定の `diagrams.er.grid`・`diagrams.tm.grid` を、d3.er・d3.ter の `new Rectum({ ... })` の `grid` に、そのまま渡す。(例: `diagrams: { er: { grid: { draw: false } }, tm: { grid: { draw: false } } }` でグリッド線を消す。`size`・`span` も、d3 の `grid` の設定として渡せる) ER 図・TM 図は、別々に設定できる。
  - 設定が無いときは、いままでどおり、`grid` を渡さない。(グリッド線が出る)
  - コピー版で、`panels/ER.js`・`TM.js` に `grid: { draw: false }` を足してグリッド線を消していたアプリ (Bokasafn など) が、パネルを差し替えずに移せる。([コピー版からの移行](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/migrate.md) の手順 6 の表)
  - 書き方は、[カスタマイズ](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/customize.md) の「図のグリッド線を消す」と、この README の「図のグリッド線を消す」

### 変更

- `@yanqirenshi/d3.er` を `^0.6.1` にした。(識別子 (階層形式の `identifiers[]`) が、テーブルのカラムの先頭に描かれる。0.6.0 までは、末尾に描かれていた) `ihub-srv migrate-er` が、`column_type` が `ID` の主キーも識別子にするようになった (`@yanqirenshi/ihub.srv` 0.2.5) ので、変換し直したデータでは、主キーが先頭に描かれる。
  - **利用側への影響**: すでに階層形式のデータ (`IDENTIFIER` の識別子を持つ。例: UkiyoSnow) では、識別子が、末尾から先頭に移る。(データの変更は要らない)

## 0.2.4 (2026-11)

### 追加

- Help の 1 枚のスライド (`components/pages/Help/Slide.js`) を、`HelpSlide` として export した。(`import { HelpSlide } from '@yanqirenshi/ihub.core'`) Help を書き換えるアプリが、`help.sections` のセクションで、コアの内部のファイルをアプリに写さずに使える。(既定の Help は、変わらない) 書き方は、[カスタマイズ](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/customize.md) と、[コピー版からの移行](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/migrate.md) の手順 6 の「Help を書き換えていたとき」

### 手順書

- [コピー版からの移行](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/migrate.md) を、iwo.Studio の移行で分かったことに合わせて直した。(iHub#103)
  - 手順 3: 「消すもの」でも、アプリの `src/` が `import` しているもの (`tion`・`@splidejs/react-splide` など) は残す
  - 手順 4: `import` の替え方の表に、`Link`・`GithubOAuth`・`FrameTabs`・`WBSTable`・`parts` のもの・`panels` のもの・`usePageTabs`・`useWbs` を足した。アプリが自分で書いた `src/wbs/P*.js` は、`--only` では替わらず、手で替える。上書きで、アプリが変えたコメントが戻ること
  - 手順 6: Help を `help.sections` に移す例と、アプリの `docs/` (iHub のマニュアルのコピー) の直し方
  - 手順 7: コピーした時期より後の更新で、見た目が変わるところ (WBS の表など)

## 0.2.3 (2026-11)

`ihub-srv migrate-er` (`@yanqirenshi/ihub.srv`) の修正に合わせて、版をそろえた。コードの変更は、雛形だけ。(`migrate-er` の変更は、[ihub.srv の CHANGELOG](https://github.com/yanqirenshi/iHub/blob/main/packages/ihub.srv/CHANGELOG.md))

### 修正

- 雛形の `.env.local.template` (`ihub-srv init --app` が作る) に、GitHub の OAuth の 2 つの変数 (`GITHUB_OAUTH_CLIENT_ID`・`GITHUB_OAUTH_CLIENT_SECRET`) の欄を足した。(OAuth で認証するときだけ要る。これまでは、docs の「GitHub との連携」にだけ書かれていた)

## 0.2.2 (2026-11)

### 追加

- 設計のページ (`PAGE_DESIGN`) の 4 つのパネル (`ui-panels`・`ui-assemblies`・`ui-parts`・`ui-events`) が、`start_id` (この id のノードから下だけの WBS を出す) を、props で受け取れるようにした。(無いときは、これまでと同じ `"1"`。設定なしの設計のページは、変わらない)
- その 4 つのパネルを、`panels` から export した。(`panels.DesignPanels`・`panels.DesignAssemblies`・`panels.DesignParts`・`panels.DesignEvents`)
  - 設定の `panels.PAGE_DESIGN` で、`start_id` を渡して差し替えられる。(これまでは、アプリで、`WBSTable` を使って、パネルの並びを写す必要があった) 書き方は、[カスタマイズ](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/customize.md) と [コピー版からの移行](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/migrate.md) の手順 6

## 0.2.1 (2026-11)

### 修正

- 「リストの key が無い」警告 (`Each child in a list should have a unique "key" prop.`) を、なくした。(画面の見た目と動きは、変わらない)
  - `SystemicDesign` (システミックデザインのページ): セクションに、`label` の `key` を付けた。
  - BPMN のパレット レベル 1 (`Level1`): 表の行に `name`、画像にファイル名の `key` を付けた。
  - BPMN のパレット レベル 2 (`Level2Table`): 見出しのセルに、添字の `key` を付けた。(見出しの定義に、一意な値が無いため)

## 0.2.0 (2026-11)

React 19 に対応し、MUI 5 の重複をなくしました。

### 利用側への影響

- peerDependencies の `react`・`react-dom` を、`^18.3.1 || ^19.0.0` にした。(これまでは `^18.3.1`) **React 18 のままでも、動きます。** React 19 に上げるときは、アプリの `package.json` の `react`・`react-dom` を `^19.0.0` にして、`npm install` する。(`@testing-library/react` を使っているときは、16 以上)
- `tion` (0.2.0)・`@yanqirenshi/menubook` (0.1.0)・`@yanqirenshi/manipulater` (0.1.0)・`sogh` (0.3.0) を、MUI と Emotion を peerDependencies にした版に上げた。これで、`@mui/material` は、アプリの 1 つだけになる。(これまでは、これらが MUI 5 を持ち込んでいたため、MUI 9 のアプリには、MUI 5 も入っていた。`@mui/lab`・`@mui/x-date-pickers` も入らなくなった)
- 最初の `npx ... ihub-srv init --app` に、`--legacy-peer-deps` が要らなくなった。(0.1.x では、`react` が 19 に解決されて、`ERESOLVE` になっていた)
- peerDependencies から `react-router` を消した。(`react-router-dom` が、必要な `react-router` を持ってくる。`react-router` と `react-router-dom` の版がずれて、2 つ入ると、`useParams` が、別のルーターを見て、`/wbs/{id}` のページが空になるため) アプリの `package.json` に `react-router` を書いているときは、消す。
- `@uiw/react-md-editor` を、`dependencies` から消した。(`sogh` 0.3.0 が、自分の `dependencies` に持つようになった)

### 修正

- `FrameWbsNode` が、`react-router` から `useParams` を読んでいたのを、`react-router-dom` からに直した。(ほかの部品と同じ。`react-router` が、`react-router-dom` と別の版で入っていると、`/wbs/{id}` のページが空になった)
- `examples/wbs/P1033.js` も、`react-router` から読んでいた `useParams` を、`react-router-dom` からに直した。(`examples/wbs/` を `src/wbs/` にコピーして使うと、アプリから `react-router` を外したあと、ビルドが止まるため)

### 雛形

- `examples/app/package.template.json` を、React 19 にした。(`@yanqirenshi/ihub.core`・`@yanqirenshi/ihub.srv` は `^0.2.0`、`@yanqirenshi/manipulater` は `^0.1.0`。`react-router` は無くした)

### 動作を確かめた

- React 19.3.1・MUI 9: iHub の参照アプリの全ページ (5 つの図・WBS・Scrum・Help・Account・ドック・サイドメニュー)。`peer` を持たない依存 (`react-measure`・`@splidejs/react-splide`・`@fortawesome/react-fontawesome`・`@yanqirenshi/markdown.sitter`・`@yanqirenshi/beach`・`react-bpmn`・`winbox`) も、動いた。
- React 18 のままの動作は、0.1.x と同じ (コードの変更は、`FrameWbsNode` の import だけ)。

## 0.1.1 (2026-11)

- `tion` を 0.1.3 以降 (`^0.1.3`) にした。`tion` 0.1.3 は、peerDependencies の `react-router-dom` を `^6.0.0 || ^7.0.0` に広げた版で、`react-router-dom` の 7 を使うアプリでも、`overrides` が要らなくなった。(最初の `npx ... ihub-srv init --app` の `--legacy-peer-deps` は、`npx` の一時的な入れ先で `react` が 19 に解決されるため、まだ要る。`package.json` ができたあとの `npm install` には要らない)
- 雛形 (`examples/app/package.template.json`) から、`overrides` を消した。(0.1.0 の雛形で作った `package.json` に、`overrides` が残っていても、害は無い)
- コードの変更は無い。

## 0.1.0 (2026-11)

iHub のコア (`src/ihub/`) を、npm のパッケージにした、最初の版です。
iHub をフォルダごとコピーして使っていたアプリは、[コピー版からの移行](https://github.com/yanqirenshi/iHub/blob/main/docs/src/content/migrate.md) を見てください。

### 切り出し

- `src/ihub/` を、パッケージにした。Babel で変換した ESM を `dist/` に入れて配布する。(`type: module` は付けていない。CRA の webpack で、CommonJS のパッケージの既定の import が壊れるため)
- 公開する名前: `IHub`・`createStore`・`ConfigProvider`・`useConfig`・`resolveConfig`・`pages`・`docPages`・`panels`・`Frame` などの中間の部品・`ItemWbsNode` などの小さな部品・`usePageTabs`・`manegers`・`wbs`・`useWbs`・`sogh`・`dataApi` のフック・`fetchRepositories`・`fetchProjectsV2`。
- 雛形を入れた。(`examples/data`・`examples/wbs`・`examples/app`。`ihub-srv init` / `init --app` がコピーする)

### 設定の形

- アプリは、設定 (`config`) を組み立てて、`<IHub config={config}>` に渡す。コアは、アプリのファイルを import しない。
- 設定の項目: `app`・`menus` (必須)・`menuColors`・`colors`・`operators` (必須)・`wbs` (必須)・`tabs`・`panels`・`help`・`github`。
- 書き込んだ画面の id を送るヘッダー名は、`app.name` から作る。(`X-{app.name}-Client`)
- bulma と `index.css` は、`<IHub>` が読む。アプリの `index.css` は、`<IHub>` の import より後に読む。

### 拡張点

- ページのタブとパネルを、設定の `tabs`・`panels` で、足す・差し替える・消せる。`TabbedPage` を公開した。
- Help の内容を、設定の `help.sections` で差し替えられる。

### ER 図

- ER のテーブルの色 (`color: { base, inner }`) に対応した。(`@yanqirenshi/model.er` 0.2.0・`@yanqirenshi/d3.er` 0.6.0)
  `er/entities.json` に書くと、その色で描かれる。インスペクタ (テーブルの見出しを右クリック) の「背景色 (外枠)」「背景色 (内側)」で書き換えられる。書いていないときは、既定の色。

### GitHub の OAuth

- OAuth のトークン (API サーバーが持つ) を先に使い、無ければ個人用アクセストークン (`github.token`) を使う。
- `GithubOAuth` (認証・切断のボタンと状態) を、Scrum のページの Account タブに出す。公開もしている。
