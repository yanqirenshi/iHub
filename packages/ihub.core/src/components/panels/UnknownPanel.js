import React from 'react';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';

// タブの定義 (definitions/pages.js・設定の tabs) が指す名前のパネルが、登録表 (panels/registry.js) に無いときの知らせ。(公開しない)
// 書き間違いにすぐ気づけるよう、タブは出したまま、中身にこの知らせを出す。ほかのタブ・ページは、そのまま動く。
// 見た目は、図の DiagramBoundary の知らせに合わせる。(左右に余白を取った Alert)
//
//   name … 見つからなかったパネルの名前
export default function UnknownPanel ({ name }) {
    React.useEffect(()=> {
        console.warn(`パネル "${name}" がありません。(タブの定義の panel の名前を確かめてください)`);
    }, [name]);

    return (
        <Box sx={{ width: '100%', height: '100%', pt: 2, px: '111px', boxSizing: 'border-box', overflow: 'auto' }}>
          <Alert severity="warning" sx={{ whiteSpace: 'pre-wrap' }}>
            <AlertTitle>{`パネル "${name}" がありません。`}</AlertTitle>
            タブの定義の panel の名前が、パネルの登録表に無いか、書き間違いです。{'\n\n'}
            設定の panels[ページの id][タブの code] に部品を渡すと、そのタブだけ差し替えられます。(ほかのタブ・ページには、そのまま移れます)
          </Alert>
        </Box>
    );
}
