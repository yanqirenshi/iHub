import React from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import S from '@mui/material/Typography';

import { useConfig } from '../../../config.js';
import { useGetDataQuery } from '../../../redux/api/dataApi.js';
import { PAGE_DEFS, PANEL_NAMES, PAGE_COMPONENT_NAMES } from '../../../definitions/pages.js';
import { pageDefinitions, panelUsage } from '../../../definitions/provenance.js';

import PANEL_REGISTRY from '../registry.js';
import PageTabsEditor from './PageTabsEditor.js';
import WbsGutter from '../../assemblies/WbsGutter.js';
import Models from './Models.js';

// 出どころの印。(defs … ihub.core の既定・config … アプリの設定の tabs・data … data/ui/pages・local … local/pages (自分だけ))
const SOURCE_LABELS = { defs: '既定', config: '設定', data: 'data/', local: 'local/' };
const SOURCE_COLORS = { defs: 'default', config: 'info', data: 'success', local: 'secondary' };

function Source ({ value }) {
    if (!value)
        return null;

    return <Chip size="small" variant="outlined" label={SOURCE_LABELS[value] ?? value} color={SOURCE_COLORS[value] ?? 'default'} sx={{ ml: 0.5 }}/>;
}

function Missing ({ children }) {
    return <Chip size="small" color="warning" label={children} sx={{ ml: 0.5 }}/>;
}

const json = (value)=> value===undefined ? '' : JSON.stringify(value);

// ページの一覧。(1 行押すと、そのページの中身を、下に出す)
function PageList ({ pages, selected, onSelect }) {
    return (
        <TableContainer sx={{ maxWidth: '100%' }}>
<Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>id</TableCell>
              <TableCell>path</TableCell>
              <TableCell>frame</TableCell>
              <TableCell>component</TableCell>
              <TableCell align="right">タブ</TableCell>
              <TableCell>どこから</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pages.map(p=> (
                <TableRow key={p.page_id} hover selected={p.page_id===selected} onClick={()=> onSelect(p.page_id)} sx={{ cursor: 'pointer' }}>
                  <TableCell>{p.page_id}</TableCell>
                  <TableCell>
                    {p.path.length===0 ? '-' : p.path[0]}
                    {p.path.length > 1 && <Chip size="small" variant="outlined" label={`+${p.path.length - 1}`} sx={{ ml: 0.5 }}/>}
                    <Source value={p.path_source}/>
                  </TableCell>
                  <TableCell>{p.frame}<Source value={p.frame_source}/></TableCell>
                  <TableCell>
                    {p.component ?? '-'}
                    {p.component && <Source value={p.component_source}/>}
                    {p.missing_component && <Missing>登録表に無い</Missing>}
                  </TableCell>
                  <TableCell align="right">{p.tab_count}</TableCell>
                  <TableCell>{p.layers.map(layer=> <Source key={layer} value={layer}/>)}</TableCell>
                </TableRow>
            ))}
          </TableBody>
        </Table>
</TableContainer>
    );
}

// 1 ページの中身。(タブの一覧と、項目ごとの出どころ)
function PageContents ({ page }) {
    return (
        <Box>
          <S variant="h6">{page.page_id}</S>
          <S component="div" variant="body2" sx={{ mt: 0.5 }}>
            path: {page.path.length===0 ? '-' : page.path.join(' , ')}<Source value={page.path_source}/>
          </S>
          <S component="div" variant="body2">
            frame: {page.frame}<Source value={page.frame_source}/>
            {page.component && <> / component: {page.component}<Source value={page.component_source}/></>}
            {page.missing_component && <Missing>登録表に無い</Missing>}
          </S>

          {page.tab_count===0 && page.tabs.hidden.length===0
           ? <S component="div" variant="body2" sx={{ mt: 1 }}>タブはありません。</S>
           : (
               <>
                 <S component="div" variant="body2" sx={{ mt: 1 }}>
                   初めに開くタブ: {page.tabs.selected ?? '-'}<Source value={page.tabs.selected_source}/>
                 </S>
                 {page.tabs.order_source && (
                     <S component="div" variant="body2">
                       並び: 順番を書いた段<Source value={page.tabs.order_source}/>
                     </S>
                 )}
                 <TableContainer sx={{ mt: 1, maxWidth: '100%' }}>
<Table size="small">
                   <TableHead>
                     <TableRow>
                       <TableCell>code</TableCell>
                       <TableCell>label</TableCell>
                       <TableCell>panel</TableCell>
                       <TableCell>props</TableCell>
                       <TableCell>hidden</TableCell>
                       <TableCell>どこから</TableCell>
                     </TableRow>
                   </TableHead>
                   <TableBody>
                     {page.tabs.list.map(tab=> (
                         <TableRow key={tab.code}>
                           <TableCell>{tab.code}{tab.protected && <Chip size="small" variant="outlined" label="守るタブ" sx={{ ml: 0.5 }}/>}</TableCell>
                           <TableCell>{tab.label ?? ''}<Source value={tab.fields.label}/></TableCell>
                           <TableCell>
                             {tab.override_panel
                              ? <>{tab.override_panel}<Source value="config"/><Chip size="small" label="設定の panels で差し替え" sx={{ ml: 0.5 }}/><S component="div" variant="caption">定義: {tab.panel ?? '-'}<Source value={tab.fields.panel}/></S></>
                              : <>{tab.panel ?? '-'}<Source value={tab.fields.panel}/></>}
                             {tab.missing_panel && <Missing>登録表に無い</Missing>}
                           </TableCell>
                           <TableCell>{json(tab.props)}{tab.props!==undefined && <Source value={tab.fields.props}/>}</TableCell>
                           <TableCell>いいえ</TableCell>
                           <TableCell>タブ<Source value={tab.source}/></TableCell>
                         </TableRow>
                     ))}
                     {page.tabs.hidden.map(h=> (
                         <TableRow key={`hidden-${h.code}`} sx={{ opacity: 0.6 }}>
                           <TableCell>{h.code}</TableCell>
                           <TableCell colSpan={3}>消されています</TableCell>
                           <TableCell>はい<Source value={h.source}/></TableCell>
                           <TableCell/>
                         </TableRow>
                     ))}
                   </TableBody>
                 </Table>
</TableContainer>
               </>
           )}
        </Box>
    );
}

