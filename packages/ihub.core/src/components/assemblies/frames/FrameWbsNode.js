import React from 'react';
import { useParams } from 'react-router-dom';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import Frame from '../../assemblies/frames/Frame.js';
import HeadWbsPage, { headAlignOf } from '../../parts/HeadWbsPage.js';
import WBSTable from '../../assemblies/WBSTable.js';
import AddWbsNode from '../../assemblies/AddWbsNode.js';

import { useWbs } from '../../../manegers/wbs.js';
import WbsTableGutter from '../WbsTableGutter.js';

// props:
//   maxWidth     … 追加のフォームと WBS の表の幅。(省略したときは "lg")
//   showWbsTable … false のとき、WBS の表 (WBSTable) を出さない。(省略したときは、出す)
//   headAlign    … 見出し (HeadWbsPage) の寄せ。'left'・'center'・'right' のどれか。(省略したときと、ほかの値のときは 'center')
export default function FrameWbsNode (props) {
    const children = props.children;
    const maxWidth = props.maxWidth || "lg";
    const showWbsTable = props.showWbsTable ?? true;
    const headAlign = headAlignOf(props.headAlign, 'center');

    const params = useParams();

    const wbs_node = useWbs().get(params.wbs_id);

    if (!wbs_node)
        return null;

    return (
        <Frame>
          <Box sx={{height:'100%', overflow:'auto'}}>
            <HeadWbsPage value={wbs_node} align={headAlign}/>

            {children}

            {/* 追加のフォームは、これまでどおりの枠に置く。(表の余白 (#267) の分は、動かさない) */}
            <Container maxWidth={maxWidth} sx={{pt:11, mb: showWbsTable ? 0 : 33}}>
              <AddWbsNode parent={wbs_node}/>
            </Container>

            {/* 窓が狭いときに、表がサイドメニューとドックの下にならないように、枠の外側に余白を取る (#267)
                枠の幅 (maxWidth) と、上下の空き (フォームとのあいだは 0、下は 33) は、これまでと同じ */}
            {showWbsTable &&
             <WbsTableGutter>
               <Container maxWidth={maxWidth} sx={{mb:33}}>
                 <Box>
                   <WBSTable start_id={wbs_node._id}/>
                 </Box>
               </Container>
             </WbsTableGutter>}
          </Box>
        </Frame>
    );
}
