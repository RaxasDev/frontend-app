import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { APP_CONFIG } from '@/config/app';
import { useAuthStore } from '@/stores';
import { getGlobalToast } from '@/components/ui/ToastProvider';
import type { ApiError, AuthResponse } from '@/types';

/**
 * Identificador do tipo de cliente para separação de cookies.
 * App usa cookies com prefixo 'app_'.
 */
const CLIENT_TYPE = 'app';

/**
 * Instância do Axios configurada para a API do backend.
 * Configurada com withCredentials para enviar cookies HTTP-Only.
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Type': CLIENT_TYPE,
  },
  withCredentials: true,
});

/**
 * Flag para evitar múltiplas tentativas de refresh simultâneas.
 */
let isRefreshing = false;

/**
 * Fila de requisições que falharam e aguardam o refresh do token.
 */
let failedQueue: Array<{
  resolve: () => void;
  reject: (error: Error) => void;
  config: InternalAxiosRequestConfig;
}> = [];

/**
 * Processa a fila de requisições após o refresh do token.
 * @param error - Erro se o refresh falhou, null se bem-sucedido
 */
const processQueue = (error: Error | null = null): void => {
  failedQueue.forEach(promise => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
  failedQueue = [];
};

/**
 * Extrai a mensagem de erro da resposta da API.
 * Suporta dois formatos:
 * - { error: { message: "..." } } - formato padrão do backend
 * - { message: "..." } - formato alternativo
 * @param error - Erro do Axios
 * @returns Mensagem de erro formatada
 */
const extractErrorMessage = (error: AxiosError<ApiError>): string => {
  const data = error.response?.data;

  // Formato padrão do backend: { error: { message: "..." } }
  if (data?.error?.message) {
    return data.error.message;
  }

  // Formato alternativo: { message: "..." }
  if (data?.message) {
    return data.message;
  }

  // Detalhes de validação no formato padrão: { error: { details: {...} } }
  if (data?.error?.details) {
    const messages = Object.values(data.error.details).flat();
    if (messages.length > 0) {
      return messages.join(', ');
    }
  }

  // Detalhes de validação no formato alternativo: { details: {...} }
  if (data?.details) {
    const messages = Object.values(data.details).flat();
    if (messages.length > 0) {
      return messages.join(', ');
    }
  }

  // Fallback para mensagens padrão baseadas no status
  switch (error.response?.status) {
    case 400:
      return 'Requisição inválida. Verifique os dados enviados.';
    case 401:
      return 'Credenciais inválidas.';
    case 403:
      return 'Você não tem permissão para esta ação.';
    case 404:
      return 'Recurso não encontrado.';
    case 422:
      return 'Dados inválidos. Verifique os campos.';
    case 429:
      return 'Muitas requisições. Aguarde um momento.';
    case 500:
      return 'Erro interno do servidor. Tente novamente.';
    case 502:
    case 503:
    case 504:
      return 'Servidor indisponível. Tente novamente mais tarde.';
    default:
      return error.message || 'Ocorreu um erro inesperado.';
  }
};

/**
 * Verifica se a requisição deve mostrar toast de sucesso.
 * @param config - Configuração da requisição
 * @returns true se deve mostrar toast de sucesso
 */
const shouldShowSuccessToast = (config: InternalAxiosRequestConfig): boolean => {
  const method = config.method?.toUpperCase();
  const silentSuccess = (config as InternalAxiosRequestConfig & { silentSuccess?: boolean }).silentSuccess;

  if (silentSuccess) return false;

  // Mostra toast de sucesso apenas para métodos que modificam dados
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method || '');
};

/**
 * Verifica se a requisição deve suprimir notificações.
 * @param config - Configuração da requisição
 * @returns true se deve suprimir notificações
 */
const shouldSuppressNotification = (config: InternalAxiosRequestConfig): boolean => {
  // Requisições de refresh, login e me não devem mostrar toast automático
  const url = config.url || '';
  const suppressUrls = [
    '/Auth/refresh',
    '/Auth/login',
    '/Auth/me',
    '/auth/request-password-reset',
    '/auth/reset-password',
  ];
  return suppressUrls.some(path => url.includes(path));
};

/**
 * Obtém a mensagem de sucesso baseada no método HTTP.
 * @param method - Método HTTP utilizado
 * @returns Mensagem de sucesso apropriada
 */
const getSuccessMessage = (method: string): string => {
  switch (method.toUpperCase()) {
    case 'POST':
      return 'Registro criado com sucesso!';
    case 'PUT':
    case 'PATCH':
      return 'Registro atualizado com sucesso!';
    case 'DELETE':
      return 'Registro removido com sucesso!';
    default:
      return 'Operação realizada com sucesso!';
  }
};

/**
 * Verifica se a requisição é de autenticação (login/refresh).
 * Essas requisições não devem tentar refresh automático de token.
 * Nota: /Auth/me NÃO está incluído pois deve tentar refresh se o token expirou.
 * @param config - Configuração da requisição
 * @returns true se for requisição de autenticação
 */
const isAuthRequest = (config: InternalAxiosRequestConfig): boolean => {
  const url = config.url || '';
  const authUrls = ['/Auth/login', '/Auth/refresh'];
  return authUrls.some(path => url.includes(path));
};

