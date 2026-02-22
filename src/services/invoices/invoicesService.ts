import { apiClient } from '@/services/api';
import type {
  PagedResult,
  Invoice,
  InvoiceDetail,
  GetInvoicesParams,
  EmitInvoiceRequest,
  EmitInvoiceResult,
  CancelInvoiceRequest,
  CorrectionLetterRequest,
  VoidNumberRangeRequest,
} from '@/types';
import type { InvoiceFileTypeEnum } from '@/types/invoice/enums';

/**
 * Endpoints da API de notas fiscais.
 */
const INVOICES_ENDPOINTS = {
  BASE: '/Invoices',
} as const;

/**
 * Serviço de notas fiscais para o Portal do Cliente.
 * O backend filtra automaticamente pelo customerId do token.
 */
export const invoicesService = {
  /**
   * Lista NF-e do cliente com paginação e filtros.
   * @param params - Parâmetros de busca e paginação
   * @returns Resultado paginado com NF-e
   */
  async getInvoices(params?: GetInvoicesParams): Promise<PagedResult<Invoice>> {
    const response = await apiClient.get<PagedResult<Invoice>>(INVOICES_ENDPOINTS.BASE, {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 10,
        orderBy: params?.orderBy || undefined,
        orderDescending: params?.orderDescending,
        search: params?.search || undefined,
        invoiceStatus: params?.invoiceStatus,
      },
    });
    return response.data;
  },

  /**
   * Obtém detalhes de uma NF-e por ID.
   * @param id - ID da NF-e
   * @returns Dados completos da NF-e
   */
  async getInvoiceById(id: string): Promise<InvoiceDetail> {
    const response = await apiClient.get<InvoiceDetail>(`${INVOICES_ENDPOINTS.BASE}/${id}`);
    return response.data;
  },

  /**
   * Emite uma nova NF-e.
   * @param data - Dados para emissão
   * @returns Resultado da emissão
   */
  async emitInvoice(data: EmitInvoiceRequest): Promise<EmitInvoiceResult> {
    const response = await apiClient.post<EmitInvoiceResult>(`${INVOICES_ENDPOINTS.BASE}/emit`, data);
    return response.data;
  },

  /**
   * Cancela uma NF-e autorizada.
   * @param id - ID da NF-e
   * @param data - Justificativa do cancelamento
   */
  async cancelInvoice(id: string, data: CancelInvoiceRequest): Promise<void> {
    await apiClient.post(`${INVOICES_ENDPOINTS.BASE}/${id}/cancel`, data);
  },

  /**
   * Emite carta de correção (CC-e) para uma NF-e.
   * @param id - ID da NF-e
   * @param data - Texto da correção
   */
  async emitCorrectionLetter(id: string, data: CorrectionLetterRequest): Promise<void> {
    await apiClient.post(`${INVOICES_ENDPOINTS.BASE}/${id}/correction-letter`, data);
  },

  /**
   * Inutiliza uma faixa de numeração de NF-e.
   * @param data - Dados da inutilização
   */
  async voidNumberRange(data: VoidNumberRangeRequest): Promise<void> {
    await apiClient.post(`${INVOICES_ENDPOINTS.BASE}/void-range`, data);
  },

  /**
   * Faz download de arquivo da NF-e (XML ou DANFE).
   * @param id - ID da NF-e
   * @param fileType - Tipo do arquivo
   * @returns Blob do arquivo
   */
  async downloadFile(id: string, fileType: InvoiceFileTypeEnum): Promise<Blob> {
    const response = await apiClient.get(`${INVOICES_ENDPOINTS.BASE}/${id}/download/${fileType}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
