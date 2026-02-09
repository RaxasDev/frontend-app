import { UserType } from '../user/UserType';

/**
 * Interface para usuário autenticado retornado pela API.
 * Representa os dados básicos do usuário após login.
 */
export interface AuthUser {
  /** Identificador único do usuário */
  id: string;
  /** Nome completo do usuário */
  name: string;
  /** Email do usuário */
  email: string;
  /** Tipo de usuário */
  userType: UserType;
  /** Indica se o usuário é desenvolvedor */
  isDeveloper: boolean;
  /** ID do customer associado (apenas para UserType = Customer) */
  customerId?: string;
  /** Lista de permissões do usuário */
  permissions: string[];
  /** URL da foto de perfil */
  photoUrl?: string;
  /** Lista de tipos de licença ativos (apenas para Customer) */
  activeLicenses?: number[];
  /** Indica se o usuário precisa responder o NPS trimestral */
  needsNpsResponse?: boolean;
}
