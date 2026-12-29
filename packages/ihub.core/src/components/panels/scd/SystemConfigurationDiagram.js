import React from 'react';

import Box from '@mui/material/Box';

import D3Deployment, { Rectum } from '@yanqirenshi/d3.deployment';
import { ModelError, applyPatch, fieldsOf, findById, movePatch, titleOf, withDefaults } from '@yanqirenshi/model.deployment';

import { useDiagramData, useDiagramView } from '../../../manegers/diagram.js';
import { inspectClick } from '../../../manegers/inspectClick.js';
import { useConfig } from '../../../config.js';
import { DEPLOYMENT_COLLECTIONS, buildDeploymentData } from '../../../manegers/deployment.js';
import { errorMessage, useCollections, usePatchRecordMutation } from '../../../redux/api/dataApi.js';
import DiagramBoundary from '../DiagramBoundary.js';
import DiagramErrorAlert from '../DiagramErrorAlert.js';
import DiagramInspector from '../DiagramInspector.js';
import { INSPECTOR_WIDTH, useInspectorWidth } from '../inspector.js';

// 初めのズーム / パン
const INITIAL_VIEW = { k: 0.3, x: 1800.0, y: 700.0 };

// model.deployment のコレクション ('nodes' / 'edges') を、data/ のコレクション名にする。
const collectionName = (collection)=> `deployment/${collection}`;

// システム構成 (/system-environment) のシステム構成図タブ: d3.deployment をコンテンツエリア一杯に表示する。
// 図のデータは data/deployment/ にあり、ノードをドラッグすると、動かした位置を deployment/nodes に保存する。
// ノードや線を Ctrl + クリック (Mac は ⌘ + クリック) すると、右端のインスペクタに出し、項目を書き換えられる。
//
// 図ごとの知識 (編集できる項目・検証・patch への変換・既定値) は @yanqirenshi/model.deployment が持つ。
// ここは view (d3.deployment) と model (model.deployment) とインスペクタ (DiagramInspector。中は colonoscope) をつなぎ、
// model が返す { collection, id, patch } を PATCH /deployment/{collection}/{id} で保存するだけ。
export default function SystemConfigurationDiagram () {
    const { data, version, rebuild } = useDiagramData(DEPLOYMENT_COLLECTIONS, buildDeploymentData);
    const collections = useCollections();
    const [patchRecord] = usePatchRecordMutation();

    // Ctrl + クリック (Mac は ⌘ + クリック) した要素。{ collection: 'nodes' | 'edges', id }
    const [target, setTarget] = React.useState(null);
    const [error, setError] = React.useState(null);
    // インスペクタのいまの幅。(ドラッグで 220〜640px に変わる。知らせなどを、その左へずらす。#350)
    const [inspectorWidth, setInspectorWidth] = useInspectorWidth();

    // レコードは、読み込んだデータ (保存のたびに差し替わる) から id で引く。(子のノードも探す)
    // d3.deployment に渡した複製 (コールバックの core) は、保存しても変わらないため。
    const latest = React.useRef(collections);
    latest.current = collections;

    const recordOf = ({ collection, id })=> findById(latest.current[collectionName(collection)], id);

    // インスペクタに渡すのは、既定値 (枠線・背景色・線の矢印など、図に描いている値) を重ねたレコード。
    const record = target ? recordOf(target) : null;
    const current = React.useMemo(()=> record ? withDefaults(record) : null, [record]);

    // model が返した変更 ({ collection, id, patch }) を保存する。
    const save = (change)=> patchRecord({ name: collectionName(change.collection), id: change.id, patch: change.patch }).unwrap();

    // ドラッグの終わり: 動かした位置を保存する。(図は動かし終えているので、作り直さない)
    // 子のノードの position は親の中での位置なので、親を動かしても親の patch だけでよい。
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

    // 適用: 変えた項目だけが patch に入る。不正な値は ModelError (利用者向けの日本語)。
    // 名称・色・サイズ・角度・矢印は、描き直さないと図に出ないので、保存したあとに図を作り直す。
    // 保存できたら (変えた項目が無いときも) true、できなかったら false を返す。(「説明」タブは、false のとき書きかけを残す)
    const onApply = async (values)=> {
        setError(null);

        try {
            const change = applyPatch(record, values);

            if (Object.keys(change.patch).length===0)
                return true;

            rebuild();

            try {
                await save(change);
            } catch (e) {
                // 保存できなかったときは、作り直すのをやめる。(次のドラッグの保存で作り直さないように)
                rebuild(false);
                throw e;
            }

            return true;
        } catch (e) {
            setError(e instanceof ModelError ? e.message : errorMessage(e, '変更を保存できません。'));

            return false;
        }
    };

    return (
        <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
          {/* ほかからデータが変わったときと、名称などを変えたときは、図を作り直す */}
          <DiagramBoundary name="システム構成図" resetKey={data}>
            <Diagram key={version} data={data} onMove={onMove} onInspect={setTarget}/>
          </DiagramBoundary>

          {/* 項目は model (fieldsOf) が決める。コンテンツエリアの右端に、上から下まで */}
          <DiagramInspector target={current}
                            fields={fieldsOf}
                            title={titleOf}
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

    // カメラ (移動位置と拡大縮小) を、ブラウザに保管して、次に開いたときに戻す。
    const bindView = useDiagramView('scd');

    // 設定の diagrams.scd.grid (d3 の grid の設定。既定 { draw: false } = 描かない) を、そのまま d3 に渡す。
    const { diagrams } = useConfig();
    const grid = diagrams.scd.grid;

    React.useEffect(()=> {
        const r = new Rectum({
            transform: INITIAL_VIEW,
            grid,
            // コールバックの core は入力のレコードそのもの。(子のノードも)
            // インスペクタは Ctrl + クリック (Mac は ⌘ + クリック) で開く。(0.11.0 から。右クリックでは、ブラウザのメニューが出る)
            callbacks: {
                node: {
                    click: inspectClick((core)=> onInspect.current({ collection: 'nodes', id: core.id })),
                    // ドラッグの終わり (動いたときだけ)
                    dragend: (core, _node, move)=> onMove.current(core, move),
                },
                edge: {
                    click: inspectClick((core)=> onInspect.current({ collection: 'edges', id: core.id })),
                },
            },
        });

        bindView(r);

        r.data(data);

        setRectum(r);
    }, [bindView, data, grid]);

    if (!rectum) return null;

    return (
        <Box sx={{ width: '100%', height: '100%' }}>
          <D3Deployment rectum={rectum}/>
        </Box>
    );
}
