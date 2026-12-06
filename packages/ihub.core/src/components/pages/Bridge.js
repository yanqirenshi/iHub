import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';

// タブとパネルは、ページの定義 (definitions/pages.js の PAGE_BRIDGE) にある。(設定の tabs・panels が重なる)
// 艦橋のページ。(古い名前は pages.Cockpit。pages/index.js)
export default function Bridge () {
    return <TabbedPage pageId="PAGE_BRIDGE"/>;
}
