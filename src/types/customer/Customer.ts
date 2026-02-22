import type { BaseEntity } from '../common/BaseEntity';
import type { EntityStatus } from '../user/EntityStatus';
import type { CustomerType } from './CustomerType';
import type { CompanyInfo, CreateCompanyInfoRequest, UpdateCompanyInfoRequest } from './CompanyInfo';

/**
 * Interface para endereço do cliente.
 */
export interface Address {
  /** ID do endereço */
  id: string;
  /** Rua/Logradouro */
  street: string;
  /** Número */
  number: string | null;
  /** Indica se não possui número (S/N) */
  noNumber: boolean;
  /** CEP */
  zipCode: string;
  /** Cidade */
  city: string;
  /** Estado */
  state: string;
  /** País */
  country: string;
  /** Complemento */
  complement: string | null;
}

/**
 * Interface para colaborador responsável pelo cliente.
 */
export interface CustomerResponsible {
  /** ID do colaborador */
  userId: string;
  /** Nome do colaborador */
  userName: string;
  /** Email do colaborador */
  userEmail: string;
}

/**
 * Interface para cliente completo do sistema.
 * Representa um cliente com todos os seus dados.
 */
export interface Customer extends BaseEntity {
  /** Nome do cliente (razão social ou nome completo) */
  name: string;
  /** Documento (CPF ou CNPJ) */
  document: string;
  /** Tipo de cliente (PF ou PJ) */
  type: CustomerType;
  /** Email do cliente */
  email: string | null;
  /** Telefone/celular do cliente */
  phone: string | null;
  /** ID do tenant ao qual pertence */
  tenantId: string;
  /** Status atual do cliente */
  status: EntityStatus;
  /** Data de criação (ISO string) */
  createdAt: string;
  /** Endereço do cliente */
  address: Address;
  /** ID do usuário vinculado (se houver) */
  userId: string | null;
  /** Nome do usuário vinculado (se houver) */
  userName: string | null;
  /** Colaboradores responsáveis pelo cliente */
  responsibles: CustomerResponsible[];
  /** Informacoes da empresa (apenas para PJ) */
  companyInfo: CompanyInfo | null;
}

/**
 * Parâmetros para busca de clientes.
 */
export interface GetCustomersParams {
  /** Número da página (1-based) */
  pageNumber?: number;
  /** Tamanho da página */
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  /** Termo de busca (nome ou documento) */
  search?: string;
  /** Filtro por tipo de cliente */
  type?: CustomerType;
  /** Filtro por responsável */
  responsibleId?: string;
  /** Filtro por status */
  status?: EntityStatus;
  /** ID do tenant (obrigatorio) */
  tenantId?: string;
}

/**
 * Request para criação/atualização de endereço.
 */
export interface AddressRequest {
  /** Rua/Logradouro */
  street: string;
  /** Número */
  number?: string;
  /** Indica se não possui número (S/N) */
  noNumber?: boolean;
  /** CEP */
  zipCode: string;
  /** Cidade */
  city: string;
  /** Estado */
  state: string;
  /** País */
  country: string;
  /** Complemento */
  complement?: string;
}

/**
 * Request para criação de cliente.
 */
export interface CreateCustomerRequest {
  /** Nome do cliente */
  name: string;
  /** Documento (CPF ou CNPJ) */
  document: string;
  /** Tipo de cliente */
  type: CustomerType;
  /** Email do cliente */
  email?: string;
  /** Telefone/celular do cliente */
  phone?: string;
  /** Endereço do cliente */
  address: AddressRequest;
  /** IDs dos responsáveis pelo cliente */
  responsibleIds?: string[];
  /** Informacoes da empresa (apenas para PJ) */
  companyInfo?: CreateCompanyInfoRequest;
  /** ID do tenant (obrigatorio) */
  tenantId: string;
}

/**
 * Request para atualização de cliente.
 * Nota: O documento (CPF/CNPJ) é imutável após a criação e não pode ser alterado.
 */
export interface UpdateCustomerRequest {
  /** Nome do cliente */
  name: string;
  /** Tipo de cliente */
  type: CustomerType;
  /** Email do cliente */
  email?: string;
  /** Telefone/celular do cliente */
  phone?: string;
  /** Status do cliente */
  status: EntityStatus;
  /** Endereço do cliente */
  address: AddressRequest;
  /** IDs dos responsáveis pelo cliente */
  responsibleIds?: string[];
  /** Informacoes da empresa (apenas para PJ) */
  companyInfo?: UpdateCompanyInfoRequest;
}

/**
 * Request para atribuir responsáveis a um cliente.
 */
export interface AssignResponsiblesRequest {
  /** IDs dos responsáveis */
  responsibleIds: string[];
}

/**
 * Request para vincular usuário ao cliente.
 */
export interface LinkUserRequest {
  /** ID do usuário (null para desvincular) */
  userId: string | null;
}
