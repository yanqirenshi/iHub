import React from 'react';

import { useConfig } from '../../config.js';
import { usePageTabs } from '../../hooks/usePageTabs.js';

import Frame from './frames/FrameTabs.js';
import PANEL_REGISTRY from '../panels/registry.js';
import UnknownPanel from '../panels/UnknownPanel.js';
import { panelKey, resolvePanel } from '../../definitions/tabs.js';
import { CurrentPageContext } from './CurrentPageContext.js';

// タブのあるページ。
// pageId のタブ (usePageTabs) を出し、選んだタブの code のパネルを描く。
//
//   pageId … ページの id (PAGE_DATA など)。タブは usePageTabs(pageId) で決まる
//   panels … タブの code → パネルの部品の表。(省略できる。ihub.core のページは、ページの定義 definitions/pages.js のタブの panel (登録表の名前) で引くので、渡さない)
//
// パネルは、次の順で引く。(definitions/tabs.js の resolvePanel)
//   1. 設定の panels[pageId][code]
//   2. この panels[code]
//   3. 登録表の、タブの panel の名前。(ihub.core の登録表 panels/registry.js に、設定の registry.panels を合わせたもの)
//   4. どれも無いとき: タブに panel の名前があれば、「パネル "名前" がありません」の知らせ (UnknownPanel)。panel の名前も無ければ、何も出さない
//
// パネルの部品は ({ ...tab.props, tab })=> 部品。tab は、選んだタブ ({ code, label, panel, props })。props は、タブの定義の props (WBS の start_id など)。
// タブを切り替えると、パネルは作り直す。(同じパネルを別の props で出す 2 つのタブでも、表が残らない。key は panelKey。#308)
// 部品は、描画のたびに作り直さない。(モジュールの中で 1 つだけ作る)
export default function TabbedPage ({ pageId, panels }) {
    const { panels: panels_config, registry } = useConfig();
    // ihub.core の登録表に、アプリの registry.panels を合わせる。(名前のぶつかりは、resolveConfig が止めている)
    const panel_registry = React.useMemo(()=> ({ ...PANEL_REGISTRY, ...registry.panels }), [registry]);
    const [tabs, changeTabs] = usePageTabs(pageId);

    const tab = tabs.list.find(t=> t.code===tabs.selected);
    const { Panel, missing } = resolvePanel(tab, {
        config_panels: panels_config[pageId],
        props_panels: panels,
        registry: panel_registry,
    });

    // どのページかを、Frame に知らせる。(サイドメニューの強調。手書きの Router.js で pages.Data などを並べているアプリでも効く)
    return (
        <CurrentPageContext.Provider value={pageId}>
          <Frame tabs={tabs}
                 onChangeTabs={changeTabs}>
            {Panel && <Panel key={panelKey(tab)} {...tab.props} tab={tab}/>}
            {!Panel && missing && <UnknownPanel name={missing}/>}
          </Frame>
        </CurrentPageContext.Provider>
    );
}
