import { apiClient } from '../api/client';
import type { CustomerLimit, UpdateCustomerLimitRequest } from '@/types/tenant/CustomerLimit';

/**
 * Serviço para gerenciar limites de customers dos tenants.
 */
const customerLimitService = {
  /**
   * Obtém informações sobre o limite de customers de um tenant.
   * @param tenantId - ID do tenant (opcional, usa o tenant do usuário logado se não informado)
   * @returns Informações sobre o limite
   */
  getCustomerLimit: async (tenantId?: string): Promise<CustomerLimit> => {
    const params = tenantId ? { tenantId } : {};
    const response = await apiClient.get<CustomerLimit>('/tenants/customer-limit', { params });
    return response.data;
  },

  /**
   * Atualiza o limite máximo de customers de um tenant.
   * Apenas desenvolvedores podem realizar esta operação.
   * @param tenantId - ID do tenant
   * @param data - Dados do novo limite
   */
  updateCustomerLimit: async (tenantId: string, data: UpdateCustomerLimitRequest): Promise<void> => {
    await apiClient.patch(`/tenants/${tenantId}/customer-limit`, data);
  },
};

export default customerLimitService;
