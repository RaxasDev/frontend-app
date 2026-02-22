import { apiClient } from '@/services/api';

interface SubmitBugReportRequest {
  title: string;
  description: string;
}

/**
 * Servico para operacoes de bug reports no portal do cliente.
 * Clientes podem apenas enviar reports (sem listagem ou alteracao de status).
 */
export const bugReportsService = {
  /**
   * Envia um bug report.
   */
  async submit(data: SubmitBugReportRequest): Promise<{ id: string }> {
    const response = await apiClient.post('/bug-reports', data, { silentSuccess: true } as never);
    return response.data;
  },
};
