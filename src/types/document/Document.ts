import type { BaseEntity } from '../common/BaseEntity';
import type { UserType } from '../user/UserType';

/**
 * Tipo de proprietário do documento.
 */
export enum DocumentOwnerType {
  /** Documento pertence ao tenant (empresa) */
  Tenant = 0,
  /** Documento pertence a um customer */
  Customer = 1,
}

/**
 * Interface para documento.
 */
export interface Document extends BaseEntity {
  /** Nome do arquivo armazenado */
  fileName: string;
  /** Nome original do arquivo */
  originalFileName: string;
  /** Tipo MIME do arquivo */
  contentType: string;
  /** Tamanho em bytes */
  sizeBytes: number;
  /** Tamanho formatado (ex: "1.5 MB") */
  sizeFormatted: string;
  /** ID da pasta onde o documento está */
  folderId?: string;
  /** Nome da pasta onde o documento está */
  folderName?: string;
  /** Tipo de proprietário */
  ownerType: DocumentOwnerType;
  /** ID do customer (se ownerType = Customer) */
  customerId?: string;
  /** Nome do customer */
  customerName?: string;
  /** ID do usuário que fez upload */
  uploadedByUserId: string;
  /** Nome do usuário que fez upload */
  uploadedByUserName: string;
  /** Tipo do usuário que fez upload */
  uploadedByUserType: UserType;
  /** ID do tenant */
  tenantId: string;
  /** Indica se o usuário pode editar */
  canEdit: boolean;
  /** Indica se o usuário pode deletar */
  canDelete: boolean;
}

/**
 * Interface para pasta de documentos.
 */
export interface Folder extends BaseEntity {
  /** Nome da pasta */
  name: string;
  /** ID da pasta pai */
  parentFolderId?: string;
  /** Nome da pasta pai */
  parentFolderName?: string;
  /** Tipo de proprietário */
  ownerType: DocumentOwnerType;
  /** ID do customer (se ownerType = Customer) */
  customerId?: string;
  /** Nome do customer */
  customerName?: string;
  /** ID do usuário que criou */
  createdByUserId: string;
  /** Nome do usuário que criou */
  createdByUserName: string;
  /** ID do tenant */
  tenantId: string;
  /** Quantidade de documentos */
  documentCount: number;
  /** Quantidade de subpastas */
  subFolderCount: number;
  /** Indica se o usuário pode editar */
  canEdit: boolean;
  /** Indica se o usuário pode deletar */
  canDelete: boolean;
}

/**
 * Interface para item do breadcrumb.
 */
export interface FolderBreadcrumb {
  /** ID da pasta (null para raiz) */
  id?: string;
  /** Nome da pasta */
  name: string;
}

/**
 * Interface para conteúdo de uma pasta.
 */
export interface FolderContent {
  /** Informações da pasta atual (null se raiz) */
  currentFolder?: Folder;
  /** Caminho de navegação (breadcrumb) */
  breadcrumb: FolderBreadcrumb[];
  /** Subpastas */
  folders: Folder[];
  /** Documentos */
  documents: Document[];
  /** Total de documentos na pasta */
  totalDocuments: number;
  /** Número da página atual */
  pageNumber: number;
  /** Tamanho da página */
  pageSize: number;
  /** Indica se há mais documentos para carregar */
  hasMore: boolean;
}

/**
 * Interface para uso de storage por customer.
 */
export interface CustomerStorage {
  /** ID do customer */
  customerId: string;
  /** Nome do customer */
  customerName: string;
  /** Documento do customer (CPF/CNPJ) */
  customerDocument: string;
  /** Bytes utilizados */
  usedBytes: number;
  /** GB utilizados */
  usedGB: number;
  /** Uso formatado */
  usedFormatted: string;
  /** Quantidade de documentos */
  documentCount: number;
}

/**
 * Interface para uso de storage do tenant.
 */
export interface StorageUsage {
  /** Total de bytes utilizados */
  totalUsedBytes: number;
  /** Total de GB utilizados */
  totalUsedGB: number;
  /** Limite máximo em GB */
  maxStorageGB: number;
  /** Percentual de uso (0-100) */
  usagePercentage: number;
  /** GB disponíveis */
  availableGB: number;
  /** Uso formatado */
  usageFormatted: string;
  /** Uso por customer */
  customerUsages: CustomerStorage[];
}

/**
 * Request para criar pasta.
 */
export interface CreateFolderRequest {
  /** Nome da pasta */
  name: string;
  /** ID da pasta pai (null para raiz) */
  parentFolderId?: string;
  /** Tipo de proprietário */
  ownerType: DocumentOwnerType;
  /** ID do customer (obrigatório se ownerType = Customer) */
  customerId?: string;
}

/**
 * Request para renomear pasta.
 */
export interface RenameFolderRequest {
  /** Novo nome da pasta */
  newName: string;
}

/**
 * Parâmetros para buscar conteúdo de pasta.
 */
export interface GetFolderContentParams {
  /** ID da pasta (null para raiz) */
  folderId?: string;
  /** Tipo de proprietário */
  ownerType: DocumentOwnerType;
  /** ID do customer */
  customerId?: string;
  /** Número da página (default: 1) */
  pageNumber?: number;
  /** Tamanho da página (default: 20) */
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
}
