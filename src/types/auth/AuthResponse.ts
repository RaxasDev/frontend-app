import type { AuthUser } from './AuthUser';
import type { AuthTenant } from './Tenant';

/**
 * Interface para resposta de autenticação da API.
 * Retornada após login ou refresh token bem-sucedido.
 * Nota: Tokens são enviados via cookies HTTP-Only, não no body.
 */
export interface AuthResponse {
  /** Tempo de expiração do token em segundos */
  expiresIn: number;
  /** Dados do usuário autenticado */
  user: AuthUser;
  /** Lista de tenants disponíveis para o usuário */
  tenants: AuthTenant[];
}
