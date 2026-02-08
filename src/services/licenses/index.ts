import { apiClient } from '../api';

/**
 * Serviço para operações de licenças do customer.
 */
export const licensesService = {
  /**
   * Retorna os tipos de licença ativos do customer autenticado.
   * @returns Lista de tipos de licença ativos (int[])
   */
  getMyLicenses: async (): Promise<number[]> => {
    const { data } = await apiClient.get<number[]>('/Licenses/my');
    return data;
  },
};
