import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';

// タブとパネルは、ページの定義 (definitions/pages.js の PAGE_DEVOPS) にある。(設定の tabs・panels が重なる)
export default function DevOps () {
    return <TabbedPage pageId="PAGE_DEVOPS"/>;
}
