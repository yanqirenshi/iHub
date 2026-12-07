import React from 'react';
import Box from '@mui/material/Box';

import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from "react-router-dom";
import { dockOperatorClosed, operatorsChanged } from '../../../redux/slices/operatorsSlice.js';
import { menuChanged, menuOpened, menuClosed } from '../../../redux/slices/accountMenuSlice.js';

import MenuBook from '@yanqirenshi/menubook';
import Manipulater from '@yanqirenshi/manipulater';

import { useConfig } from '../../../config.js';
import { dockColor } from '../../../manegers/colors.js';
import { withoutDockIcons } from '../../../manegers/dockOperators.js';
import { PAGE_DEFS } from '../../../definitions/pages.js';
import { resolveMenuPages, selectedItemCode } from '../../../definitions/menus.js';
import { useGetDataQuery } from '../../../redux/api/dataApi.js';
import { useCurrentPageId } from '../CurrentPageContext.js';

import { DockOperatorsProvider, dockLeaf, useDockOperatorRegistry, withDockIcons } from './dockOperators.js';

const sx = {
    maxWidth: '100vw',
    height: '100vh',
};

// サイドメニューの背景の色。(設定の menuColors.background。src/config/ACCOUNT_MENU_COLORS.js)
// null のときは、配色の主の色 (設定の colors.main。src/config/COLORS.js) にする。
// どちらも null のときは、menubook の既定の色になる。
function menuThemeColor (menu_colors, dock_color) {
    return menu_colors.background || dock_color || undefined;
}

// サイドメニューの文字の色。(設定の menuColors.text)
// menubook は文字の色を #ffffff に固定し、アイコンを反転して白くしているため、決めてあるときは上書きする。
// メニューを開いているときのアカウントの円の色。(設定の menuColors.avatar)
// menubook は、円を CSS のクラス pair-color1 で塗っているため、決めてあるときは上書きする。
function menuSx (menu_colors) {
    return {
        ...(menu_colors.text && {
            '& *': { color: `${menu_colors.text} !important` },
            '& img': { filter: 'none !important' },
        }),
        ...(menu_colors.avatar && {
            '& .pair-color1': { background: `${menu_colors.avatar} !important` },
        }),
    };
}

export default function Frame (props) {
    const children = props.children;

    const { colors, menuColors, operators: operators_config } = useConfig();
    const { Leafs: OperatorsLeafs, labels: { withIcons, withoutIcons } } = operators_config;

    // 設定は変わらないので、色は 1 度だけ作る。
    const dock_color = React.useMemo(()=> dockColor(colors), [colors]);
    const menu_theme_color = React.useMemo(()=> menuThemeColor(menuColors, dock_color), [menuColors, dock_color]);
    const menu_sx = React.useMemo(()=> menuSx(menuColors), [menuColors]);

    const dispatch = useDispatch();
    const window_size = useSelector(s=> s.window.value);
    const operators = useSelector(s=> s.operators);
    const menu = useSelector(s=> s.accountMenu.menu);
    const menu_is_opend = useSelector(s=> s.accountMenu.isOpend);
    const github_avatar_url = useSelector(s=> s.githubAuth.avatarUrl);

    const nav = useNavigate();
    const location = useLocation();

    // 項目の page (ページの id) を、ページの定義 (既定 → data/ui/pages) の path から、url にする。(ストアのメニューは、そのまま。#322)
    // 解けない項目は、url があればそれ、無ければ外す。
    const data_pages = useGetDataQuery().data?.collections?.['ui/pages'];
    const menu_for_view = React.useMemo(()=> ({ ...menu, pages: resolveMenuPages(menu.pages, { defs: PAGE_DEFS, data_pages }) }),
                                        [menu, data_pages]);

    // 強調する項目は、いま出しているページの id → URL の先頭 → 先頭の項目、の順に決める。(definitions/menus.js)
    // メニューのクリックだけでなく、ブラウザの戻る/進むや画面内のリンクで URL が変わったときも追従する。
    const page_id = useCurrentPageId();
    const menu_selected_item = React.useMemo(()=> selectedItemCode(menu_for_view.pages, { pathname: location.pathname, page_id, current_label: menu.current_page }),
                                             [menu_for_view, menu.current_page, location.pathname, page_id]);

    // タブ (やページ) の部品が、表示されている間だけ足した丸。(0.12.0 から。useDockOperator。./dockOperators.js)
    const [dock_entries, dock_registry] = useDockOperatorRegistry();

    // Manipulater の useEffect が operators の変化で再実行されるため、参照を固定する。
    // アプリの丸のアイコンは設定の withIcons が、足した丸のアイコンは withDockIcons が差し込む。
    const operators_with_icons = React.useMemo(()=> withDockIcons(withIcons(operators), dock_entries, dock_color),
                                               [withIcons, operators, dock_entries, dock_color]);

    // 丸を押したときの吹き出し。足した丸は、足した部品が描く。アプリの丸は、設定の operators.Leafs が描く。
    const closeLeaf = ()=> dispatch(dockOperatorClosed());
    const leafs = (root)=> dock_entries.has(root.code)
          ? dockLeaf(dock_entries, root, closeLeaf)
          : <OperatorsLeafs root={root}/>;

    const actions = {
        menu: {
            // 返ってきた menu のページは、url を解いたもの (項目を外していることもある)。ストアには、もとのページを戻す。
            change: (new_menu)=> dispatch(menuChanged({ ...new_menu, pages: menu.pages })),
            item: {
                // 強調する項目は URL から決めるので、ここでは移動するだけ。
                click: (item)=> nav(item.url),
            },
            open: ()=> dispatch(menuOpened()),
            close: ()=> dispatch(menuClosed()),
        },
        operator: {
            change: (new_operators)=> dispatch(operatorsChanged(withoutIcons(withoutDockIcons(new_operators)))),
        },
    };

    return (
        <Box sx={sx}>
          <Box sx={menu_sx}>
            <MenuBook menu={menu_for_view}
                      is_opend={menu_is_opend}
                      selected_item={menu_selected_item}
                      icon={github_avatar_url}
                      theme_color={menu_theme_color}
                      actions={actions}/>
          </Box>

          <Manipulater operators={operators_with_icons}
                       window_size={window_size}
                       theme_color={dock_color || undefined}
                       actions={actions}
                       leafs={leafs}/>

          <DockOperatorsProvider registry={dock_registry}>
            {children}
          </DockOperatorsProvider>
        </Box>
    );
}
