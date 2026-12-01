import React from 'react';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import Frame from '../../assemblies/frames/Frame.js';
import HeadWbsPage, { headAlignOf } from '../../parts/HeadWbsPage.js';
import WBSTable from '../../assemblies/WBSTable.js';
import TabsSearchParam from '../../assemblies/TabsSearchParam.js';

import { useWbs } from '../../../manegers/wbs.js';
import WbsTableGutter from '../WbsTableGutter.js';

// props:
//   tabs・tab・onChangeTab … タブ (TabsSearchParam に渡す。tab が選んでいるタブの code)
//   centered   … タブを中央寄せにする。(省略したときは、左寄せ)
//   tabsProps  … タブ (MUI の Tabs) に渡す props。(TabsSearchParam を参照)
//   maxWidth   … 内容の幅。(省略したときは "lg")
//   showWbsTable … false のとき、WBS の表 (WBSTable) を出さない。(省略したときは、出す)
//   headAlign    … 見出し (HeadWbsPage) の寄せ。'left'・'center'・'right' のどれか。(省略したときと、ほかの値のときは 'center')
export default function FrameWbsNodeTabs (props) {
    const tabs = props.tabs;
    const tab  = props.tab;
    const onChangeTab = props.onChangeTab;

    const children = props.children;
    const maxWidth = props.maxWidth || "lg";
    const showWbsTable = props.showWbsTable ?? true;
    const headAlign = headAlignOf(props.headAlign, 'center');

    const wbs = useWbs();

    if (!props.wbs_node) return null;

    // ノードのページ (pages.WbsNode) が渡す wbs_node は、データのレコードそのままで、_id と _class が無い。
    // WBS (manegers/wbs.js) から、id で引き直す。(_id を持つノードを渡されたときも、同じ id で引ける。引けないときは、渡されたものを使う)
    const wbs_node = wbs.get(props.wbs_node._id ?? props.wbs_node.id) || props.wbs_node;

    return (
        <Frame>
          <Box sx={{height:'100%', overflow:'auto'}}>
            <HeadWbsPage value={wbs_node} align={headAlign}/>

            <Container maxWidth={maxWidth}>
              <TabsSearchParam tabs={tabs} value={tab} onChange={onChangeTab}
                               centered={props.centered} tabsProps={props.tabsProps}/>
            </Container>

            {children}

            {/* 窓が狭いときに、表がサイドメニューとドックの下にならないように、枠の外側に余白を取る (#267) */}
            {showWbsTable &&
             <WbsTableGutter>
               <Container maxWidth={maxWidth} sx={{pt:11, mb:33}}>
                 <Box>
                   <WBSTable start_id={wbs_node._id ?? wbs_node.id}/>
                 </Box>
               </Container>
             </WbsTableGutter>}
          </Box>
        </Frame>
    );
}