// パネルの一覧。(登録表の名前と、どのページのどのタブで使っているか)
function PanelList ({ rows }) {
    return (
        <TableContainer sx={{ maxWidth: '100%' }}>
<Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>パネル</TableCell>
              <TableCell>登録表</TableCell>
              <TableCell>使っているタブ (ページ / code)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(row=> (
                <TableRow key={row.name}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>
                    {row.source==='ihub.core' && 'ihub.core'}
                    {row.source==='app' && 'アプリ'}
                    {row.source==='config' && '設定の panels で差し替え'}
                    {row.missing && <Missing>登録表に無い</Missing>}
                  </TableCell>
                  <TableCell>{row.used_by.length===0 ? '-' : row.used_by.map(u=> `${u.page_id} / ${u.code}`).join(' , ')}</TableCell>
                </TableRow>
            ))}
          </TableBody>
        </Table>
</TableContainer>
    );
}

// アカウントのページの Pages タブ。ページの定義 (ihub.core の PAGE_DEFS → 設定の tabs → data/ui/pages → local/pages) を見せる。(yanqirenshi/iHub#328 の 4-A・4-B)
//   ページの一覧 … id・path・frame・component・タブの数・どこから来たか
//   1 ページの中身 … タブの一覧と、項目ごとの出どころ。登録表に無いパネル・部品には印
//   パネルの一覧 … 登録表の名前 (ihub.core + 設定の registry.panels) と、使っているタブ
// 書き込めるのは、自分だけのタブの表示と並び (local/pages) だけ。(PageTabsEditor。共有の定義 (data/ui/pages) の編集は、あとの段階)
// 窓が狭いときに、文字が左のサイドメニューの下に入らないよう、WbsGutter と同じ余白を付ける。
export default function Pages (props) {
    const { tabs: config_tabs, panels: config_panels, registry } = useConfig();
    const data_pages = useGetDataQuery().data?.collections?.['ui/pages'];
    // 自分だけのタブの表示と並び。(古い ihub.srv で無いときは undefined。無いのと同じ)
    const local_pages = useGetDataQuery().data?.collections?.['local/pages'];

    const [view, setView] = React.useState('pages');
    const [selected, setSelected] = React.useState(null);

    const app_panels = React.useMemo(()=> Object.keys(registry.panels || {}), [registry]);
    const app_pages = React.useMemo(()=> Object.keys(registry.pages || {}), [registry]);
    // 差し替えた部品の名前は、登録表から同じ参照を引いて決める。(Function.name は、本番ビルドで縮むので使わない)
    const panel_registry = React.useMemo(()=> ({ ...PANEL_REGISTRY, ...(registry.panels || {}) }), [registry]);

    const pages = React.useMemo(()=> pageDefinitions({
        defs: PAGE_DEFS,
        config_tabs,
        config_panels,
        data_pages,
        local_pages,
        panel_names: [...PANEL_NAMES, ...app_panels],
        component_names: [...PAGE_COMPONENT_NAMES, ...app_pages],
        panel_registry,
    }), [config_tabs, config_panels, data_pages, local_pages, app_panels, app_pages, panel_registry]);

    const panels = React.useMemo(()=> panelUsage({ pages, panel_names: PANEL_NAMES, app_names: app_panels }),
                                 [pages, app_panels]);

    const page = pages.find(p=> p.page_id===selected);

    return (
        <Box sx={{
            width:'100%',
            height:'100%',
            overflow: 'auto',
        }}>
          <WbsGutter>
            <Container maxWidth="lg" sx={{ pt: 2, pb: 11 }}>
              <S variant="h5">Pages</S>
              <S component="div" variant="body2" sx={{ mt: 0.5 }}>
                ページの定義を見せます。(既定 → 設定 → data/ui/pages → local/pages の順に重ねた結果と、どこから来たか。タブの表示と並びは、自分だけ変えられます)
              </S>

              <ToggleButtonGroup exclusive size="small" value={view} sx={{ mt: 2 }}
                                 onChange={(e, v)=> v && setView(v)}>
                <ToggleButton value="pages">ページ ({pages.length})</ToggleButton>
                <ToggleButton value="panels">パネル ({panels.length})</ToggleButton>
              </ToggleButtonGroup>

              {view==='pages' && (
                  <Box sx={{ mt: 2 }}>
                    <PageList pages={pages} selected={selected} onSelect={setSelected}/>
                    <Box sx={{ mt: 3 }}>
                      {page
                       ? <><PageContents page={page}/>{page.frame==='tabs' && <PageTabsEditor key={page.page_id} page_id={page.page_id}/>}</>
                       : <S component="div" variant="body2">ページの行を押すと、中身 (タブ) を見られます。</S>}
                    </Box>
                  </Box>
              )}

              {view==='panels' && (
                  <Box sx={{ mt: 2 }}>
                    <PanelList rows={panels}/>
                  </Box>
              )}

              <Box sx={{ mt: 6 }}>
                <Models/>
              </Box>
            </Container>
          </WbsGutter>
        </Box>
    );
}
