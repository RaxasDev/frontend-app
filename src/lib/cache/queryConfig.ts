/**
 * Constantes de tempo em milissegundos.
 */
const MS = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
} as const;

/**
 * Configuracao de cache para dados imutaveis (paises, estados, etc.).
 * staleTime: 24 horas - dados raramente mudam
 * gcTime: 30 dias - mantem em cache por muito tempo
 */
export const IMMUTABLE_QUERY_CONFIG = {
  staleTime: MS.HOUR * 24,
  gcTime: MS.DAY * 30,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  persist: true,
} as const;

/**
 * Configuracao de cache para dados de referencia (CNAEs, CFOPs, etc.).
 * staleTime: 12 horas - dados mudam raramente
 * gcTime: 7 dias - mantem em cache por uma semana
 */
export const REFERENCE_QUERY_CONFIG = {
  staleTime: MS.HOUR * 12,
  gcTime: MS.DAY * 7,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  persist: true,
} as const;

/**
 * Configuracao de cache para dados de tenant (documentos, notificacoes, etc.).
 * staleTime: 30 minutos - dados podem mudar com frequencia
 * gcTime: 2 horas - mantem em cache por tempo moderado
 */
export const TENANT_QUERY_CONFIG = {
  staleTime: MS.MINUTE * 30,
  gcTime: MS.HOUR * 2,
  refetchOnMount: true,
  refetchOnWindowFocus: true,
  persist: false,
} as const;

/**
 * Configuracao de cache para dados em tempo real (notificacoes).
 * staleTime: 30 segundos - dados mudam frequentemente
 * gcTime: 5 minutos - mantem em cache por pouco tempo
 */
export const REALTIME_QUERY_CONFIG = {
  staleTime: MS.SECOND * 30,
  gcTime: MS.MINUTE * 5,
  refetchOnMount: true,
  refetchOnWindowFocus: true,
  persist: false,
} as const;

/**
 * Configuracao de cache para buscas em SearchSelect.
 * staleTime: 5 minutos - resultados de busca podem mudar
 * gcTime: 30 minutos - mantem em cache por tempo moderado
 */
export const SEARCH_SELECT_QUERY_CONFIG = {
  staleTime: MS.MINUTE * 5,
  gcTime: MS.MINUTE * 30,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  persist: false,
} as const;

/**
 * Configuracao padrao para queries dinamicas.
 * Usada como fallback no QueryClient.
 */
export const DYNAMIC_QUERY_CONFIG = {
  staleTime: MS.MINUTE * 5,
  gcTime: MS.MINUTE * 30,
} as const;

/**
 * Chaves de query padronizadas.
 * Segue o padrao: [modulo, acao, ...params]
 */
export const QUERY_KEYS = {
  /** Documentos do cliente */
  documents: {
    all: ["documents"] as const,
    list: (params?: Record<string, unknown>) => ["documents", "list", params] as const,
    detail: (id: string) => ["documents", "detail", id] as const,
    folders: () => ["documents", "folders"] as const,
    folder: (folderId: string) => ["documents", "folder", folderId] as const,
  },

  /** Notificacoes */
  notifications: {
    all: ["notifications"] as const,
    list: (params?: Record<string, unknown>) => ["notifications", "list", params] as const,
    detail: (id: string) => ["notifications", "detail", id] as const,
    unreadCount: () => ["notifications", "unread-count"] as const,
  },

  /** Dashboard */
  dashboard: {
    all: ["dashboard"] as const,
    summary: () => ["dashboard", "summary"] as const,
    stats: () => ["dashboard", "stats"] as const,
  },

  /** Paises */
  countries: {
    all: ["countries"] as const,
    list: () => ["countries", "list"] as const,
    search: (search: string) => ["countries", "search", search] as const,
  },

  /** Estados */
  states: {
    all: ["states"] as const,
    list: () => ["states", "list"] as const,
    byCountry: (countryId: string) => ["states", "by-country", countryId] as const,
    search: (search: string) => ["states", "search", search] as const,
  },

  /** Cidades */
  cities: {
    all: ["cities"] as const,
    byState: (stateId: string) => ["cities", "by-state", stateId] as const,
    search: (search: string) => ["cities", "search", search] as const,
  },

  /** Limites do cliente */
  customerLimits: {
    all: ["customer-limits"] as const,
    current: () => ["customer-limits", "current"] as const,
  },

  /** Usuario atual */
  currentUser: {
    all: ["current-user"] as const,
    profile: () => ["current-user", "profile"] as const,
  },
} as const;

/**
 * Tipos de query keys.
 */
export type QueryKeys = typeof QUERY_KEYS;
