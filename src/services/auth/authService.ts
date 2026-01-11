import { apiClient } from '@/services/api';
import type { AuthResponse, LoginCredentials, RefreshTokenRequest } from '@/types';

/**
 * Endpoints da API de autenticação.
 */
const AUTH_ENDPOINTS = {
  LOGIN: '/Auth/login',
  REFRESH: '/Auth/refresh',
  LOGOUT: '/Auth/logout',
  ME: '/Auth/me',
} as const;

/**
 * Serviço de autenticação.
 * Gerencia login, logout e refresh de tokens.
 * Tokens são gerenciados via cookies HTTP-Only no servidor.
 */
export const authService = {
  /**
   * Realiza login com email e senha.
   * Portal do cliente sempre envia isBackoffice: false.
   * @param credentials - Credenciais do usuário (email, password, tenantId opcional)
   * @returns Resposta de autenticação com dados do usuário e tenants
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.LOGIN, {
      ...credentials,
      isBackoffice: false,
    });
    return response.data;
  },

  /**
   * Realiza logout do usuário atual.
   * Remove os cookies de autenticação no servidor.
   */
  async logout(): Promise<void> {
    await apiClient.post(AUTH_ENDPOINTS.LOGOUT);
  },

  /**
   * Atualiza o token de acesso usando o refresh token (via cookie).
   * @param request - Requisição com tenantId opcional
   * @returns Nova resposta de autenticação com dados atualizados
   */
  async refreshToken(request?: RefreshTokenRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.REFRESH, request ?? {});
    return response.data;
  },

  /**
   * Verifica se o usuário está autenticado e retorna os dados atuais.
   * Útil para verificar sessão ao carregar a aplicação.
   * @returns Dados do usuário autenticado
   */
  async getCurrentUser(): Promise<AuthResponse> {
    const response = await apiClient.get<AuthResponse>(AUTH_ENDPOINTS.ME);
    return response.data;
  },
};
