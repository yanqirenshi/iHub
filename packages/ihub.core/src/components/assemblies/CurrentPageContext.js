import React from 'react';

// いま出しているページの id (PAGE_*) を、Frame に知らせる。(サイドメニューで強調する項目を、ページの id で決めるため。yanqirenshi/iHub#322)
// <PageRoutes> が、定義から作ったルートのページ全部を、TabbedPage が、自分の pageId で包む。
// アプリが手書きした <Route> のページには無い。(Frame は、URL から決める)
export const CurrentPageContext = React.createContext(null);

// いま出しているページの id。無いときは null。
export function useCurrentPageId () {
    return React.useContext(CurrentPageContext);
}
