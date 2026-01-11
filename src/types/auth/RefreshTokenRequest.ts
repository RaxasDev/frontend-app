/**
 * Interface para requisição de refresh token.
 * Enviada para renovar o token de acesso.
 * Nota: O refresh token é enviado via cookie HTTP-Only automaticamente.
 */
export interface RefreshTokenRequest {
  /** ID do tenant (opcional, para contexto multi-tenant) */
  tenantId?: string | null;
}
