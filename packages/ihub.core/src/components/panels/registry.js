import { PANEL_NAMES } from '../../definitions/pages.js';

import Wbs from './Wbs.js';
import HelpEmpty from './HelpEmpty.js';
import ER from './ER.js';
import TM from './TM.js';
import Classes from './Classes.js';
import Procedures from './Procedures.js';
import SystemDynamics from './SystemDynamics.js';
import { TmAttributes, TmEntities, TmIdentifiers, TmRelationships } from './tm/TmTables.js';
import DesignPanels from './design/Panels.js';
import DesignAssemblies from './design/Assemblies.js';
import DesignParts from './design/Parts.js';
import DesignEvents from './design/Events.js';
import BridgeCockpit from './bridge/components/Cockpit.js';
import BridgeOverview from './bridge/components/Overview.js';
import BridgeSchedule from './bridge/components/Schedule.js';
import SoghRepositories from './sogh/Repositories.js';
import SoghProjects from './sogh/Projects.js';
import SoghAccount from './sogh/Account.js';
import DddOverview from './ddd/Overview.js';
import DddLayerArchitecture from './ddd/LayerArchitecture.js';
import DddUbiquitousLanguage from './ddd/UbiquitousLanguage.js';
import DddModelDrivenDesign from './ddd/ModelDrivenDesign.js';
import DddHandsOnModeler from './ddd/HandsOnModeler.js';
import DddDeclarativeDesign from './ddd/DeclarativeDesign.js';
import BpmnPalettes from './bpmn/Palettes.js';
import BpmnStyles from './bpmn/Styles.js';
import BpmnMethods from './bpmn/Methods.js';
import BpmnOverview from './bpmn/Overview.js';
import AccountMenus from './account/Menus.js';
import AccountOperators from './account/Operators.js';
import AccountPages from './account/Pages.js';
import MessagesModel from './messages/Model.js';
import ScreenTransitionDiagram from './std/ScreenTransitionDiagram.js';
import SystemConfigurationDiagram from './scd/SystemConfigurationDiagram.js';

// パネルの登録表。(公開しない) ページの定義 (definitions/pages.js) の tab.panel は、ここの名前で引く。(yanqirenshi/iHub#300)
// 名前は、公開名 (panels.DesignPanels など) と同じ。公開していないものは「フォルダ名 + 部品名」。(std・scd は部品名だけ)
// 一度付けた名前は変えない。(アプリの設定・これからの data/ の定義に書かれるため)
// panels の export (panels/index.js) には、足さない。
const PANEL_REGISTRY = {
    // いまの公開名
    Wbs, HelpEmpty, ER, TM, Classes, Procedures, SystemDynamics,
    TmEntities, TmIdentifiers, TmAttributes, TmRelationships,
    DesignPanels, DesignAssemblies, DesignParts, DesignEvents,
    // 入れ子で公開しているもの
    BridgeCockpit, BridgeOverview, BridgeSchedule,
    SoghRepositories, SoghProjects, SoghAccount,
    // 公開していないもの
    DddOverview, DddLayerArchitecture, DddUbiquitousLanguage, DddModelDrivenDesign, DddHandsOnModeler, DddDeclarativeDesign,
    BpmnPalettes, BpmnStyles, BpmnMethods, BpmnOverview,
    AccountMenus, AccountOperators, AccountPages,
    MessagesModel, ScreenTransitionDiagram, SystemConfigurationDiagram,
};

// ページの定義が使う名前 (PANEL_NAMES) が、登録表に全部あるか。食い違いは、起動時に console.error で知らせる。(テストは、PANEL_NAMES と PAGE_DEFS の合いを見る)
const missing = PANEL_NAMES.filter(name=> !PANEL_REGISTRY[name]);

if (missing.length > 0)
    console.error(`パネルの登録表 (panels/registry.js) に無い名前があります: ${missing.join('・')}`);

export default PANEL_REGISTRY;
