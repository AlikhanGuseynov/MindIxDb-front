/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/api/auth/login',
        REGISTER: '/api/auth/register',
        REFRESH: '/api/auth/refresh',
        LOGOUT: '/api/auth/logout'
    },
    ORGANIZATION: {
        LIST: '/api/organizations',
        BY_ID: (id: string) => `/api/organizations/${id}`,
        CREATE: '/api/organizations',
        UPDATE: (id: string) => `/api/organizations/${id}`,
        DELETE: (id: string) => `/api/organizations/${id}`
    },
    PROJECT: {
        LIST: (orgId: string) => `/api/organizations/${orgId}/projects`,
        BY_ID: (orgId: string, projectId: string) => `/api/organizations/${orgId}/projects/${projectId}`,
        CREATE: (orgId: string) => `/api/organizations/${orgId}/projects`,
        UPDATE: (orgId: string, projectId: string) => `/api/organizations/${orgId}/projects/${projectId}`,
        DELETE: (orgId: string, projectId: string) => `/api/organizations/${orgId}/projects/${projectId}`,
        SCRIPTS: (orgId: string, projectId: string) => `/api/organizations/${orgId}/projects/${projectId}/scripts`,
        CHATS: (orgId: string, projectId: string) => `/api/organizations/${orgId}/projects/${projectId}/chats`
    },
    DATABASE: {
        BY_ID: (orgId: string, projectId: string, dbId: string) =>
            `/api/organizations/${orgId}/projects/${projectId}/databases/${dbId}`
    },
    CHAT: {
        BY_ID: (chatId: string) => `/api/chats/${chatId}`,
        MESSAGES: (chatId: string) => `/api/chats/${chatId}/messages`,
        SEND_MESSAGE: (chatId: string) => `/api/chats/${chatId}/messages`
    }
} as const;

/**
 * SignalR Hub URLs
 */
export const SIGNALR_HUBS = {
    CHAT: '/hubs/chat'
} as const;

/**
 * SignalR Event Names
 */
export const SIGNALR_EVENTS = {
    // Server -> Client events
    NEW_MESSAGE: 'newMessage',
    UPDATE_MESSAGE: 'updateMessage',
    STEP_COMPLETED: 'stepCompleted',
    TABLE_PREVIEW: 'tablePreview',
    PART_ADDED: 'messagePartAdded',

    // Client -> Server methods
    JOIN_CHAT_GROUP: 'JoinChatGroup',
    SEND_MESSAGE: 'SendMessage',
    LEAVE_CHAT_GROUP: 'LeaveChatGroup'
} as const;

/**
 * Storage Keys
 */
export const STORAGE_KEYS = {
    AUTH_TOKEN: 'auth_token',
    REFRESH_TOKEN: 'refresh_token',
    USER_PREFERENCES: 'user_preferences'
} as const;
