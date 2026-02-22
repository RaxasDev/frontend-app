import { apiClient } from '@/services/api';
import type { SearchSelectResult, SearchSelectParams } from '@/types/common';

/**
 * Serviço de CFOPs para o Portal do Cliente.
 */
export const cfopsService = {
  /**
   * Busca CFOPs para dropdown/select.
   * @param params - Parâmetros de busca
   * @returns Resultado com itens para select
   */
  async searchSelect(params?: SearchSelectParams): Promise<SearchSelectResult> {
    const response = await apiClient.get<SearchSelectResult>('/Cfops/search-select', {
      params: { search: params?.search, pageSize: params?.pageSize ?? 20, pageNumber: params?.pageNumber },
    });
    return response.data;
  },
};
