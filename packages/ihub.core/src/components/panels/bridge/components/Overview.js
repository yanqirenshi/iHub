import React from 'react';

import Box from '@mui/material/Box';
import AddIcon from '@mui/icons-material/Add';

import D3Unchi, { Rectum } from '@yanqirenshi/d3.unchi';
import { ModelError, applyPatch, collectionOf, fieldsOf, mergePatch, movePatch, titleOf, withDefaults } from '@yanqirenshi/model.unchi';

import { findRecord, useDiagramData, useDiagramView } from '../../../../manegers/diagram.js';
import { inspectClick } from '../../../../manegers/inspectClick.js';
import { useConfig } from '../../../../config.js';
import { OVERVIEW_COLLECTIONS, buildOverviewData } from '../../../../manegers/overview.js';
import { errorMessage, useCollections, usePatchRecordMutation } from '../../../../redux/api/dataApi.js';
import { useDockOperator } from '../../../assemblies/frames/dockOperators.js';

import AddOverviewNode, { useAddOverviewNode } from './AddOverviewNode.js';
import DiagramBoundary from '../../DiagramBoundary.js';
import DiagramErrorAlert from '../../DiagramErrorAlert.js';
import DiagramInspector from '../../DiagramInspector.js';
import { INSPECTOR_WIDTH, useInspectorWidth } from '../../inspector.js';

// 初めのズーム / パン
const INITIAL_VIEW = { k: 1.0, x: 120, y: 120 };

// model.unchi のコレクション ('nodes' / 'edges') を、data/ のコレクション名にする。
const collectionName = (collection)=> `overview/${collection}`;

// 線の patch が、描き直さずに図へ反映できるものだけか。(接続位置の角度とラベル)
// 色・太さ・マーカーは、描き直さないと図に出ない。ノードの patch は、いつも描き直す。
const EDGE_LIVE_KEYS = new Set(['from', 'to', 'label']);
const isLiveEdgePatch = (change)=> change.collection==='edges' && Object.keys(change.patch).every(key=> EDGE_LIVE_KEYS.has(key));

