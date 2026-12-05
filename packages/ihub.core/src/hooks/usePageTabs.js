import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { useConfig } from '../config.js';
import { mergeTabs } from '../definitions/tabs.js';
import { PAGE_DEFS } from '../definitions/pages.js';

// mergeTabs は、import を持たない素のファイル (definitions/tabs.js) に移した。(node --test で検査するため)
// 公開している名前 (usePageTabs.js の mergeTabs) は、これまでどおり。(#301)
export { mergeTabs };

// pageId のページのタブ。(既定は、ページの定義 PAGE_DEFS[pageId].tabs。設定の tabs[pageId] で、足す・差し替える・消す)
export function usePageTabs (pageId) {
    const [searchParams, setSearchParams] = useSearchParams();
    const { tabs: tabs_config } = useConfig();

    const def = React.useMemo(()=> mergeTabs(PAGE_DEFS[pageId]?.tabs, tabs_config[pageId]),
                              [pageId, tabs_config]);

    const param = searchParams.get('tab');
    const selected = def.list.some(t=> t.code===param) ? param : def.selected;

    const tabs = { ...def, selected };

    const changeTabs = (newTabs)=> {
        searchParams.set('tab', newTabs.selected);
        setSearchParams(searchParams);
    };

    return [tabs, changeTabs];
}
