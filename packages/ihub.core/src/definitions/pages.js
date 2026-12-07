// ページの定義。(import しない、素のデータ。node --test で、そのまま検査できる)
// ページの一覧。path は、ページの URL (文字列か、その配列。配列の先頭が、そのページの URL。残りは、同じページを出す別の URL。:name で URL のパラメータを書ける)。
// frame が 'tabs' のページは、タブの一覧と、各タブに出すパネルの名前を持つ。frame が 'component' のページは、ページの部品の名前 (component) を持つ。
// path は <PageRoutes> (definitions/routes.js の pageRoutes) がルートにする。/api/ で始めない。(yanqirenshi/iHub#316)
//   selected … 初めに開くタブの code。(URL の ?tab= が無いときに開く)
//   list     … タブの一覧。code・label のほかに、panel (パネルの登録表 components/panels/registry.js の名前) と、props (パネルに渡す値) を持つ
// ページの id (PAGE_*)・タブの code は、URL の ?tab=・設定の tabs/panels の鍵なので、変えない。
// 一度付けたパネルの名前も、変えない。(アプリの設定・これからの data/ の定義に書かれるため)
// 設定の tabs[pageId] (hooks/usePageTabs.js) で、足す・重ねる・消す。(mergeTabs。definitions/tabs.js)
// (yanqirenshi/iHub#300)
export const PAGE_DEFS = {
    PAGE_API: {
        path: '/api',
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_BATCHS: {
        path: '/batchs',
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_BPMN: {
        path: '/bpmn',
        frame: 'tabs',
        tabs: {
            selected: 'palettes',
            list: [
                { code: 'palettes', label: 'Palettes', panel: 'BpmnPalettes' },
                { code: 'styles', label: 'Styles', panel: 'BpmnStyles' },
                { code: 'methods', label: 'Methods', panel: 'BpmnMethods' },
                { code: 'overview', label: 'Overview', panel: 'BpmnOverview' },
            ],
        },
    },
    PAGE_BRIDGE: {
        path: '/',
        frame: 'tabs',
        tabs: {
            selected: 'cockpit',
            list: [
                { code: 'cockpit', label: 'Cockpit', panel: 'BridgeCockpit' },
                { code: 'overview', label: 'Overview', panel: 'BridgeOverview' },
                { code: 'schedule', label: 'Schedule', panel: 'BridgeSchedule' },
            ],
        },
    },
    PAGE_BUSINESS: {
        path: '/business',
        frame: 'tabs',
        tabs: {
            selected: 'tm',
            list: [
                { code: 'systemic-design', label: 'Systemic Design', panel: 'SystemDynamics' },
                { code: 'tm', label: 'TM', panel: 'TM' },
                { code: 'entities', label: 'Entities', panel: 'TmEntities' },
                { code: 'identifiers', label: 'Identifiers', panel: 'TmIdentifiers' },
                { code: 'attributes', label: 'Attributes', panel: 'TmAttributes' },
                { code: 'relationships', label: 'Relationships', panel: 'TmRelationships' },
                { code: 'procedures', label: '機能一覧', panel: 'Procedures' },
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_CLASSES: {
        path: '/classes',
        frame: 'tabs',
        tabs: {
            selected: 'class-diagram',
            list: [
                { code: 'class-diagram', label: 'クラス図', panel: 'Classes' },
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_DATA: {
        path: '/data',
        frame: 'tabs',
        tabs: {
            selected: 'er-diagram',
            list: [
                { code: 'er-diagram', label: 'ER図', panel: 'ER' },
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_DDD: {
        path: '/ddd',
        frame: 'tabs',
        tabs: {
            selected: 'layer-architecture',
            list: [
                { code: 'ubiquitous-language', label: 'ユビキタス言語', panel: 'DddUbiquitousLanguage' },
                { code: 'model-driven-design', label: 'モデル駆動設計', panel: 'DddModelDrivenDesign' },
                { code: 'hands-on-modeler', label: '実践的モデラー', panel: 'DddHandsOnModeler' },
                { code: 'declarative-design', label: '宣言的な設計', panel: 'DddDeclarativeDesign' },
                { code: 'layer-architecture', label: 'レイヤーアーキテクチャ', panel: 'DddLayerArchitecture' },
                { code: 'overview', label: 'Overview', panel: 'DddOverview' },
            ],
        },
    },
    PAGE_DESIGN: {
        path: '/design',
        frame: 'tabs',
        tabs: {
            selected: 'ui-parts',
            list: [
                { code: 'ui-panels', label: 'パネル', panel: 'DesignPanels' },
                { code: 'ui-assemblies', label: '中間組立品', panel: 'DesignAssemblies' },
                { code: 'ui-parts', label: '部品', panel: 'DesignParts' },
                { code: 'ui-events', label: 'UI イベント', panel: 'DesignEvents' },
                { code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1' } },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_DEVOPS: {
        path: '/devops',
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_MARKETS: {
        path: '/markets',
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_MESSAGES: {
        path: '/message',
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'model', label: 'Model', panel: 'MessagesModel' },
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_ORGANIZATIONS: {
        path: '/organizations',
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_SCREENS: {
        path: '/screens',
        frame: 'tabs',
        tabs: {
            selected: 'screen-transition-diagram',
            list: [
                { code: 'screen-transition-diagram', label: '画面遷移図', panel: 'ScreenTransitionDiagram' },
                { code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1' } },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_SYSTEMS: {
        path: '/system-environment',
        frame: 'tabs',
        tabs: {
            selected: 'system-configuration-diagram',
            list: [
                { code: 'system-configuration-diagram', label: 'システム構成図', panel: 'SystemConfigurationDiagram' },
                { code: 'wbs', label: 'WBS', panel: 'Wbs' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    PAGE_ACCOUNT: {
        path: '/account',
        frame: 'tabs',
        tabs: {
            selected: 'menus',
            list: [
                { code: 'menus', label: 'Menus', panel: 'AccountMenus' },
                { code: 'operators', label: 'Operators', panel: 'AccountOperators' },
                { code: 'pages', label: 'Pages', panel: 'AccountPages' },
            ],
        },
    },
    PAGE_EXTERNAL_RESOURCES: {
        path: '/external-resources',
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'wbs', label: 'Wbs', panel: 'Wbs', props: { start_id: '1' } },
            ],
        },
    },
    PAGE_SCRUM: {
        path: [
            '/scrum',
            '/scrum/users/:login/projects',
            '/scrum/users/:login/repositories/:repository',
            '/scrum/users/:login/repositories/:repository/issues/:number',
            '/scrum/users/:login/repositories/:repository/pull/:num',
            '/scrum/users/:login/repositories/:repository/actions/:num',
            '/scrum/users/:login/repositories/:repository/discussions/:num',
        ],
        frame: 'tabs',
        tabs: {
            selected: 'projects',
            list: [
                { code: 'repositories', label: 'Repositories', panel: 'SoghRepositories' },
                { code: 'projects', label: 'Projects', panel: 'SoghProjects' },
                { code: 'account', label: 'Account', panel: 'SoghAccount' },
                { code: 'help', label: 'Help', panel: 'HelpEmpty' },
            ],
        },
    },
    // タブでないページ (frame: 'component')。component は、ページの登録表 (components/pages/registry.js) の名前。
    PAGE_HELP: {
        path: '/help',
        frame: 'component',
        component: 'Help',
    },
    PAGE_WBS: {
        path: '/wbs',
        frame: 'component',
        component: 'Wbs',
    },
    PAGE_WBS_NODE: {
        path: '/wbs/:wbs_id',
        frame: 'component',
        component: 'WbsNode',
    },
    PAGE_SCRUM_PROJECT: {
        path: '/scrum/users/:login/projects/:number',
        frame: 'component',
        component: 'ScrumProject',
    },
    PAGE_SCRUM_PROJECT_ITEM: {
        path: '/scrum/users/:login/projects/:number/items/:id',
        frame: 'component',
        component: 'ScrumProjectItem',
    },
    PAGE_SYSTEMIC_DESIGN: {
        path: '/systemic-design',
        frame: 'component',
        component: 'SystemicDesign',
    },
    PAGE_SYSTEMIC_DESIGN_CONTENTS: {
        path: '/systemic-design/:name',
        frame: 'component',
        component: 'SystemicDesignContents',
    },
    PAGE_ACTIONS: {
        path: '/actions',
        frame: 'component',
        component: 'Actions',
    },
    PAGE_SYSTEM_DYNAMICS: {
        path: '/system-dynamics',
        frame: 'component',
        component: 'SystemDynamics',
    },
    PAGE_AUTH: {
        path: '/auth',
        frame: 'component',
        component: 'Auth',
    },
    PAGE_DOCS_CLASSES: {
        path: '/class-diagram',
        frame: 'component',
        component: 'DocsClasses',
    },
    PAGE_DOCS_CUSTOMER_JOURNEY_MAP: {
        path: '/customer-journey-map',
        frame: 'component',
        component: 'DocsCustomerJourneyMap',
    },
    PAGE_DOCS_ER: {
        path: '/er',
        frame: 'component',
        component: 'DocsER',
    },
    PAGE_DOCS_PAD: {
        path: '/pad',
        frame: 'component',
        component: 'DocsPAD',
    },
    PAGE_DOCS_PROCEDURES: {
        path: '/procedures',
        frame: 'component',
        component: 'DocsProcedures',
    },
    PAGE_DOCS_SCREEN_TRANSITION_DIAGRAM: {
        path: '/screen-transition-diagram',
        frame: 'component',
        component: 'DocsScreenTransitionDiagram',
    },
    PAGE_DOCS_TM: {
        path: '/tm',
        frame: 'component',
        component: 'DocsTM',
    },
    PAGE_DOCS_UML: {
        path: '/uml',
        frame: 'component',
        component: 'DocsUML',
    },
    PAGE_DOCS_USE_CASE: {
        path: '/use-case',
        frame: 'component',
        component: 'DocsUseCase',
    },
    PAGE_DOCS_USER_SCENARIO: {
        path: '/user-scenario',
        frame: 'component',
        component: 'DocsUserScenario',
    },
};

// ihub.core のパネルの登録表 (components/panels/registry.js) の名前の一覧。(index.js から公開している。PAGE_DEFS の panel は、この中の名前)
// アプリが config の registry.panels で足す名前は、これと同じにできない。(resolveConfig が止める)
// 登録表と食い違わないことは、test/pages.test.mjs で確かめている。
// registry.js は、パネルの部品を import するので、テストから読めない。そのため、名前の一覧を、ここに素のデータで置く。
export const PANEL_NAMES = [
    'AccountMenus',
    'AccountOperators',
    'AccountPages',
    'BpmnMethods',
    'BpmnOverview',
    'BpmnPalettes',
    'BpmnStyles',
    'BridgeCockpit',
    'BridgeOverview',
    'BridgeSchedule',
    'Classes',
    'DddDeclarativeDesign',
    'DddHandsOnModeler',
    'DddLayerArchitecture',
    'DddModelDrivenDesign',
    'DddOverview',
    'DddUbiquitousLanguage',
    'DesignAssemblies',
    'DesignEvents',
    'DesignPanels',
    'DesignParts',
    'ER',
    'HelpEmpty',
    'MessagesModel',
    'Procedures',
    'ScreenTransitionDiagram',
    'SoghAccount',
    'SoghProjects',
    'SoghRepositories',
    'SystemConfigurationDiagram',
    'SystemDynamics',
    'TM',
    'TmAttributes',
    'TmEntities',
    'TmIdentifiers',
    'TmRelationships',
    'Wbs',
];

// ihub.core のページの登録表 (components/pages/registry.js) の名前の一覧。(index.js から公開している。PAGE_DEFS の component は、この中の名前)
// アプリが config の registry.pages で足す名前は、これと同じにできない。(resolveConfig が止める)
// 登録表と食い違わないことは、test/pages.test.mjs で確かめている。
export const PAGE_COMPONENT_NAMES = [
    'Actions',
    'Auth',
    'DocsClasses',
    'DocsCustomerJourneyMap',
    'DocsER',
    'DocsPAD',
    'DocsProcedures',
    'DocsScreenTransitionDiagram',
    'DocsTM',
    'DocsUML',
    'DocsUseCase',
    'DocsUserScenario',
    'Help',
    'ScrumProject',
    'ScrumProjectItem',
    'SystemDynamics',
    'SystemicDesign',
    'SystemicDesignContents',
    'Wbs',
    'WbsNode',
];