// 艦橋 (Bridge) の Overview タブ: d3.unchi (ポンチ絵) をコンテンツエリア一杯に表示する。
// 図のデータは data/overview/ にあり、ノードをドラッグすると、動かした位置を overview/nodes に保存する。
// ノードや線を Ctrl + クリック (Mac は ⌘ + クリック) すると、右端にインスペクタを出し、項目を書き換えられる。
//
// 図ごとの知識 (編集できる項目・検証・patch への変換・d3.unchi の既定値) は @yanqirenshi/model.unchi が持つ。
// ここは view (d3.unchi) と model (model.unchi) とインスペクタ (DiagramInspector。中は colonoscope) をつなぎ、
// model が返す { collection, id, patch } を PATCH /overview/{collection}/{id} で保存するだけ。
//
// このタブを開いている間だけ、ドックの右端に「要素の追加」の丸を出す。(0.12.0 から。yanqirenshi/iHub#242)
// 丸を押すと、吹き出しの中に、ノードの登録フォーム (AddOverviewNode.js) を出し、最上位のノードを足す。
// 足したら、図を作り直す。(見ている位置と拡大の度合いは、変えない。足したノードが見えない所にあっても、図は動かさない)
export default function Overview () {
    const { data, version, rebuild } = useDiagramData(OVERVIEW_COLLECTIONS, buildOverviewData);
    const collections = useCollections();
    const [patchRecord] = usePatchRecordMutation();

    // Ctrl + クリック (Mac は ⌘ + クリック) した要素。{ collection: 'nodes' | 'edges', id }
    const [target, setTarget] = React.useState(null);
    const [error, setError] = React.useState(null);
    // インスペクタのいまの幅。(ドラッグで 220〜640px に変わる。知らせなどを、その左へずらす。#350)
    const [inspectorWidth, setInspectorWidth] = useInspectorWidth();

    const rectum = React.useRef(null);

    // ドックの「要素の追加」の丸。吹き出しの中は、ノードの登録フォーム。
    const addNode = useAddOverviewNode();

    useDockOperator({
        code: 'overview',
        label: '要素の追加',
        Icon: AddIcon,
        leaf: ({ root })=> <AddOverviewNode root={root} onSave={onAddNode}/>,
    });

    // レコードは、読み込んだデータ (保存のたびに差し替わる) から id で引く。
    // d3.unchi に渡した複製 (コールバックの core) は、保存しても変わらないため。
    const latest = React.useRef(collections);
    latest.current = collections;

    const recordOf = ({ collection, id })=> findRecord(latest.current[collectionName(collection)], 'id', id);

    // インスペクタに渡すのは、既定値を重ねたレコード。(書いていない色なども、図に描いている値が初期値に出る)
    const record = target ? recordOf(target) : null;
    const current = React.useMemo(()=> record ? withDefaults(record) : null, [record]);

    // model が返した変更 ({ collection, id, patch }) を保存する。
    const save = (change)=> patchRecord({ name: collectionName(change.collection), id: change.id, patch: change.patch }).unwrap();

    // 保存したあとに図を作り直す。(サイズや色など、描き直さないと図に出ない変更のとき)
    // 作り直しても、いま見ている位置と拡大の度合いは変えない。(操作の終わりに保管したカメラで作り直す)
    const saveAndRebuild = async (change)=> {
        rebuild();

        try {
            await save(change);
        } catch (e) {
            // 保存できなかったときは、作り直すのをやめる。(次のドラッグの保存で作り直さないように)
            rebuild(false);
            throw e;
        }
    };

    // ノードを足す: 足したノードを図に出すため、作り直す。(見ている位置と拡大の度合いは、変えない)
    const onAddNode = async (record)=> {
        rebuild();

        try {
            await addNode(record);
        } catch (e) {
            rebuild(false);
            throw e;
        }
    };

    // ドラッグの終わり: 動かした位置を保存する。(図は動かし終えているので、作り直さない)
    const onMove = async (core, move)=> {
        const node = recordOf({ collection: 'nodes', id: core.id });

        if (!node)
            return;

        try {
            await save(movePatch(node, move));
        } catch (e) {
            setError(errorMessage(e, '動かした位置を保存できません。'));
        }
    };

    // Ctrl + クリック (Mac は ⌘ + クリック): core は入力のレコードそのもの。
    const onInspect = (core)=> setTarget({ collection: collectionOf(core), id: core.id });

    // 適用: 変えた項目だけが patch に入る。不正な値は ModelError (利用者向けの日本語)。
    // 保存できたら (変えた項目が無いときも) true、できなかったら false を返す。(「説明」タブは、false のとき書きかけを残す)
    const onApply = async (values)=> {
        setError(null);

        try {
            const change = applyPatch(record, values);

            if (Object.keys(change.patch).length===0)
                return true;

            if (!isLiveEdgePatch(change)) {
                await saveAndRebuild(change);
                return true;
            }

            await save(change);

            // 角度とラベルは、描き直さずに図へ反映できる。
            const { from, to, label } = change.patch;

            rectum.current?.setEdgePorts(change.id, { from: from?.position, to: to?.position });

            if (label)
                rectum.current?.setEdgeLabel(change.id, mergePatch(record, change.patch).label);

            return true;
        } catch (e) {
            setError(e instanceof ModelError ? e.message : errorMessage(e, '変更を保存できません。'));

            return false;
        }
    };

    return (
        <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
          {/* ほかからデータが変わったときと、サイズを変えたときは、図を作り直す */}
          <DiagramBoundary name="Overview の図" resetKey={data}>
            <Diagram key={version} data={data} rectum={rectum} onMove={onMove} onInspect={onInspect}/>
          </DiagramBoundary>

          {/* 項目は model (fieldsOf) が決める。コンテンツエリアの右端に、上から下まで */}
          <DiagramInspector target={current}
                            fields={fieldsOf}
                            title={titleOf}
                            hide={['type']}
                            width={INSPECTOR_WIDTH}
                            onWidthChange={setInspectorWidth}
                            onApply={onApply}
                            onClose={()=> setTarget(null)}
                            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, zIndex: 5 }}/>

          {/* 左はサイドメニュー、右は開いているインスペクタにかからない所に出す (#344) */}
          <DiagramErrorAlert error={error} inspectorWidth={current ? inspectorWidth : 0} onClose={()=> setError(null)}/>
        </Box>
    );
}

function Diagram (props) {
    const data = props.data;

    // ドラッグの終わりとクリックには、いつも最新の関数を呼ぶ。
    const onMove = React.useRef(props.onMove);
    onMove.current = props.onMove;

    const onInspect = React.useRef(props.onInspect);
    onInspect.current = props.onInspect;

    const [rectum, setRectum] = React.useState(null);

    // カメラ (移動位置と拡大縮小) を、ブラウザに保管して、次に開いたとき・作り直したときに戻す。
    const bindView = useDiagramView('overview');

    // 設定の diagrams.overview.grid (d3 の grid の設定。既定 { draw: false } = 描かない) を、そのまま d3 に渡す。
    const { diagrams } = useConfig();
    const grid = diagrams.overview.grid;

    React.useEffect(()=> {
        const r = new Rectum({
            transform: INITIAL_VIEW,
            grid,
            // インスペクタは Ctrl + クリック (Mac は ⌘ + クリック) で開く。(0.11.0 から。右クリックでは、ブラウザのメニューが出る)
            callbacks: {
                node: {
                    // ドラッグの終わり。掴んだノードについてだけ、1 回呼ばれる。
                    // (子のノードは親の中での位置なので、親を動かしても変わらない)
                    dragend: (core, _node, move)=> onMove.current(core, move),
                    click: inspectClick((core)=> onInspect.current(core)),
                },
                edge: {
                    click: inspectClick((core)=> onInspect.current(core)),
                },
            },
        });

        bindView(r);

        r.data(data);

        props.rectum.current = r;
        setRectum(r);
    }, [bindView, data, grid]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!rectum) return null;

    return <D3Unchi rectum={rectum}/>;
}
