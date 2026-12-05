import React from 'react';

import TabbedPage from '../assemblies/TabbedPage.js';
import { Overview, Schedule } from '../panels/bridge/index.js';
import CockpitCards from '../panels/bridge/components/Cockpit.js';

// タブの code → パネルの部品。(設定の panels.PAGE_BRIDGE が重なる。古い名前の panels.PAGE_COCKPIT も効く。config.js)
// CockpitCards は、panels/bridge/components/Cockpit.js に移した。(#301)
const PANELS = {
    cockpit: CockpitCards,
    overview: Overview,
    schedule: Schedule,
};

// 艦橋のページ。(古い名前は pages.Cockpit。pages/index.js)
export default function Bridge () {
    return <TabbedPage pageId="PAGE_BRIDGE" panels={PANELS}/>;
}
