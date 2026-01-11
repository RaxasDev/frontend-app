/**
 * Interface para credenciais de login.
 * Enviada para autenticação do usuário.
 */
export interface LoginCredentials {
  /** Email do usuário */
  email: string;
  /** Senha do usuário */
  password: string;
  /** ID do tenant (opcional, para login multi-tenant) */
  tenantId?: string | null;
}
