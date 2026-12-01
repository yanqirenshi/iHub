import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import {H, S} from 'tion';

import { descriptionParagraphs } from '../../manegers/wbsDescription.js';

const ALIGNS = ['left', 'center', 'right'];

// 見出しの寄せ (value) を、ALIGNS のどれかにする。ALIGNS に無いとき (省略したときも) は、fallback を返す。
// FrameWbsNode・FrameWbsNodeTabs も、headAlign を決めるのに使う。
export function headAlignOf (value, fallback) {
    return ALIGNS.includes(value) ? value : fallback;
}

// props:
//   value … WBS のノード。(_class・name・description を出す。description が配列なら、段落ごとに全部)
//   align … 見出しの寄せ。'left'・'center'・'right' のどれか。(省略したときと、ほかの値のときは 'left')
export default function HeadWbsPage (props) {
    const wbs_node = props.value;
    const align = headAlignOf(props.align, 'left');

    return (
        <Box>
          <Container maxWidth="lg" sx={{pt:5, textAlign: align}}>
            <S>{wbs_node._class}</S>
            <H>{wbs_node.name}</H>
            <Description value={wbs_node.description}/>
          </Container>
        </Box>
    );
}

// 段落と段落の間の空き。(MUI の spacing。1 = 8px)
const PARAGRAPH_GAP = 1;

// 説明。(0.13.0 から。yanqirenshi/iHub#260)
//   配列 … 要素ごとに 1 つの段落 (S) にして、上から順に、全部を出す。空の文字列は、段落にしない。
//          段落が 1 つも無い (空の配列など) ときは、説明が無いときと同じに出す。
//   文字列・無い … これまでどおり、S を 1 つ。(DOM も変えない)
// 寄せは、親の Container の textAlign が、全部の段落に効く。
function Description (props) {
    const paragraphs = descriptionParagraphs(props.value);

    if (paragraphs===null)
        return <S>{props.value}</S>;

    if (paragraphs.length===0)
        return <S>{undefined}</S>;

    return paragraphs.map((text, i)=> (
        <S key={i} sx={i===0 ? undefined : {mt: PARAGRAPH_GAP}}>{text}</S>
    ));
}