/**
 * Interceptor de requisição para refresh proativo do token.
 * Verifica se o token está expirado ou próximo de expirar ANTES de enviar a requisição,
 * evitando o ciclo: requisição → 401 → refresh → retry.
 */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const authStore = useAuthStore.getState();
    const isAuthReq = isAuthRequest(config);

    if (isAuthReq || !authStore.isAuthenticated) {
      return config;
    }

    const tokenExpired = authStore.isTokenExpired(120);

    if (!tokenExpired) {
      return config;
    }

    if (isRefreshing) {
      return new Promise<InternalAxiosRequestConfig>((resolve, reject) => {
        failedQueue.push({
          resolve: () => resolve(config),
          reject,
          config,
        });
      });
    }

    isRefreshing = true;

    try {
      authStore.setIsRefreshing(true);

      const response = await axios.post<AuthResponse>(
        `${APP_CONFIG.API_BASE_URL}/Auth/refresh`,
        { tenantId: authStore.selectedTenantId },
        {
          withCredentials: true,
          headers: { 'X-Client-Type': CLIENT_TYPE },
        }
      );

      const { expiresIn, user, tenants } = response.data;
      authStore.updateAuth({ expiresIn, user, tenants });

      processQueue(null);

      return config;
    } catch (refreshError) {
      processQueue(refreshError as Error);
      handleAuthFailure();
      return Promise.reject(
        new axios.Cancel('Sessão expirada. Redirecionando para login.')
      );
    } finally {
      isRefreshing = false;
      authStore.setIsRefreshing(false);
    }
  }
);

/**
 * Interceptor de resposta para tratamento de erros, refresh automático e toasts.
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const toast = getGlobalToast();
    const config = response.config;

    // Mostra toast de sucesso para operações de modificação
    if (toast && shouldShowSuccessToast(config) && !shouldSuppressNotification(config)) {
      const method = config.method || 'GET';
      toast.success({
        title: 'Sucesso',
        description: getSuccessMessage(method),
      });
    }

    return response;
  },
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const toast = getGlobalToast();

    // Verifica se deve suprimir notificação (inclui login e refresh)
    const suppressNotification = originalRequest ? shouldSuppressNotification(originalRequest) : false;

    // Verifica se é requisição de autenticação (login/refresh/me)
    // Essas requisições NÃO devem tentar refresh automático
    const isAuthReq = originalRequest ? isAuthRequest(originalRequest) : false;

    const status = error.response?.status;

    // 401 = não autenticado (token ausente/expirado)
    // 403 sem código FORBIDDEN = possível token expirado (safety net para edge cases)
    // 403 com código FORBIDDEN = permissão negada real (não tenta refresh)
    const errorCode = error.response?.data?.error?.code;
    const isAuthError =
      status === 401 || (status === 403 && errorCode !== 'FORBIDDEN');

    // Se NÃO é erro de auth, não tem config, ou é requisição de auth, trata o erro diretamente
    if (!isAuthError || !originalRequest || isAuthReq) {
      // Mostra toast de erro apenas se não for suprimido
      if (toast && !suppressNotification) {
        const errorMessage = extractErrorMessage(error);

        // Determina se é erro ou warning baseado no status
        const displayStatus = status || 0;
        if (displayStatus >= 500 || !error.response) {
          toast.error({
            title: 'Erro',
            description: errorMessage,
          });
        } else if (displayStatus >= 400 && displayStatus < 500) {
          toast.warning({
            title: 'Atenção',
            description: errorMessage,
          });
        }
      }
      return Promise.reject(error);
    }

    // Se já tentou retry, não tenta novamente
    if (originalRequest._retry) {
      handleAuthFailure();
      return Promise.reject(error);
    }

    // Se já está fazendo refresh, adiciona na fila
    if (isRefreshing) {
      return new Promise<AxiosResponse>((resolve, reject) => {
        failedQueue.push({
          resolve: () => resolve(apiClient(originalRequest)),
          reject,
          config: originalRequest,
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const authStore = useAuthStore.getState();
    const selectedTenantId = authStore.selectedTenantId;

    try {
      authStore.setIsRefreshing(true);

      // Faz requisição de refresh - o refresh token é enviado automaticamente via cookie
      const response = await axios.post<AuthResponse>(
        `${APP_CONFIG.API_BASE_URL}/Auth/refresh`,
        { tenantId: selectedTenantId },
        {
          withCredentials: true,
          headers: {
            'X-Client-Type': CLIENT_TYPE,
          },
        }
      );

      const { expiresIn, user, tenants } = response.data;

      // Atualiza os dados no store
      authStore.updateAuth({ expiresIn, user, tenants });

      // Processa fila de requisições pendentes
      processQueue(null);

      // Refaz a requisição original
      return apiClient(originalRequest);
    } catch (refreshError) {
      // Se o refresh falhar, faz logout
      processQueue(refreshError as Error);
      handleAuthFailure();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
      authStore.setIsRefreshing(false);
    }
  }
);

/**
 * Trata falha de autenticação limpando dados e redirecionando.
 */
const handleAuthFailure = (): void => {
  const authStore = useAuthStore.getState();
  const toast = getGlobalToast();
  const isOnLoginPage = window.location.pathname.includes('/login');

  authStore.clearAuth();

  // Mostra toast informando sobre a sessão expirada apenas se não estiver na página de login
  if (toast && !isOnLoginPage) {
    toast.warning({
      title: 'Sessão expirada',
      description: 'Sua sessão expirou. Faça login novamente.',
    });
  }

  // Redireciona para login se não estiver já lá
  if (!isOnLoginPage) {
    window.location.href = '/login';
  }
};

export { apiClient };
