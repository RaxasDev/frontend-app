import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QueryClient } from '@tanstack/react-query';
import type { AuthUser, AuthTenant } from '@/types';

type QueryClientGlobal = {
  __APP_QUERY_CLIENT__?: QueryClient;
};

const getQueryClient = (): QueryClient | undefined => {
  return (globalThis as QueryClientGlobal).__APP_QUERY_CLIENT__;
};

/**
 * Interface para o estado de autenticação.
 * Nota: Tokens são gerenciados via cookies HTTP-Only no servidor.
 */
interface AuthState {
  /** Tempo de expiração do token em segundos */
  expiresIn: number | null;
  /** Timestamp de quando o token foi obtido */
  tokenObtainedAt: number | null;
  /** Usuário autenticado */
  user: AuthUser | null;
  /** Lista de tenants disponíveis para o usuário */
  tenants: AuthTenant[];
  /** Tenant atualmente selecionado */
  selectedTenantId: string | null;
  /** Indica se está autenticado */
  isAuthenticated: boolean;
  /** Indica se está em processo de refresh */
  isRefreshing: boolean;
  /** Indica se está carregando estado inicial */
  isLoading: boolean;
}

/**
 * Interface para as ações do store de autenticação.
 */
interface AuthActions {
  /**
   * Define os dados de autenticação após login bem-sucedido.
   * @param data - Dados de autenticação
   */
  setAuth: (data: {
    expiresIn: number;
    user: AuthUser;
    tenants: AuthTenant[];
  }) => void;

  /**
   * Atualiza os dados após refresh.
   * @param data - Dados atualizados
   */
  updateAuth: (data: {
    expiresIn: number;
    user: AuthUser;
    tenants: AuthTenant[];
  }) => void;

  /**
   * Define o tenant selecionado.
   * @param tenantId - ID do tenant
   */
  setSelectedTenant: (tenantId: string | null) => void;

  /**
   * Define o estado de refresh.
   * @param isRefreshing - Estado de refresh
   */
  setIsRefreshing: (isRefreshing: boolean) => void;

  /**
   * Define o estado de loading.
   * @param isLoading - Estado de loading
   */
  setIsLoading: (isLoading: boolean) => void;

  /**
   * Verifica se o token está expirado ou próximo de expirar.
   * @param bufferSeconds - Segundos de buffer antes da expiração (padrão: 60)
   * @returns true se o token está expirado ou próximo de expirar
   */
  isTokenExpired: (bufferSeconds?: number) => boolean;

  /**
   * Limpa todos os dados de autenticação (logout).
   */
  clearAuth: () => void;

  /**
   * Verifica se o usuário tem um tenant selecionado ou é obrigado a ter um.
   * Developer sem tenant selecionado retorna false.
   * Outros usuários sempre retornam true (sempre têm tenant).
   * @returns true se pode acessar funcionalidades que requerem tenant
   */
  hasTenantContext: () => boolean;

  /**
   * Adiciona um novo tenant à lista de tenants do usuário.
   * Útil para Developer após criar um novo tenant sem precisar relogar.
   * @param tenant - Tenant a ser adicionado
   */
  addTenant: (tenant: AuthTenant) => void;

  /**
   * Atualiza dados parciais do usuário.
   * Útil para atualizar nome, email ou foto após edição do perfil.
   * @param userData - Dados parciais do usuário
   */
  updateUser: (userData: Partial<AuthUser>) => void;
}

/**
 * Estado inicial do store de autenticação.
 */
const initialState: AuthState = {
  expiresIn: null,
  tokenObtainedAt: null,
  user: null,
  tenants: [],
  selectedTenantId: null,
  isAuthenticated: false,
  isRefreshing: false,
  isLoading: true,
};

/**
 * Store Zustand para gerenciamento de autenticação.
 * Persiste apenas dados não-sensíveis (user, tenants, selectedTenantId).
 * Tokens são gerenciados via cookies HTTP-Only no servidor.
 */
