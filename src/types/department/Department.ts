import type { BaseEntity } from '../common/BaseEntity';
import type { EntityStatus } from '../user/EntityStatus';

/**
 * Interface para posição vinculada ao departamento.
 */
export interface DepartmentPosition {
  /** ID da posição */
  id: string;
  /** Nome da posição */
  name: string;
}

/**
 * Interface para departamento completo do sistema.
 * Representa um departamento com todos os seus dados.
 */
export interface Department extends BaseEntity {
  /** Nome do departamento */
  name: string;
  /** Descrição do departamento */
  description: string | null;
  /** ID do tenant ao qual pertence */
  tenantId: string;
  /** Status atual do departamento */
  status: EntityStatus;
  /** Data de criação (ISO string) */
  createdAt: string;
  /** Posições vinculadas ao departamento */
  positions: DepartmentPosition[];
}

/**
 * Parâmetros para busca de departamentos.
 */
export interface GetDepartmentsParams {
  /** Número da página (1-based) */
  pageNumber?: number;
  /** Tamanho da página */
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  /** Termo de busca (nome) */
  search?: string;
  /** Filtro por status */
  status?: EntityStatus;
  /** ID do tenant para filtrar */
  tenantId?: string;
}

/**
 * Request para criação de departamento.
 */
export interface CreateDepartmentRequest {
  /** Nome do departamento */
  name: string;
  /** Descrição do departamento */
  description?: string;
  /** ID do tenant ao qual o departamento pertence */
  tenantId: string;
}

/**
 * Request para atualização de departamento.
 */
export interface UpdateDepartmentRequest {
  /** Nome do departamento */
  name: string;
  /** Descrição do departamento */
  description?: string;
  /** Status do departamento */
  status: EntityStatus;
}
