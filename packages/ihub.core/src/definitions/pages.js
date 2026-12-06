// ページの定義。(import しない、素のデータ。node --test で、そのまま検査できる)
// タブのあるページ (frame: 'tabs') の、タブの一覧と、各タブに出すパネルの名前。
//   selected … 初めに開くタブの code。(URL の ?tab= が無いときに開く)
//   list     … タブの一覧。code・label のほかに、panel (パネルの登録表 components/panels/registry.js の名前) と、props (パネルに渡す値) を持つ
// ページの id (PAGE_*)・タブの code は、URL の ?tab=・設定の tabs/panels の鍵なので、変えない。
// 一度付けたパネルの名前も、変えない。(アプリの設定・これからの data/ の定義に書かれるため)
// 設定の tabs[pageId] (hooks/usePageTabs.js) で、足す・重ねる・消す。(mergeTabs。definitions/tabs.js)
// (yanqirenshi/iHub#300)
export const PAGE_DEFS = {
    PAGE_API: {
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
        frame: 'tabs',
        tabs: {
            selected: 'wbs',
            list: [
                { code: 'wbs', label: 'Wbs', panel: 'Wbs', props: { start_id: '1' } },
            ],
        },
    },
    PAGE_SCRUM: {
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