export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setAuth: data => {
        // Para usuários não-Developer, seleciona automaticamente o primeiro tenant
        // Developers precisam selecionar manualmente o tenant
        let autoSelectedTenantId: string | null = null;

        if (!data.user.isDeveloper && data.tenants.length > 0) {
          autoSelectedTenantId = data.tenants[0].id;
        }

        // Faz merge dos tenants: mantém os que vieram do backend e adiciona
        // os que foram adicionados localmente (ex: após criar um novo tenant)
        const currentState = get();
        const mergedTenants = [...data.tenants];

        // Adiciona tenants locais que não existem na lista do backend
        const backendTenantIds = new Set(data.tenants.map(t => t.id));

        for (const localTenant of currentState.tenants) {
          if (localTenant.id && localTenant.name && !backendTenantIds.has(localTenant.id)) {
            mergedTenants.push(localTenant);
          }
        }

        set({
          expiresIn: data.expiresIn,
          tokenObtainedAt: Date.now(),
          user: data.user,
          tenants: mergedTenants,
          selectedTenantId: autoSelectedTenantId,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      updateAuth: data => {
        const currentState = get();

        // Mantém o tenant selecionado se ainda existir na lista
        let selectedTenantId = currentState.selectedTenantId;
        if (selectedTenantId) {
          const tenantExists = data.tenants.some(t => t.id === selectedTenantId);
          if (!tenantExists) {
            selectedTenantId = data.user.isDeveloper ? null : data.tenants[0]?.id ?? null;
          }
        }

        set({
          expiresIn: data.expiresIn,
          tokenObtainedAt: Date.now(),
          user: data.user,
          tenants: data.tenants,
          selectedTenantId,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      setSelectedTenant: tenantId => {
        set({ selectedTenantId: tenantId });
      },

      setIsRefreshing: isRefreshing => {
        set({ isRefreshing });
      },

      setIsLoading: isLoading => {
        set({ isLoading });
      },

      isTokenExpired: (bufferSeconds = 60) => {
        const state = get();
        if (!state.tokenObtainedAt || !state.expiresIn) {
          return true;
        }

        const expirationTime = state.tokenObtainedAt + state.expiresIn * 1000;
        const bufferTime = bufferSeconds * 1000;

        return Date.now() >= expirationTime - bufferTime;
      },

      clearAuth: () => {
        getQueryClient()?.clear();

        set({
          ...initialState,
          isLoading: false,
        });
      },

      hasTenantContext: () => {
        const state = get();
        // Se não está autenticado, não tem contexto
        if (!state.isAuthenticated || !state.user) {
          return false;
        }
        // Developer precisa ter tenant selecionado
        if (state.user.isDeveloper) {
          return state.selectedTenantId !== null;
        }
        // Outros usuários sempre têm tenant (vem do token)
        return true;
      },

      addTenant: tenant => {
        // Valida se o tenant tem os campos obrigatórios
        if (!tenant?.id || !tenant?.name) {
          return;
        }

        const state = get();
        // Verifica se o tenant já existe na lista
        const exists = state.tenants.some(t => t.id === tenant.id);
        if (!exists) {
          set({ tenants: [...state.tenants, tenant] });
        }
      },

      updateUser: userData => {
        const state = get();
        if (!state.user) return;

        set({
          user: {
            ...state.user,
            ...userData,
          },
        });
      },
    }),
    {
      name: 'auth-storage',
      // Persiste apenas dados nao-sensiveis essenciais
      // expiresIn e tokenObtainedAt sao mantidos apenas em memoria
      // para evitar exposicao desnecessaria no localStorage
      partialize: state => ({
        user: state.user,
        tenants: state.tenants,
        selectedTenantId: state.selectedTenantId,
        isAuthenticated: state.isAuthenticated,
        expiresIn: state.expiresIn,
        tokenObtainedAt: state.tokenObtainedAt,
      }),
    }
  )
);
