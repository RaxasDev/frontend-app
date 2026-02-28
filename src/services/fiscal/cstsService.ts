import { apiClient } from '@/services/api';
import type { SearchSelectResult, SearchSelectParams } from '@/types/common';

/**
 * Serviço de CSTs para o Portal do Cliente.
 */
export const cstsService = {
  /**
   * Busca CSTs para dropdown/select.
   * @param params - Parâmetros de busca (inclui taxType: 0=ICMS, 1=IPI, 2=PIS, 3=COFINS)
   * @returns Resultado com itens para select
   */
  async searchSelect(params?: SearchSelectParams & { taxType?: number }): Promise<SearchSelectResult> {
    const response = await apiClient.get<SearchSelectResult>('/Csts/search-select', {
      params: { search: params?.search, pageSize: params?.pageSize ?? 20, pageNumber: params?.pageNumber, taxType: params?.taxType },
    });
    return response.data;
  },
};
