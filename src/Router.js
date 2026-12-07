import React from 'react';
// アプリが手書きでルートを足すときだけ使う。
// import { Route } from 'react-router-dom';

import { PageRoutes } from '@yanqirenshi/ihub.core';

// ルートは、ページの定義 (ihub.core の PAGE_DEFS と、data/ui/pages) の path から作る。
// アプリが手書きで足すルートは、<PageRoutes> の中に <Route> で書く。(定義のルートより先に見る)
//
//   <PageRoutes>
//     <Route path='/my-page' element={<MyPage/>} />
//   </PageRoutes>
export default function Router () {
    return <PageRoutes/>;
}
