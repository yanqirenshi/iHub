import React from 'react';
import { Routes, Route } from 'react-router-dom';

import { useConfig } from '../../config.js';
import { useGetDataQuery } from '../../redux/api/dataApi.js';
import { PAGE_DEFS } from '../../definitions/pages.js';
import { pageRoutes } from '../../definitions/routes.js';

import PAGE_REGISTRY from '../pages/registry.js';
import UnknownPage from '../pages/UnknownPage.js';
import TabbedPage from './TabbedPage.js';
import { CurrentPageContext } from './CurrentPageContext.js';

// ページの定義から、ルート (<Routes>) を作る。アプリの Router.js は、これ 1 つにできる。(yanqirenshi/iHub#316)
//
//   <PageRoutes>
//     <Route path='/my-page' element={<MyPage/>} />   … アプリが手書きで足すルート。定義のルートより先に置く (同じ path なら、これが勝つ)
//   </PageRoutes>
//
// ルートは、ページの定義 (PAGE_DEFS → data/ui/pages。definitions/routes.js の pageRoutes) の path から作る。
//   frame: 'tabs'      … <TabbedPage pageId/>
//   frame: 'component' … ページの登録表 (ihub.core のもの + 設定の registry.pages) の、component の名前の部品。無い名前は、知らせ (UnknownPage)
// データ (data/) は DataGate が読み終えてから描くので、ここでは、data/ui/pages がそろっている。(古い ihub.srv で無いときは、既定のまま)
export default function PageRoutes ({ children }) {
    const { registry } = useConfig();
    const data_pages = useGetDataQuery().data?.collections?.['ui/pages'];

    const page_registry = React.useMemo(()=> ({ ...PAGE_REGISTRY, ...registry.pages }), [registry]);
    const routes = React.useMemo(()=> pageRoutes({ defs: PAGE_DEFS, data_pages }), [data_pages]);

    return (
        <Routes>
          {children}
          {routes.map(route=> {
              // どのページかを、Frame に知らせる。(サイドメニューの強調。CurrentPageContext)
              const element = route.frame==='tabs'
                    ? <TabbedPage pageId={route.page_id}/>
                    : (page_registry[route.component] ? React.createElement(page_registry[route.component]) : <UnknownPage name={route.component}/>);

              return <Route key={route.path}
                            path={route.path}
                            element={<CurrentPageContext.Provider value={route.page_id}>{element}</CurrentPageContext.Provider>} />;
          })}
        </Routes>
    );
}
