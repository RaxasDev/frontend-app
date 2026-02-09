import { apiClient } from '@/services/api';
import type { NpsType } from '@/types/feedback';

interface SubmitNpsRequest {
  score: number;
  description?: string;
  type: NpsType;
}

interface NpsStatusResponse {
  needsNps: boolean;
}

/**
 * Servico para operacoes de NPS no portal do cliente.
 */
export const npsService = {
  /**
   * Envia uma resposta NPS.
   */
  async submit(data: SubmitNpsRequest): Promise<{ id: string }> {
    const response = await apiClient.post('/api/nps', data);
    return response.data;
  },

  /**
   * Verifica se o usuario precisa responder o NPS.
   */
  async checkStatus(): Promise<boolean> {
    const response = await apiClient.get<NpsStatusResponse>('/api/nps/status');
    return response.data.needsNps;
  },
};
