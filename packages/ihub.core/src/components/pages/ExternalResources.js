import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';

// タブとパネルは、ページの定義 (definitions/pages.js の PAGE_EXTERNAL_RESOURCES) にある。(設定の tabs・panels が重なる)
export default function ExternalResources () {
    return <TabbedPage pageId="PAGE_EXTERNAL_RESOURCES"/>;
}
