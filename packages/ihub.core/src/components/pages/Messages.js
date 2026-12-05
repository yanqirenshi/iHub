import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';

// タブとパネルは、ページの定義 (definitions/pages.js の PAGE_MESSAGES) にある。(設定の tabs・panels が重なる)
export default function Messages () {
    return <TabbedPage pageId="PAGE_MESSAGES"/>;
}
