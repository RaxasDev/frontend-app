import { apiClient } from '@/services/api';
import type { SearchSelectResult } from '@/types/common';

interface StateItem {
  id: string;
  name: string;
  abbreviation: string;
}

interface StatesResponse {
  items: StateItem[];
  totalItems: number;
}

export const addressService = {
  async getStates(params?: { pageSize?: number }): Promise<StatesResponse> {
    const response = await apiClient.get<StatesResponse>('/States', {
      params: { pageSize: params?.pageSize ?? 50 },
    });
    return response.data;
  },

  async searchCities(params?: { search?: string; stateId?: string; pageSize?: number; pageNumber?: number }): Promise<SearchSelectResult> {
    const response = await apiClient.get<SearchSelectResult>('/Cities/search-select', {
      params: {
        search: params?.search || undefined,
        stateId: params?.stateId || undefined,
        pageSize: params?.pageSize ?? 20,
        pageNumber: params?.pageNumber,
      },
    });
    return response.data;
  },
};
