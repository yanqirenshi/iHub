import Box from '@mui/material/Box';

// WBS のページで、枠 (Container) の外側に、左右の余白を取る。(公開しない)
// 窓が狭いときに、中身が、左のサイドメニューと右のドックの下にならないようにする。
// 余白は、艦橋の Monitor・Schedule と同じ 111px。(サイドメニューは、左から 8〜73px)
// 枠の外側に取るので、窓が広いとき (枠の幅 + 左右の余白より広いとき) は、枠の幅も位置も変わらない。
//
// 使っている所:
//   1. WBS の表 (WBSTable)。(0.13.1 から。yanqirenshi/iHub#267)
//      pages/Wbs.js・panels/Wbs.js・panels/design/ の 4 つ・FrameWbsNode・FrameWbsNodeTabs
//   2. WBS のノードのページの、見出し (HeadWbsPage)・追加のフォーム (AddWbsNode)・タブ (TabsSearchParam)。(0.13.2 から。yanqirenshi/iHub#275)
//      FrameWbsNode・FrameWbsNodeTabs
//      部品そのものは変えずに、frame の側で包む。frame の children (利用側が渡す中身) は、包まない。
//
//   <WbsGutter>
//     <Container maxWidth="lg"> … </Container>
//   </WbsGutter>
export const WBS_GUTTER = '111px';

export default function WbsGutter ({ children }) {
    return (
        <Box sx={{ px: WBS_GUTTER }}>
          {children}
        </Box>
    );
}
