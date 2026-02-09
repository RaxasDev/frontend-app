import { apiClient } from '@/services/api';
import type { CertificateStatus } from '@/types';

/**
 * Endpoints da API de certificados digitais.
 */
const CERTIFICATES_ENDPOINTS = {
  BASE: '/Certificates',
} as const;

/**
 * Serviço de certificados digitais para o Portal do Cliente.
 * Focado nas operações que o customer pode executar sobre seu próprio certificado.
 */
export const certificatesService = {
  /**
   * Obtém o status do certificado do cliente.
   * @returns Status do certificado
   */
  async getMyCertificateStatus(): Promise<CertificateStatus> {
    const response = await apiClient.get<CertificateStatus>(`${CERTIFICATES_ENDPOINTS.BASE}/my-status`);
    return response.data;
  },

  /**
   * Faz upload de um certificado digital A1 (.pfx/.p12).
   * @param file - Arquivo PFX do certificado
   * @param password - Senha do certificado
   * @returns ID do certificado criado
   */
  async uploadCertificate(file: File, password: string): Promise<{ id: string; message: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('password', password);

    const response = await apiClient.post<{ id: string; message: string }>(
      `${CERTIFICATES_ENDPOINTS.BASE}/upload`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response.data;
  },

  /**
   * Revoga o certificado ativo do cliente.
   * @param id - ID do certificado a revogar
   */
  async revokeCertificate(id: string): Promise<void> {
    await apiClient.post(`${CERTIFICATES_ENDPOINTS.BASE}/${id}/revoke`);
  },
};
