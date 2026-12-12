import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { useConfig } from '../config.js';
import { mergeTabs, pageTabs, checkLocalPages } from '../definitions/tabs.js';
import { useGetDataQuery } from '../redux/api/dataApi.js';
import { PAGE_DEFS } from '../definitions/pages.js';

// mergeTabs は、import を持たない素のファイル (definitions/tabs.js) に移した。(node --test で検査するため)
// 公開している名前 (usePageTabs.js の mergeTabs) は、これまでどおり。(#301)
export { mergeTabs };

// pageId のページのタブ。(既定は、ページの定義 PAGE_DEFS[pageId].tabs に、設定の tabs[pageId]、data/ の ui/pages、local/pages の順に重ねる。右ほど強い。
// 重ね方は mergeTabs。足す・重ねる・消す。ui/pages が無い (undefined。古い ihub.srv・ファイルが無い) ときは、既定と設定のまま。yanqirenshi/iHub#310)
export function usePageTabs (pageId) {
    const [searchParams, setSearchParams] = useSearchParams();
    const { tabs: tabs_config } = useConfig();
    const data_pages = useGetDataQuery().data?.collections?.['ui/pages'];
    // 自分だけのタブの表示と並び (local/pages)。いちばん最後に重ねる。古い ihub.srv・ファイルが無い (undefined・{}) ときは、無いのと同じ
    const local_pages = useGetDataQuery().data?.collections?.['local/pages'];

    // ファイル全体が合わない形のときは、warn を 1 行出して、無いのと同じにする。(local/pages が変わったときだけ)
    React.useMemo(()=> checkLocalPages(local_pages), [local_pages]);

    const def = React.useMemo(()=> pageTabs(pageId, { defs: PAGE_DEFS, config_tabs: tabs_config, data_pages, local_pages }),
                              [pageId, tabs_config, data_pages, local_pages]);

    const param = searchParams.get('tab');
    const selected = def.list.some(t=> t.code===param) ? param : def.selected;

    const tabs = { ...def, selected };

    const changeTabs = (newTabs)=> {
        searchParams.set('tab', newTabs.selected);
        setSearchParams(searchParams);
    };

    return [tabs, changeTabs];
}
