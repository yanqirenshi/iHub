import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';

// タブとパネルは、ページの定義 (definitions/pages.js の PAGE_CLASSES) にある。(設定の tabs・panels が重なる)
export default function Classes () {
    return <TabbedPage pageId="PAGE_CLASSES"/>;
}
