import type { BaseEntity } from '../common/BaseEntity';
import type { EntityStatus } from '../user/EntityStatus';

/**
 * Interface para tenant (empresa/organização) do sistema.
 */
export interface Tenant extends BaseEntity {
  /** Nome do tenant */
  name: string;
  /** Nome do schema no banco de dados */
  schemaName: string;
  /** Status do tenant */
  status: EntityStatus;
  /** Limite máximo de clientes */
  maxCustomers: number;
  /** Limite máximo de armazenamento em GB */
  maxStorageGB: number;
}

/**
 * Parâmetros para busca de tenants.
 */
export interface GetTenantsParams {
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
 * Request para criação de tenant.
 */
export interface CreateTenantRequest {
  /** Nome do tenant */
  name: string;
  /** Limite máximo de clientes */
  maxCustomers?: number;
  /** Limite máximo de armazenamento em GB */
  maxStorageGB?: number;
}

/**
 * Request para atualização de tenant.
 */
export interface UpdateTenantRequest {
  /** Nome do tenant */
  name: string;
  /** Status do tenant */
  status: EntityStatus;
  /** Limite máximo de clientes */
  maxCustomers?: number;
  /** Limite máximo de armazenamento em GB */
  maxStorageGB?: number;
}
