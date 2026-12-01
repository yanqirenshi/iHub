import React from 'react';

import Frame from '../assemblies/frames/Frame.js';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import WBSTable from '../assemblies/WBSTable.js';
import WbsTableGutter from '../assemblies/WbsTableGutter.js';

export default function Wbs () {
    return (
        <Frame>
          <Box sx={{overflow:'auto', height:'100%'}}>
            {/* 窓が狭いときに、表がサイドメニューとドックの下にならないように、枠の外側に余白を取る (#267) */}
            <WbsTableGutter>
              <Container maxWidth="lg" sx={{pt:5, pb:33}}>
                <Box>
                  <WBSTable/>
                </Box>
              </Container>
            </WbsTableGutter>
          </Box>
        </Frame>
    );
}
