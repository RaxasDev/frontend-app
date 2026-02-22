import type { BaseEntity } from '../common/BaseEntity';
import type { EntityStatus } from '../user/EntityStatus';

/**
 * Interface para permissão associada à role.
 */
export interface RolePermission {
  /** ID da permissão */
  id: string;
  /** Código da permissão */
  code: string;
  /** Nome da permissão */
  name: string;
  /** Módulo da permissão */
  module: string;
}

/**
 * Interface para role do sistema.
 */
export interface Role extends BaseEntity {
  /** Nome da role */
  name: string;
  /** Descrição da role */
  description: string | null;
  /** Status da role */
  status: EntityStatus;
  /** Permissões associadas à role */
  permissions: RolePermission[];
}

/**
 * Parâmetros para busca de roles.
 */
export interface GetRolesParams {
  /** Número da página (1-based) */
  pageNumber?: number;
  /** Tamanho da página */
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  /** Filtro por nome */
  name?: string;
  /** Filtro por status */
  status?: EntityStatus;
}

/**
 * Request para criação de role.
 */
export interface CreateRoleRequest {
  /** Nome da role */
  name: string;
  /** Descrição da role */
  description?: string;
  /** IDs das permissões a serem atribuídas */
  permissionIds?: string[];
}

/**
 * Request para atualização de role.
 */
export interface UpdateRoleRequest {
  /** Nome da role */
  name: string;
  /** Descrição da role */
  description?: string;
  /** Status da role */
  status: EntityStatus;
}

/**
 * Request para atribuição de permissões à role.
 */
export interface AssignPermissionsRequest {
  /** IDs das permissões */
  permissionIds: string[];
}
