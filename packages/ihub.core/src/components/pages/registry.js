import { PAGE_COMPONENT_NAMES } from '../../definitions/pages.js';

import Actions from './Actions.js';
import Auth from './Auth.js';
import Help from './Help.js';
import ScrumProject from './ScrumProject.js';
import ScrumProjectItem from './ScrumProjectItem.js';
import SystemDynamics from './SystemDynamics.js';
import SystemicDesign from './SystemicDesign.js';
import SystemicDesignContents from './SystemicDesignContents.js';
import Wbs from './Wbs.js';
import WbsNode from './WbsNode.js';
import DocsClasses from './docs/Classes.js';
import DocsCustomerJourneyMap from './docs/CustomerJourneyMap.js';
import DocsER from './docs/ER.js';
import DocsPAD from './docs/PAD.js';
import DocsProcedures from './docs/Procedures.js';
import DocsScreenTransitionDiagram from './docs/ScreenTransitionDiagram.js';
import DocsTM from './docs/TM.js';
import DocsUML from './docs/UML.js';
import DocsUseCase from './docs/UseCase.js';
import DocsUserScenario from './docs/UserScenario.js';

// ページの登録表。(frame: 'component' のページの component の名前 → ページの部品。公開しない)
// 名前の一覧は definitions/pages.js の PAGE_COMPONENT_NAMES。食い違わないことは、test/pages.test.mjs で確かめている。
// アプリは、config の registry.pages で足す。ihub.core の名前と同じ名前は、起動時にエラー。
// docs の部品は、pages.* の部品と名前が重なる (Classes・ER など) ので、Docs を前に付ける。
const PAGE_REGISTRY = {
    Actions,
    Auth,
    DocsClasses,
    DocsCustomerJourneyMap,
    DocsER,
    DocsPAD,
    DocsProcedures,
    DocsScreenTransitionDiagram,
    DocsTM,
    DocsUML,
    DocsUseCase,
    DocsUserScenario,
    Help,
    ScrumProject,
    ScrumProjectItem,
    SystemDynamics,
    SystemicDesign,
    SystemicDesignContents,
    Wbs,
    WbsNode,
};

// 名前の一覧と登録表が食い違っていたら、読み込み時に気づけるようにする。
for (const name of PAGE_COMPONENT_NAMES)
    if (!PAGE_REGISTRY[name])
        throw new Error(`ページの登録表に ${name} がありません。(components/pages/registry.js)`);

export default PAGE_REGISTRY;
