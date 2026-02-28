import { apiClient } from '@/services/api';
import type { SearchSelectResult, SearchSelectParams } from '@/types/common';

/**
 * Serviço de CSOSNs para o Portal do Cliente.
 */
export const csosnsService = {
  /**
   * Busca CSOSNs para dropdown/select.
   * @param params - Parâmetros de busca
   * @returns Resultado com itens para select
   */
  async searchSelect(params?: SearchSelectParams): Promise<SearchSelectResult> {
    const response = await apiClient.get<SearchSelectResult>('/Csosns/search-select', {
      params: { search: params?.search, pageSize: params?.pageSize ?? 20, pageNumber: params?.pageNumber },
    });
    return response.data;
  },
};
