import type { DashboardTotals } from '@/types';

/**
 * Serviço do dashboard para o portal do cliente.
 * Versão simplificada para exibir métricas relevantes ao customer.
 */
export const dashboardService = {
  /**
   * Obtém métricas do dashboard do cliente.
   * @returns Objeto com totais básicos
   */
  async getMetrics(): Promise<DashboardTotals> {
    // Para o portal do cliente, retornamos valores padrão
    // pois o cliente não tem acesso às métricas administrativas
    return {
      users: 0,
      activeUsers: 0,
      customers: 0,
      tenants: 0,
      roles: 0,
      departments: 0,
      positions: 0,
    };
  },

  /**
   * Obtém métricas parciais de forma segura.
   * @returns Objeto com totais zerados para o cliente
   */
  async getMetricsSafe(): Promise<DashboardTotals> {
    return this.getMetrics();
  },
};
