import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';

// タブとパネルは、ページの定義 (definitions/pages.js の PAGE_ORGANIZATIONS) にある。(設定の tabs・panels が重なる)
export default function Organizations () {
    return <TabbedPage pageId="PAGE_ORGANIZATIONS"/>;
}
