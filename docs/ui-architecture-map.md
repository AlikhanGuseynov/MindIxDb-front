## Schema
AppArchitecture {
  appMeta: AppMeta
  routing: RoutingMap
  layouts: Layout[]
  pages: Page[]
  sharedComponents: Component[]
  modals: Modal[]
  uiFlows: UiFlow[]
  services: ServiceUsage[]
}

AppMeta {
  framework: "Angular"
  version?: string
  stateManagement?: "None" | "NgRx" | "Signals" | "Services"
  styling: "CSS" | "SCSS" | "Tailwind" | "Mixed"
  uiLibraries: string[]
  i18n?: boolean
  auth?: boolean
}

RoutingMap {
  type: "AngularRouter"
  routes: RouteNode[]
}

RouteNode {
  path: string
  page: string
  layout?: string
  guards?: string[]
  children?: RouteNode[]
}

Layout {
  id: string
  description?: string
  usedInRoutes: string[]
  structure: LayoutBlock[]
}

LayoutBlock {
  type: "header" | "sidebar" | "content" | "footer" | "custom"
  component?: string
}

Page {
  id: string
  name: string
  route: string
  layout?: string
  purpose: string
  blocks: PageBlock[]
  actions: UserAction[]
  modalsUsed: string[]
  dataDependencies: DataDependency[]
}

PageBlock {
  id: string
  type: "list" | "table" | "form" | "chart" | "text" | "custom"
  component: string
  reusable: boolean
  children?: PageBlock[]
}

Component {
  id: string
  name: string
  type: "presentational" | "container" | "layout" | "ui"
  inputs?: string[]
  outputs?: string[]
  usedIn: {
    pages: string[]
    components: string[]
  }
}

Modal {
  id: string
  name: string
  trigger: UserActionRef[]
  contentBlocks: PageBlock[]
  actions: UserAction[]
}

UserAction {
  id: string
  trigger: {
    type: "click" | "submit" | "select" | "hover"
    element: string
  }
  effect: ActionEffect[]
}

ActionEffect =
  | { type: "openModal"; modalId: string }
  | { type: "navigate"; route: string }
  | { type: "apiCall"; service: string; method: string }
  | { type: "stateChange"; target: string }

UiFlow {
  id: string
  name: string
  description: string
  steps: {
    page: string
    action: string
  }[]
}

DataDependency {
  source: "routeParam" | "queryParam" | "service" | "store"
  key: string
}

ServiceUsage {
  service: string
  methods: string[]
  usedInPages: string[]
}

NOTE ABOUT UserActionRef
UserActionRef is a reference object:
{ pageId: string, actionId: string }

