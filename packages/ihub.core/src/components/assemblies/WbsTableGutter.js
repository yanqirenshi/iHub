import Box from '@mui/material/Box';

// WBS の表 (WBSTable) の枠 (Container) の外側に、左右の余白を取る。(0.13.1 から。yanqirenshi/iHub#267)
// 窓が狭いときに、表 (「Wp」のボタン・Code の列・「Columns」の一覧) が、左のサイドメニューと右のドックの下にならないようにする。
// 余白は、艦橋の Monitor・Schedule と同じ 111px。(サイドメニューは、左から 8〜73px)
// 枠の外側に取るので、窓が広いとき (枠の幅 + 左右の余白より広いとき) は、枠の幅も位置も変わらない。
// WBSTable を置いている 8 つの所 (pages/Wbs.js・panels/Wbs.js・panels/design/ の 4 つ・FrameWbsNode・FrameWbsNodeTabs) で使う。(公開しない)
//
//   <WbsTableGutter>
//     <Container maxWidth="lg"> … <WBSTable/> … </Container>
//   </WbsTableGutter>
export const WBS_TABLE_GUTTER = '111px';

export default function WbsTableGutter ({ children }) {
    return (
        <Box sx={{ px: WBS_TABLE_GUTTER }}>
          {children}
        </Box>
    );
}
