# PageRoutes

ページの定義から、ルート (`<Routes>`) を作ります。(0.17.0 以降)
アプリの `src/Router.js` は、これ 1 つにできます。

- ソース: `packages/ihub.core/src/components/assemblies/PageRoutes.js`

ルートは、ページの定義 (ihub.core の `PAGE_DEFS` に、data/ の `ui/pages` を重ねたもの) の `path` から作ります。

| ページの `frame` | 描くもの |
|---|---|
| `"tabs"` | [TabbedPage](#/components/assemblies/TabbedPage) (`pageId` は、ページの id) |
| `"component"` | ページの登録表 (ihub.core のものと、設定の `registry.pages`) の、`component` の名前の部品。無い名前のときは、枠は出したまま、「ページの部品 "X" がありません。」と出ます |

`<PageRoutes>` の中に書いた `<Route>` は、定義のルートより先に見ます。
同じ `path` なら、手書きが勝ちます。
どのルートにも合わない URL は、何も描きません。
`path` の書き方・重なり・ページの id の一覧は、[カスタマイズ](#/customize) の「ページの URL (path) とルート」を見てください。

## import のしかた

```jsx
import { PageRoutes } from '@yanqirenshi/ihub.core';
```

## props

| 名前 | 型 | 必須 | 内容 |
|---|---|---|---|
| `children` | `<Route>` | - | アプリが手書きで足すルート。定義のルートより先に見ます |

## 使い方の例

```jsx
import React from 'react';
import { Route } from 'react-router-dom';
import { PageRoutes } from '@yanqirenshi/ihub.core';
import MyPage from './components/pages/MyPage.js';

export default function Router () {
    return (
        <PageRoutes>
          <Route path='/my-page' element={<MyPage/>} />
        </PageRoutes>
    );
}
```

手書きのルートが無いときは、`<PageRoutes/>` だけです。

## 注意

- `<IHub>` の中で使ってください。(設定 (`registry.pages`) と、API サーバーから読み込んだ `data/ui/pages` を使うためです)
- `data/ui/pages` が無いとき・古い ihub.srv のときは、ihub.core の既定のページだけで、ルートを作ります。
- `path` を持つページを足すのは、data/ か、`<PageRoutes>` の中の `<Route>` です。設定 (`config`) には、ページ (`path`) を書く場所は、まだありません。
