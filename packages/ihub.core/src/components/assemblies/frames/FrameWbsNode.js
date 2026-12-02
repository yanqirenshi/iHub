import React from 'react';
import { useParams } from 'react-router-dom';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import Frame from '../../assemblies/frames/Frame.js';
import HeadWbsPage, { headAlignOf } from '../../parts/HeadWbsPage.js';
import WBSTable from '../../assemblies/WBSTable.js';
import AddWbsNode from '../../assemblies/AddWbsNode.js';

import { useWbs } from '../../../manegers/wbs.js';
import WbsGutter from '../WbsGutter.js';

// props:
//   maxWidth     … 追加のフォームと WBS の表の幅。(省略したときは "lg")
//   showWbsTable … false のとき、WBS の表 (WBSTable) を出さない。(省略したときは、出す)
//   headAlign    … 見出し (HeadWbsPage) の寄せ。'left'・'center'・'right' のどれか。(省略したときと、ほかの値のときは 'center')
// 見出し・追加のフォーム・WBS の表は、枠の外側に、左右 111px の余白 (WbsGutter) を取る。(表は 0.13.1、見出しとフォームは 0.13.2 から)
// children は、余白の外に置く。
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
            {/* 窓が狭いときに、見出しがサイドメニューとドックの下にならないように、枠の外側に余白を取る (#275) */}
            <WbsGutter>
              <HeadWbsPage value={wbs_node} align={headAlign}/>
            </WbsGutter>

            {/* 利用側が渡す中身は、包まない。(窓いっぱいに使う中身があるため。余白は、利用側が決める) */}
            {children}

            {/* 追加のフォーム (#275) と表 (#267) も、同じ余白の中に置く。
                枠の幅 (maxWidth) と、上下の空き (フォームの上は 11、表とのあいだは 0、下は 33) は、これまでと同じ */}
            <WbsGutter>
              <Container maxWidth={maxWidth} sx={{pt:11, mb: showWbsTable ? 0 : 33}}>
                <AddWbsNode parent={wbs_node}/>
              </Container>

              {showWbsTable &&
               <Container maxWidth={maxWidth} sx={{mb:33}}>
                 <Box>
                   <WBSTable start_id={wbs_node._id}/>
                 </Box>
               </Container>}
            </WbsGutter>
          </Box>
        </Frame>
    );
}
