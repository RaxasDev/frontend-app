import { apiClient } from '@/services/api';
import type {
  AuthResponse,
  LoginCredentials,
  RefreshTokenRequest,
  RequestPasswordResetRequest,
  RequestPasswordResetResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
} from '@/types';

/**
 * Endpoints da API de autenticação.
 */
const AUTH_ENDPOINTS = {
  LOGIN: '/Auth/login',
  REFRESH: '/Auth/refresh',
  LOGOUT: '/Auth/logout',
  ME: '/Auth/me',
  REQUEST_PASSWORD_RESET: '/auth/request-password-reset',
  RESET_PASSWORD: '/auth/reset-password',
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

  /**
   * Solicita o envio do link de redefinição de senha.
   * Por segurança, o backend retorna 200 mesmo quando o e-mail não está cadastrado.
   * @param request - Email do usuário
   * @returns Resposta genérica com mensagem
   */
  async requestPasswordReset(
    request: RequestPasswordResetRequest,
  ): Promise<RequestPasswordResetResponse> {
    const response = await apiClient.post<RequestPasswordResetResponse>(
      AUTH_ENDPOINTS.REQUEST_PASSWORD_RESET,
      request,
    );
    return response.data;
  },

  /**
   * Redefine a senha do usuário utilizando o token recebido por e-mail.
   * @param request - Token + nova senha + confirmação
   * @returns Resposta com mensagem
   */
  async resetPassword(
    request: ResetPasswordRequest,
  ): Promise<ResetPasswordResponse> {
    const response = await apiClient.post<ResetPasswordResponse>(
      AUTH_ENDPOINTS.RESET_PASSWORD,
      request,
    );
    return response.data;
  },
};
