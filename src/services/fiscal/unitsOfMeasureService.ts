import { apiClient } from '@/services/api';
import type { SearchSelectResult, SearchSelectParams } from '@/types/common';

/**
 * Serviço de Unidades de Medida para o Portal do Cliente.
 */
export const unitsOfMeasureService = {
  /**
   * Busca unidades de medida para dropdown/select.
   * @param params - Parâmetros de busca
   * @returns Resultado com itens para select
   */
  async searchSelect(params?: SearchSelectParams): Promise<SearchSelectResult> {
    const response = await apiClient.get<SearchSelectResult>('/units-of-measure/search-select', {
      params: { search: params?.search, pageSize: params?.pageSize ?? 20, pageNumber: params?.pageNumber ?? 1 },
    });
    return response.data;
  },
};