## Result
```json
{
  "appMeta": {
    "framework": "Angular",
    "version": "0.0.0",
    "stateManagement": null,
    "styling": "Mixed",
    "uiLibraries": [
      "PrimeNG",
      "PrimeIcons",
      "Tailwind CSS",
      "ngx-echarts",
      "ngx-editor",
      "gridstack",
      "drawflow"
    ],
    "i18n": null,
    "auth": null
  },
  "routing": {
    "type": "AngularRouter",
    "routes": [
      {
        "path": "b/:token",
        "page": "public-board-view-page"
      },
      {
        "path": "auth",
        "page": "auth-shell-page",
        "layout": "auth-layout",
        "children": [
          {
            "path": "login",
            "page": "login-page"
          },
          {
            "path": "register",
            "page": "register-page"
          },
          {
            "path": "forgot-password",
            "page": "forgot-password-page"
          }
        ]
      },
      {
        "path": "",
        "page": "main-shell-page",
        "layout": "main-layout",
        "children": [
          {
            "path": "",
            "page": "dashboard-page"
          },
          {
            "path": "organization",
            "page": "organization-list-page"
          },
          {
            "path": "organization/:orgId",
            "page": "organization-by-id-page"
          },
          {
            "path": "organization/:orgId/project/:projectId",
            "page": "project-by-id-page"
          },
          {
            "path": "organization/:orgId/project/:projectId/data-base/:dataBaseId",
            "page": "data-base-view-page"
          },
          {
            "path": "chat/:chatId",
            "page": "chat-page"
          },
          {
            "path": "profile",
            "page": "profile-page"
          },
          {
            "path": "settings",
            "page": "settings-page"
          },
          {
            "path": "scripts",
            "page": "scripts-overview-page"
          },
          {
            "path": "organization/:orgId/project/:projectId/boards/:boardId",
            "page": "board-editor-page"
          },
          {
            "path": "projects/:projectId/subscriptions",
            "page": "subscriptions-list-page"
          },
          {
            "path": "projects/:projectId/subscriptions/new",
            "page": "subscription-form-page"
          },
          {
            "path": "projects/:projectId/subscriptions/:id/edit",
            "page": "subscription-form-page"
          },
          {
            "path": "projects/:projectId/subscriptions/:id/runs",
            "page": "subscription-runs-page"
          }
        ]
      }
    ]
  },
  "layouts": [
    {
      "id": "main-layout",
      "description": "Main application shell with sidebar, header, and routed content.",
      "usedInRoutes": [""],
      "structure": [
        {
          "type": "sidebar",
          "component": "SidebarComponent"
        },
        {
          "type": "header",
          "component": "HeaderComponent"
        },
        {
          "type": "content",
          "component": "RouterOutlet"
        }
      ]
    },
    {
      "id": "auth-layout",
      "description": "Auth shell with marketing panel and routed auth forms.",
      "usedInRoutes": ["auth"],
      "structure": [
        {
          "type": "custom",
          "component": "WrapperComponent"
        },
        {
          "type": "content",
          "component": "RouterOutlet"
        }
      ]
    }
  ],
  "pages": [
    {
      "id": "auth-shell-page",
      "name": "Auth Shell",
      "route": "auth",
      "layout": null,
      "purpose": "Wrap authentication routes with the auth shell layout.",
      "blocks": [
        {
          "id": "auth-shell-page-root",
          "type": "custom",
          "component": "WrapperComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": []
    },
    {
      "id": "main-shell-page",
      "name": "Main Shell",
      "route": "",
      "layout": null,
      "purpose": "Wrap authenticated routes with the main application layout.",
      "blocks": [
        {
          "id": "main-shell-page-root",
          "type": "custom",
          "component": "MainWrapperComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": []
    },
    {
      "id": "public-board-view-page",
      "name": "Public Board View",
      "route": "b/:token",
      "layout": null,
      "purpose": "Render a public board view based on a share token.",
      "blocks": [
        {
          "id": "public-board-view-page-root",
          "type": "custom",
          "component": "PublicBoardViewPageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "token"
        }
      ]
    },
    {
      "id": "login-page",
      "name": "Login",
      "route": "auth/login",
      "layout": "auth-layout",
      "purpose": "Authenticate users with email and password.",
      "blocks": [
        {
          "id": "login-page-root",
          "type": "form",
          "component": "LoginComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [
        {
          "id": "login-submit",
          "trigger": {
            "type": "submit",
            "element": "login form"
          },
          "effect": [
            {
              "type": "apiCall",
              "service": "AuthService",
              "method": "login"
            },
            {
              "type": "navigate",
              "route": ""
            }
          ]
        }
      ],
      "modalsUsed": [],
      "dataDependencies": []
    },
    {
      "id": "register-page",
      "name": "Register",
      "route": "auth/register",
      "layout": "auth-layout",
      "purpose": "Create a new user account.",
      "blocks": [
        {
          "id": "register-page-root",
          "type": "form",
          "component": "RegisterComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [
        {
          "id": "register-submit",
          "trigger": {
            "type": "submit",
            "element": "register form"
          },
          "effect": [
            {
              "type": "apiCall",
              "service": "AuthService",
              "method": "register"
            },
            {
              "type": "navigate",
              "route": "auth/login"
            }
          ]
        }
      ],
      "modalsUsed": [],
      "dataDependencies": []
    },
    {
      "id": "forgot-password-page",
      "name": "Forgot Password",
      "route": "auth/forgot-password",
      "layout": "auth-layout",
      "purpose": "Request a password reset link.",
      "blocks": [
        {
          "id": "forgot-password-page-root",
          "type": "form",
          "component": "ForgotPasswordComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [
        {
          "id": "forgot-password-submit",
          "trigger": {
            "type": "submit",
            "element": "forgot password form"
          },
          "effect": [
            {
              "type": "apiCall",
              "service": "AuthService",
              "method": "forgotPassword"
            },
            {
              "type": "navigate",
              "route": "auth/login"
            }
          ]
        }
      ],
      "modalsUsed": [],
      "dataDependencies": []
    },
    {
      "id": "dashboard-page",
      "name": "Dashboard",
      "route": "",
      "layout": "main-layout",
      "purpose": "Provide a workspace overview with summary widgets.",
      "blocks": [
        {
          "id": "dashboard-page-root",
          "type": "custom",
          "component": "DashboardComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": []
    },
    {
      "id": "organization-list-page",
      "name": "Organizations",
      "route": "organization",
      "layout": "main-layout",
      "purpose": "List and manage organizations.",
      "blocks": [
        {
          "id": "organization-list-page-root",
          "type": "custom",
          "component": "OrganizationListComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [
        {
          "id": "open-org-create-dialog",
          "trigger": {
            "type": "click",
            "element": "Add organization button"
          },
          "effect": [
            {
              "type": "openModal",
              "modalId": "org-create-dialog"
            }
          ]
        }
      ],
      "modalsUsed": [
        "org-create-dialog",
        "org-delete-dialog",
        "org-rename-dialog"
      ],
      "dataDependencies": []
    },
    {
      "id": "organization-by-id-page",
      "name": "Organization Detail",
      "route": "organization/:orgId",
      "layout": "main-layout",
      "purpose": "Display organization details and project list.",
      "blocks": [
        {
          "id": "organization-by-id-page-root",
          "type": "custom",
          "component": "OrganizationByIdComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [
        "org-create-project-dialog"
      ],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "orgId"
        }
      ]
    },
    {
      "id": "project-by-id-page",
      "name": "Project Detail",
      "route": "organization/:orgId/project/:projectId",
      "layout": "main-layout",
      "purpose": "Display project overview and manage related resources.",
      "blocks": [
        {
          "id": "project-by-id-page-root",
          "type": "custom",
          "component": "ProjectByIdComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [
        "project-create-script-dialog",
        "project-db-connection-dialog",
        "project-edit-dialog",
        "project-confirm-dialog",
        "scripts-details-drawer",
        "scripts-edit-dialog",
        "scripts-share-dialog",
        "scripts-run-result-dialog",
        "boards-list-create-dialog",
        "boards-list-rename-dialog"
      ],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "projectId"
        }
      ]
    },
    {
      "id": "data-base-view-page",
      "name": "Database View",
      "route": "organization/:orgId/project/:projectId/data-base/:dataBaseId",
      "layout": "main-layout",
      "purpose": "Visualize and edit database schema.",
      "blocks": [
        {
          "id": "data-base-view-page-root",
          "type": "custom",
          "component": "DataBaseViewComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "orgId"
        },
        {
          "source": "routeParam",
          "key": "projectId"
        },
        {
          "source": "routeParam",
          "key": "dataBaseId"
        }
      ]
    },
    {
      "id": "chat-page",
      "name": "Chat",
      "route": "chat/:chatId",
      "layout": "main-layout",
      "purpose": "Chat-based data exploration with message results.",
      "blocks": [
        {
          "id": "chat-page-root",
          "type": "custom",
          "component": "ChatComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [
        "chat-create-subscription-dialog"
      ],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "chatId"
        }
      ]
    },
    {
      "id": "profile-page",
      "name": "Profile",
      "route": "profile",
      "layout": "main-layout",
      "purpose": "Manage user profile details and avatar.",
      "blocks": [
        {
          "id": "profile-page-root",
          "type": "custom",
          "component": "ProfilePageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": []
    },
    {
      "id": "settings-page",
      "name": "Settings",
      "route": "settings",
      "layout": "main-layout",
      "purpose": "Configure user and integration settings.",
      "blocks": [
        {
          "id": "settings-page-root",
          "type": "custom",
          "component": "SettingsPageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [
        "settings-integrations-connect-dialog",
        "settings-integrations-rename-dialog",
        "settings-integrations-project-selector-dialog"
      ],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "projectId"
        },
        {
          "source": "queryParam",
          "key": "projectId"
        }
      ]
    },
    {
      "id": "scripts-overview-page",
      "name": "Scripts Overview",
      "route": "scripts",
      "layout": "main-layout",
      "purpose": "Search and manage scripts across projects.",
      "blocks": [
        {
          "id": "scripts-overview-page-root",
          "type": "custom",
          "component": "ScriptsOverviewPageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [
        "scripts-details-drawer",
        "scripts-edit-dialog",
        "scripts-share-dialog",
        "scripts-run-result-dialog"
      ],
      "dataDependencies": []
    },
    {
      "id": "board-editor-page",
      "name": "Board Editor",
      "route": "organization/:orgId/project/:projectId/boards/:boardId",
      "layout": "main-layout",
      "purpose": "Edit and share a board layout.",
      "blocks": [
        {
          "id": "board-editor-page-root",
          "type": "custom",
          "component": "BoardEditorPageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [
        "board-editor-share-dialog"
      ],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "orgId"
        },
        {
          "source": "routeParam",
          "key": "projectId"
        },
        {
          "source": "routeParam",
          "key": "boardId"
        }
      ]
    },
    {
      "id": "subscriptions-list-page",
      "name": "Subscriptions",
      "route": "projects/:projectId/subscriptions",
      "layout": "main-layout",
      "purpose": "List and manage subscriptions.",
      "blocks": [
        {
          "id": "subscriptions-list-page-root",
          "type": "custom",
          "component": "SubscriptionsListPageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [
        "subscriptions-confirm-dialog"
      ],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "projectId"
        }
      ]
    },
    {
      "id": "subscription-form-page",
      "name": "Subscription Form",
      "route": "projects/:projectId/subscriptions/:id",
      "layout": "main-layout",
      "purpose": "Create or edit a subscription.",
      "blocks": [
        {
          "id": "subscription-form-page-root",
          "type": "form",
          "component": "SubscriptionFormPageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "projectId"
        },
        {
          "source": "routeParam",
          "key": "id"
        }
      ]
    },
    {
      "id": "subscription-runs-page",
      "name": "Subscription Runs",
      "route": "projects/:projectId/subscriptions/:id/runs",
      "layout": "main-layout",
      "purpose": "View subscription execution history.",
      "blocks": [
        {
          "id": "subscription-runs-page-root",
          "type": "custom",
          "component": "SubscriptionRunsPageComponent",
          "reusable": false,
          "children": []
        }
      ],
      "actions": [],
      "modalsUsed": [],
      "dataDependencies": [
        {
          "source": "routeParam",
          "key": "projectId"
        },
        {
          "source": "routeParam",
          "key": "id"
        }
      ]
    }
  ],
  "sharedComponents": [
    {
      "id": "header-component",
      "name": "HeaderComponent",
      "type": "layout",
      "inputs": [],
      "outputs": [],
      "usedIn": {
        "pages": [
          "dashboard-page",
          "organization-list-page",
          "organization-by-id-page",
          "project-by-id-page",
          "data-base-view-page",
          "chat-page",
          "profile-page",
          "settings-page",
          "scripts-overview-page",
          "board-editor-page",
          "subscriptions-list-page",
          "subscription-form-page",
          "subscription-runs-page"
        ],
        "components": []
      }
    },
    {
      "id": "sidebar-component",
      "name": "SidebarComponent",
      "type": "layout",
      "inputs": [],
      "outputs": [],
      "usedIn": {
        "pages": [
          "dashboard-page",
          "organization-list-page",
          "organization-by-id-page",
          "project-by-id-page",
          "data-base-view-page",
          "chat-page",
          "profile-page",
          "settings-page",
          "scripts-overview-page",
          "board-editor-page",
          "subscriptions-list-page",
          "subscription-form-page",
          "subscription-runs-page"
        ],
        "components": []
      }
    },
    {
      "id": "script-table-component",
      "name": "ScriptTableComponent",
      "type": "presentational",
      "inputs": [
        "title",
        "scripts",
        "emptyMessage",
        "actionsDisabled"
      ],
      "outputs": [
        "view",
        "run",
        "edit",
        "share",
        "copy"
      ],
      "usedIn": {
        "pages": [
          "scripts-overview-page",
          "project-by-id-page"
        ],
        "components": []
      }
    }
  ],
  "modals": [
    {
      "id": "org-create-dialog",
      "name": "Create Organization Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "org-delete-dialog",
      "name": "Delete Organization Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "org-rename-dialog",
      "name": "Rename Organization Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "org-create-project-dialog",
      "name": "Create Project Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "project-create-script-dialog",
      "name": "Create Script Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "project-db-connection-dialog",
      "name": "Database Connection Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "project-edit-dialog",
      "name": "Edit Project Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "project-confirm-dialog",
      "name": "Project Confirmation Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "subscriptions-confirm-dialog",
      "name": "Subscriptions Confirmation Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "boards-list-create-dialog",
      "name": "Create Board Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "boards-list-rename-dialog",
      "name": "Rename Board Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "board-editor-share-dialog",
      "name": "Share Board Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "scripts-details-drawer",
      "name": "Script Details Drawer",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "scripts-edit-dialog",
      "name": "Script Edit Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "scripts-share-dialog",
      "name": "Script Share Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "scripts-run-result-dialog",
      "name": "Script Run Result Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "settings-integrations-connect-dialog",
      "name": "Integration Connect Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "settings-integrations-rename-dialog",
      "name": "Integration Rename Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "settings-integrations-project-selector-dialog",
      "name": "Integration Project Selector Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    },
    {
      "id": "chat-create-subscription-dialog",
      "name": "Create Subscription Dialog",
      "trigger": [],
      "contentBlocks": [],
      "actions": []
    }
  ],
  "uiFlows": [],
  "services": [
    {
      "service": "AuthService",
      "methods": [
        "login",
        "register",
        "forgotPassword",
        "logout",
        "getToken"
      ],
      "usedInPages": [
        "login-page",
        "register-page",
        "forgot-password-page"
      ]
    },
    {
      "service": "OrganizationService",
      "methods": [
        "list",
        "create",
        "update",
        "delete",
        "getById"
      ],
      "usedInPages": [
        "organization-list-page",
        "organization-by-id-page",
        "settings-page"
      ]
    },
    {
      "service": "ProjectService",
      "methods": [
        "getByOrganization",
        "create",
        "delete",
        "update",
        "getById"
      ],
      "usedInPages": [
        "organization-by-id-page",
        "project-by-id-page",
        "settings-page"
      ]
    },
    {
      "service": "DataBaseService",
      "methods": [
        "list",
        "create",
        "testConnection",
        "getSchema",
        "getDraftSchema",
        "updateDraftTable",
        "addColumnReference",
        "deleteColumnReference",
        "loadDraftChangeHistory"
      ],
      "usedInPages": [
        "project-by-id-page",
        "data-base-view-page",
        "subscription-form-page",
        "chat-page"
      ]
    },
    {
      "service": "ChatService",
      "methods": [
        "getChatById",
        "getMessages",
        "createChat"
      ],
      "usedInPages": [
        "project-by-id-page",
        "chat-page"
      ]
    },
    {
      "service": "SubscriptionsApi",
      "methods": [],
      "usedInPages": [
        "subscriptions-list-page",
        "subscription-form-page",
        "subscription-runs-page",
        "chat-page"
      ]
    },
    {
      "service": "BoardsService",
      "methods": [
        "getById",
        "list",
        "create",
        "update",
        "delete",
        "updatePublic"
      ],
      "usedInPages": [
        "project-by-id-page",
        "board-editor-page"
      ]
    },
    {
      "service": "BoardWidgetsService",
      "methods": [
        "getUnplacedWidgets",
        "placeWidget",
        "createTextWidget",
        "delete",
        "updateLayout"
      ],
      "usedInPages": [
        "board-editor-page"
      ]
    },
    {
      "service": "PublicBoardsService",
      "methods": [
        "getByToken"
      ],
      "usedInPages": [
        "public-board-view-page"
      ]
    },
    {
      "service": "IntegrationsApiService",
      "methods": [],
      "usedInPages": [
        "settings-page"
      ]
    },
    {
      "service": "SavedScriptsService",
      "methods": [],
      "usedInPages": [
        "scripts-overview-page",
        "project-by-id-page"
      ]
    },
    {
      "service": "ProfileService",
      "methods": [
        "getMe",
        "updateMe",
        "uploadAvatar",
        "removeAvatar"
      ],
      "usedInPages": [
        "profile-page",
        "settings-page"
      ]
    },
    {
      "service": "SignalrService",
      "methods": [
        "startConnection",
        "sendMessage",
        "isConnected$",
        "onNewMessage$",
        "onUpdateMessage$",
        "onPartAdded$"
      ],
      "usedInPages": [
        "chat-page"
      ]
    }
  ]
}
```
