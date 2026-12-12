import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Radio from '@mui/material/Radio';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import S from '@mui/material/Typography';

import { useConfig } from '../../../config.js';
import { useGetDataQuery, usePatchCollectionMutation } from '../../../redux/api/dataApi.js';
import { PAGE_DEFS } from '../../../definitions/pages.js';
import { pageTabsWithSources, isProtectedTab } from '../../../definitions/tabs.js';
import {
    startDraft, hideTab, showTab, moveTab, selectTab, canHide, canMove,
    draftToLocalPage, draftChanged, checkLocalPage, localPagePatch, saveErrorMessage,
} from '../../../definitions/localPages.js';

const COLLECTION = 'local/pages';
const quiet = ()=> {};

// 1 ページのタブを、自分だけの表示にする。(local/pages。yanqirenshi/iHub#328 の 4-B)
//   できること: タブの表示/非表示・並べ替え (上へ・下へ)・初めに開くタブ・元に戻す (そのページの local/pages を消す)
//   できないこと: label・パネル・props・タブを足す・path (自分だけで変わると、リンクや話が通じなくなるため)
// 編集は、画面の中の下書きで持つ。「保存」を押すと、既定との差分だけを、1 回だけ PATCH する。
//   PATCH には、下書きを始めたときの ETag を If-Match で付ける。そのあとにほかで変更されていたら、412 で止まる。
// Pages タブ (PAGE_ACCOUNT の pages) は、隠せない・動かせない (操作を出さない)。
// このページ (page_id) を選び直すと、下書きは捨てる。(呼ぶ側が key に page_id を付ける)
export default function PageTabsEditor ({ page_id }) {
    const { tabs: config_tabs } = useConfig();
    const collections = useGetDataQuery().data;
    const data_pages = collections?.collections?.['ui/pages'];
    const local_pages = collections?.collections?.[COLLECTION];
    const etag = collections?.etags?.[COLLECTION];

    const [patchCollection, { isLoading }] = usePatchCollectionMutation();

    // 下書き。まだ何も変えていないときは null。(始めたときの ETag も、いっしょに持つ)
    const [work, setWork] = React.useState(null);
    const [message, setMessage] = React.useState(null);

    const { base, effective } = React.useMemo(()=> {
        const opts = { defs: PAGE_DEFS, config_tabs, data_pages, warn: quiet };

        return {
            base: pageTabsWithSources(page_id, opts),
            effective: pageTabsWithSources(page_id, { ...opts, local_pages }),
        };
    }, [page_id, config_tabs, data_pages, local_pages]);

    if (base.tabs.list.length===0)
        return null;

    const current = startDraft(page_id, { base, effective });
    const draft = work?.draft ?? current;

    const changed = !!work && draftChanged(base, effective, draft);
    const stale = !!work && work.etag!==etag;
    const page = draftToLocalPage(base, draft);
    const errors = checkLocalPage(page_id, page, base);
    const has_local = local_pages!==null && typeof local_pages==='object' && !Array.isArray(local_pages) && page_id in local_pages;
    const raw_page = has_local ? local_pages[page_id] : undefined;

    const edit = (operation)=> {
        setMessage(null);
        setWork({ draft: operation(draft), etag: work?.etag ?? etag });
    };

    const reload = ()=> {
        setMessage(null);
        setWork(null);
    };

    const write = async (next_page)=> {
        setMessage(null);

        try {
            await patchCollection({ name: COLLECTION, patch: localPagePatch(page_id, next_page, raw_page), etag: work?.etag ?? etag }).unwrap();

            setWork(null);
            setMessage({ severity: 'success', text: next_page ? '保存しました。' : '元に戻しました。(自分だけの表示を消しました)' });
        } catch (e) {
            setMessage({ severity: 'error', text: saveErrorMessage(e) });
        }
    };

    const label_of = (code)=> base.tabs.list.find(t=> t.code===code)?.label ?? '';

    return (
        <Box sx={{ mt: 3 }}>
          <S variant="subtitle1">自分だけの表示</S>
          <S component="div" variant="body2">
            このページのタブを、自分だけ、隠す・並べ替える・初めに開くタブを決められます。(ほかの人には、変わりません。data/local/pages.json に、既定との違いだけを書きます)
          </S>

          <TableContainer sx={{ mt: 1, maxWidth: '100%' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>code</TableCell>
                  <TableCell>label</TableCell>
                  <TableCell align="center">初めに開く</TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {draft.order.map(code=> {
                    const hidden = draft.hidden.includes(code);
                    const guarded = isProtectedTab(page_id, code);

                    return (
                        <TableRow key={code} sx={hidden ? { opacity: 0.6 } : undefined}>
                          <TableCell>{code}{hidden && <Chip size="small" label="隠す" sx={{ ml: 0.5 }}/>}</TableCell>
                          <TableCell>{label_of(code)}</TableCell>
                          <TableCell align="center">
                            <Radio size="small" checked={draft.selected===code} disabled={hidden}
                                   onChange={()=> edit(d=> selectTab(d, code))}
                                   slotProps={{ input: { 'aria-label': `${code} を初めに開く` } }}/>
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {guarded
                             ? <Chip size="small" variant="outlined" label="守るタブ (隠せません)"/>
                             : (
                                 <>
                                   <Button size="small" disabled={!canMove(draft, code, -1)} onClick={()=> edit(d=> moveTab(d, code, -1))}>上へ</Button>
                                   <Button size="small" disabled={!canMove(draft, code, 1)} onClick={()=> edit(d=> moveTab(d, code, 1))}>下へ</Button>
                                   {hidden
                                    ? <Button size="small" onClick={()=> edit(d=> showTab(d, code))}>出す</Button>
                                    : <Button size="small" disabled={!canHide(draft, code)} onClick={()=> edit(d=> hideTab(d, code))}>隠す</Button>}
                                 </>
                             )}
                          </TableCell>
                        </TableRow>
                    );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button size="small" variant="contained" disabled={!changed || errors.length > 0 || stale || isLoading} onClick={()=> write(page)}>保存</Button>
            <Button size="small" disabled={!work || isLoading} onClick={reload}>変更を捨てる</Button>
            <Button size="small" color="warning" disabled={!has_local || isLoading} onClick={()=> write(null)}>元に戻す (このページの自分だけの表示を消す)</Button>
          </Box>

          {stale && (
              <Alert severity="warning" sx={{ mt: 1 }} action={<Button size="small" color="inherit" onClick={reload}>読み込み直す</Button>}>
                編集を始めたあとに、ほかで変更されました。読み込み直してください。(いまの変更は捨てられます)
              </Alert>
          )}

          {errors.length > 0 && (
              <Alert severity="error" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>{errors.join('\n')}</Alert>
          )}

          {message && (
              <Alert severity={message.severity} sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>{message.text}</Alert>
          )}
        </Box>
    );
}
