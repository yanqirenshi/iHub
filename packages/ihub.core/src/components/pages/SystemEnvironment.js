import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';

// タブとパネルは、ページの定義 (definitions/pages.js の PAGE_SYSTEMS) にある。(設定の tabs・panels が重なる)
export default function SystemEnvironment () {
    return <TabbedPage pageId="PAGE_SYSTEMS"/>;
}
