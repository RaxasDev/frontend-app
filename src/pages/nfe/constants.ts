import {
  InvoiceStatusEnum,
  InvoiceStatusLabels,
  InvoiceEventTypeLabels,
  InvoiceErrorSourceLabels,
  InvoiceFileTypeLabels,
} from '@/types/invoice/enums';

/**
 * Configuração de status da NF-e para badges.
 */
export const invoiceStatusConfig: Record<InvoiceStatusEnum, { label: string; variant: 'success' | 'warning' | 'danger' | 'default' | 'primary' }> = {
  [InvoiceStatusEnum.Draft]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Draft], variant: 'default' },
  [InvoiceStatusEnum.Validating]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Validating], variant: 'primary' },
  [InvoiceStatusEnum.Processing]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Processing], variant: 'primary' },
  [InvoiceStatusEnum.Authorized]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Authorized], variant: 'success' },
  [InvoiceStatusEnum.Rejected]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Rejected], variant: 'danger' },
  [InvoiceStatusEnum.Cancelled]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Cancelled], variant: 'warning' },
  [InvoiceStatusEnum.Denied]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Denied], variant: 'danger' },
  [InvoiceStatusEnum.Voided]: { label: InvoiceStatusLabels[InvoiceStatusEnum.Voided], variant: 'warning' },
  [InvoiceStatusEnum.ProcessingError]: { label: InvoiceStatusLabels[InvoiceStatusEnum.ProcessingError], variant: 'danger' },
};

/**
 * Opções de filtro por status da NF-e.
 */
export const INVOICE_STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  ...Object.entries(InvoiceStatusLabels).map(([value, label]) => ({ value, label })),
];

/**
 * Labels de tipo de evento para exibição.
 */
export { InvoiceEventTypeLabels as EVENT_TYPE_LABELS };

/**
 * Labels de origem do erro para exibição.
 */
export { InvoiceErrorSourceLabels as ERROR_SOURCE_LABELS };

/**
 * Labels de tipo de arquivo para exibição.
 */
export { InvoiceFileTypeLabels as FILE_TYPE_LABELS };
