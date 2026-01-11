/**
 * Interface para tenant simplificado na autenticação.
 * Usado no contexto de login e seleção de tenant.
 */
export interface AuthTenant {
  /** Identificador único do tenant */
  id: string;
  /** Nome do tenant */
  name: string;
}
