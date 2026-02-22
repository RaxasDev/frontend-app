import type { BaseEntity } from '../common/BaseEntity';
import type { UserType } from './UserType';
import type { EntityStatus } from './EntityStatus';
import type { AccessSchedule } from './AccessSchedule';

/**
 * Interface para role associada ao usuário.
 */
export interface UserRole {
  /** ID da role */
  id: string;
  /** Nome da role */
  name: string;
}

/**
 * Interface para tenant associado ao usuário.
 */
export interface UserTenant {
  /** ID do tenant */
  id: string;
  /** Nome do tenant */
  name: string;
}

/**
 * Interface para usuário completo do sistema.
 * Representa um usuário com todos os seus dados.
 */
export interface User extends BaseEntity {
  /** Nome completo do usuário */
  name: string;
  /** Email do usuário */
  email: string;
  /** Telefone do usuário para notificações WhatsApp (formato: +5511999999999) */
  phone: string | null;
  /** Tipo/nível de acesso do usuário */
  userType: UserType;
  /** Status atual do usuário */
  status: EntityStatus;
  /** Data do último acesso (login bem-sucedido) */
  lastAccess: string | null;
  /** Roles atribuídas ao usuário */
  roles: UserRole[];
  /** Tenants que o usuário tem acesso */
  tenants: UserTenant[];
  /** Configuração de horários de acesso */
  accessSchedule: AccessSchedule;
}

/**
 * Parâmetros para busca de usuários.
 */
export interface GetUsersParams {
  /** Número da página (1-based) */
  pageNumber?: number;
  /** Tamanho da página */
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  /** Termo de busca (nome ou email) */
  search?: string;
  /** Filtro por status */
  status?: EntityStatus;
}

/**
 * Request para criação de usuário.
 */
export interface CreateUserRequest {
  /** Nome do usuário */
  name: string;
  /** Email do usuário */
  email: string;
  /** Telefone do usuário para notificações WhatsApp (formato: +5511999999999) */
  phone?: string | null;
  /** Senha do usuário */
  password: string;
  /** Tipo do usuário */
  userType?: UserType;
  /** IDs das roles a serem atribuídas */
  roleIds?: string[];
  /** ID do tenant ao qual o usuário pertence (obrigatório exceto para Developer) */
  tenantId?: string | null;
  /** Configuração de horários de acesso */
  accessSchedule?: AccessSchedule;
}

/**
 * Request para atualização de usuário.
 */
export interface UpdateUserRequest {
  /** Nome do usuário */
  name: string;
  /** Email do usuário */
  email: string;
  /** Telefone do usuário para notificações WhatsApp (formato: +5511999999999) */
  phone?: string | null;
  /** Status do usuário */
  status: EntityStatus;
  /** Nova senha (opcional) */
  password?: string;
  /** IDs das roles a serem atribuídas */
  roleIds?: string[];
  /** ID do tenant ao qual o usuário pertence (obrigatório exceto para Developer) */
  tenantId?: string | null;
  /** Configuração de horários de acesso */
  accessSchedule?: AccessSchedule;
}

