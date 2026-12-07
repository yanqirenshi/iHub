import React from 'react';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';

import Frame from '../assemblies/frames/Frame.js';

// ページの定義 (definitions/pages.js・data/ui/pages) の component の名前が、ページの登録表 (pages/registry.js・registry.pages) に無いときの知らせ。(公開しない)
// 書き間違いにすぐ気づけるよう、枠 (サイドメニュー) は出したまま、中身にこの知らせを出す。ほかのページは、そのまま動く。
// 見た目は、パネルの UnknownPanel に合わせる。
//
//   name … 見つからなかった部品の名前
export default function UnknownPage ({ name }) {
    React.useEffect(()=> {
        console.warn(`ページの部品 "${name}" がありません。(ページの定義の component の名前を確かめてください)`);
    }, [name]);

    return (
        <Frame>
          <Box sx={{ pt: 2, px: '111px' }}>
            <Alert severity="warning" sx={{ whiteSpace: 'pre-wrap' }}>
              <AlertTitle>{`ページの部品 "${name}" がありません。`}</AlertTitle>
              ページの定義の component の名前が、ページの登録表に無いか、書き間違いです。{'\n\n'}
              アプリの部品は、設定の registry.pages ({'{ 名前: 部品 }'}) で足せます。
            </Alert>
          </Box>
        </Frame>
    );
}
