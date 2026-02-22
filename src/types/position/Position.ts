import type { BaseEntity } from '../common/BaseEntity';
import type { EntityStatus } from '../user/EntityStatus';

/**
 * Interface para departamento vinculado à posição.
 */
export interface PositionDepartment {
  /** ID do departamento */
  id: string;
  /** Nome do departamento */
  name: string;
}

/**
 * Interface para cargo/posição completo do sistema.
 * Representa um cargo com todos os seus dados.
 */
export interface Position extends BaseEntity {
  /** Nome do cargo */
  name: string;
  /** Descrição do cargo */
  description: string | null;
  /** ID do tenant ao qual pertence */
  tenantId: string;
  /** Status atual do cargo */
  status: EntityStatus;
  /** Data de criação (ISO string) */
  createdAt: string;
  /** Departamentos vinculados ao cargo */
  departments: PositionDepartment[];
  /** Quantidade de usuários vinculados */
  userCount: number;
}

/**
 * Parâmetros para busca de cargos.
 */
export interface GetPositionsParams {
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
  /** Filtro por departamento */
  departmentId?: string;
  /** Filtro por status */
  status?: EntityStatus;
}

/**
 * Request para criação de cargo.
 */
export interface CreatePositionRequest {
  /** Nome do cargo */
  name: string;
  /** Descrição do cargo */
  description?: string;
  /** IDs dos departamentos a serem vinculados */
  departmentIds?: string[];
}

/**
 * Request para atualização de cargo.
 */
export interface UpdatePositionRequest {
  /** Nome do cargo */
  name: string;
  /** Descrição do cargo */
  description?: string;
  /** Status do cargo */
  status: EntityStatus;
  /** IDs dos departamentos a serem vinculados */
  departmentIds?: string[];
}

/**
 * Request para atribuir departamentos a um cargo.
 */
export interface AssignDepartmentsRequest {
  /** IDs dos departamentos */
  departmentIds: string[];
}
