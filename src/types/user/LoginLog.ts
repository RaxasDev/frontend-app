/**
 * Enum que define os tipos de resultado de tentativa de login.
 */
export enum LoginResultType {
  /** Login realizado com sucesso. */
  Success = 1,
  /** Credenciais inválidas (email ou senha incorretos). */
  InvalidCredentials = 2,
  /** Usuário não encontrado. */
  UserNotFound = 3,
  /** Usuário desativado. */
  UserInactive = 4,
  /** Conta bloqueada por múltiplas tentativas falhadas. */
  AccountLocked = 5,
  /** Acesso fora do horário permitido. */
  OutsideAllowedHours = 6,
  /** Sem acesso ao tenant selecionado. */
  TenantAccessDenied = 7,
}

/**
 * Interface que representa um log de login.
 */
export interface LoginLog {
  /** ID único do log. */
  id: string;
  /** Email utilizado na tentativa. */
  email: string;
  /** Endereço IP de origem. */
  ipAddress: string;
  /** User-Agent do navegador/cliente. */
  userAgent: string | null;
  /** Resultado da tentativa. */
  result: LoginResultType;
  /** Mensagem adicional sobre o resultado. */
  resultMessage: string | null;
  /** Data e hora da tentativa. */
  attemptedAt: string;
}

/**
 * Interface para resposta paginada de logs de login.
 */
export interface LoginLogsResponse {
  /** Lista de logs de login. */
  data: LoginLog[];
  /** Total de registros. */
  total: number;
  /** Número da página atual. */
  pageNumber: number;
  /** Tamanho da página. */
  pageSize: number;
}

/**
 * Mapeia o resultado do login para um label amigável.
 */
export const loginResultLabels: Record<LoginResultType, string> = {
  [LoginResultType.Success]: 'Sucesso',
  [LoginResultType.InvalidCredentials]: 'Credenciais Inválidas',
  [LoginResultType.UserNotFound]: 'Usuário Não Encontrado',
  [LoginResultType.UserInactive]: 'Usuário Inativo',
  [LoginResultType.AccountLocked]: 'Conta Bloqueada',
  [LoginResultType.OutsideAllowedHours]: 'Fora do Horário',
  [LoginResultType.TenantAccessDenied]: 'Acesso ao Tenant Negado',
};

/**
 * Mapeia o resultado do login para uma variante de badge.
 */
export const loginResultVariants: Record<
  LoginResultType,
  'success' | 'warning' | 'danger' | 'secondary'
> = {
  [LoginResultType.Success]: 'success',
  [LoginResultType.InvalidCredentials]: 'danger',
  [LoginResultType.UserNotFound]: 'warning',
  [LoginResultType.UserInactive]: 'warning',
  [LoginResultType.AccountLocked]: 'danger',
  [LoginResultType.OutsideAllowedHours]: 'warning',
  [LoginResultType.TenantAccessDenied]: 'danger',
};
