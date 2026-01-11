import { apiClient } from '../api';
import type {
  Document,
  FolderContent,
  StorageUsage,
  CreateFolderRequest,
  RenameFolderRequest,
  GetFolderContentParams,
  DocumentOwnerType,
} from '@/types';

/**
 * URL base para endpoints de documentos.
 */
const DOCUMENTS_BASE_URL = '/documents';
const FOLDERS_BASE_URL = '/folders';
const STORAGE_BASE_URL = '/storage';

/**
 * Serviço para gerenciamento de documentos.
 */
export const documentsService = {
  /**
   * Obtém um documento pelo ID.
   * @param id - ID do documento.
   * @returns Documento.
   */
  getDocumentById: async (id: string): Promise<Document> => {
    const response = await apiClient.get<Document>(`${DOCUMENTS_BASE_URL}/${id}`);
    return response.data;
  },

  /**
   * Faz download de um documento.
   * @param id - ID do documento.
   * @returns Blob do arquivo.
   */
  downloadDocument: async (id: string): Promise<Blob> => {
    const response = await apiClient.get<Blob>(`${DOCUMENTS_BASE_URL}/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Faz upload de um documento.
   * @param file - Arquivo a ser enviado.
   * @param ownerType - Tipo de proprietário.
   * @param folderId - ID da pasta (opcional).
   * @param customerId - ID do customer (opcional).
   * @returns ID do documento criado.
   */
  uploadDocument: async (
    file: File,
    ownerType: DocumentOwnerType,
    folderId?: string,
    customerId?: string,
  ): Promise<{ id: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('ownerType', String(ownerType));
    if (folderId) formData.append('folderId', folderId);
    if (customerId) formData.append('customerId', customerId);

    const response = await apiClient.post<{ id: string }>(
      `${DOCUMENTS_BASE_URL}/upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  /**
   * Deleta um documento.
   * @param id - ID do documento.
   */
  deleteDocument: async (id: string): Promise<void> => {
    await apiClient.delete(`${DOCUMENTS_BASE_URL}/${id}`);
  },

  /**
   * Obtém o conteúdo de uma pasta (documentos e subpastas).
   * @param params - Parâmetros de busca.
   * @returns Conteúdo da pasta.
   */
  getFolderContent: async (params: GetFolderContentParams): Promise<FolderContent> => {
    const queryParams = new URLSearchParams();
    if (params.folderId) queryParams.append('folderId', params.folderId);
    queryParams.append('ownerType', String(params.ownerType));
    if (params.customerId) queryParams.append('customerId', params.customerId);
    if (params.pageNumber) queryParams.append('pageNumber', String(params.pageNumber));
    if (params.pageSize) queryParams.append('pageSize', String(params.pageSize));

    const response = await apiClient.get<FolderContent>(
      `${FOLDERS_BASE_URL}?${queryParams.toString()}`,
    );
    return response.data;
  },

  /**
   * Cria uma nova pasta.
   * @param data - Dados da pasta.
   * @returns ID da pasta criada.
   */
  createFolder: async (data: CreateFolderRequest): Promise<{ id: string }> => {
    const response = await apiClient.post<{ id: string }>(FOLDERS_BASE_URL, data);
    return response.data;
  },

  /**
   * Renomeia uma pasta.
   * @param id - ID da pasta.
   * @param data - Novo nome.
   */
  renameFolder: async (id: string, data: RenameFolderRequest): Promise<void> => {
    await apiClient.put(`${FOLDERS_BASE_URL}/${id}`, data);
  },

  /**
   * Deleta uma pasta.
   * @param id - ID da pasta.
   */
  deleteFolder: async (id: string): Promise<void> => {
    await apiClient.delete(`${FOLDERS_BASE_URL}/${id}`);
  },

  /**
   * Obtém o uso de armazenamento do tenant.
   * @returns Dados de uso de armazenamento.
   */
  getStorageUsage: async (): Promise<StorageUsage> => {
    const response = await apiClient.get<StorageUsage>(`${STORAGE_BASE_URL}/usage`);
    return response.data;
  },
};

export default documentsService;
