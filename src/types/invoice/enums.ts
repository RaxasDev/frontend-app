/**
 * Status da Nota Fiscal Eletrônica.
 */
export enum InvoiceStatusEnum {
  Draft = 0,
  Validating = 1,
  Processing = 2,
  Authorized = 3,
  Rejected = 4,
  Cancelled = 5,
  Denied = 6,
  Voided = 7,
  ProcessingError = 8,
}

/**
 * Labels em português para status da NF-e.
 */
export const InvoiceStatusLabels: Record<InvoiceStatusEnum, string> = {
  [InvoiceStatusEnum.Draft]: 'Rascunho',
  [InvoiceStatusEnum.Validating]: 'Validando',
  [InvoiceStatusEnum.Processing]: 'Processando',
  [InvoiceStatusEnum.Authorized]: 'Autorizada',
  [InvoiceStatusEnum.Rejected]: 'Rejeitada',
  [InvoiceStatusEnum.Cancelled]: 'Cancelada',
  [InvoiceStatusEnum.Denied]: 'Denegada',
  [InvoiceStatusEnum.Voided]: 'Inutilizada',
  [InvoiceStatusEnum.ProcessingError]: 'Erro de Processamento',
};

/**
 * Tipo de operação da NF-e.
 */
export enum InvoiceOperationTypeEnum {
  Inbound = 0,
  Outbound = 1,
}

/**
 * Labels para tipos de operação.
 */
export const InvoiceOperationTypeLabels: Record<InvoiceOperationTypeEnum, string> = {
  [InvoiceOperationTypeEnum.Inbound]: 'Entrada',
  [InvoiceOperationTypeEnum.Outbound]: 'Saída',
};

/**
 * Finalidade de emissão da NF-e.
 */
export enum InvoicePurposeEnum {
  Normal = 1,
  Complementary = 2,
  Adjustment = 3,
  Return = 4,
}

/**
 * Labels para finalidade da NF-e.
 */
export const InvoicePurposeLabels: Record<InvoicePurposeEnum, string> = {
  [InvoicePurposeEnum.Normal]: 'Normal',
  [InvoicePurposeEnum.Complementary]: 'Complementar',
  [InvoicePurposeEnum.Adjustment]: 'Ajuste',
  [InvoicePurposeEnum.Return]: 'Devolução',
};

/**
 * Modalidade de frete.
 */
export enum FreightModeEnum {
  SenderAccount = 0,
  RecipientAccount = 1,
  ThirdPartyAccount = 2,
  OwnSender = 3,
  OwnRecipient = 4,
  NoFreight = 9,
}

/**
 * Labels para modalidade de frete.
 */
export const FreightModeLabels: Record<FreightModeEnum, string> = {
  [FreightModeEnum.SenderAccount]: 'Por conta do Emitente (CIF)',
  [FreightModeEnum.RecipientAccount]: 'Por conta do Destinatário (FOB)',
  [FreightModeEnum.ThirdPartyAccount]: 'Por conta de Terceiros',
  [FreightModeEnum.OwnSender]: 'Próprio por conta do Emitente',
  [FreightModeEnum.OwnRecipient]: 'Próprio por conta do Destinatário',
  [FreightModeEnum.NoFreight]: 'Sem Frete',
};

/**
 * Tipos de arquivo de NF-e.
 */
export enum InvoiceFileTypeEnum {
  AuthorizedXml = 1,
  Danfe = 2,
  CancellationXml = 3,
  CorrectionLetterXml = 4,
  VoidingXml = 5,
}

/**
 * Labels para tipos de arquivo.
 */
export const InvoiceFileTypeLabels: Record<InvoiceFileTypeEnum, string> = {
  [InvoiceFileTypeEnum.AuthorizedXml]: 'XML Autorizado',
  [InvoiceFileTypeEnum.Danfe]: 'DANFE',
  [InvoiceFileTypeEnum.CancellationXml]: 'XML Cancelamento',
  [InvoiceFileTypeEnum.CorrectionLetterXml]: 'XML Carta de Correção',
  [InvoiceFileTypeEnum.VoidingXml]: 'XML Inutilização',
};

/**
 * Tipos de evento de NF-e.
 */
export enum InvoiceEventTypeEnum {
  Authorization = 1,
  Cancellation = 2,
  CorrectionLetter = 3,
  NumberVoiding = 4,
  RecipientManifestation = 5,
  Denial = 6,
}

/**
 * Labels para tipos de evento.
 */
export const InvoiceEventTypeLabels: Record<InvoiceEventTypeEnum, string> = {
  [InvoiceEventTypeEnum.Authorization]: 'Autorização',
  [InvoiceEventTypeEnum.Cancellation]: 'Cancelamento',
  [InvoiceEventTypeEnum.CorrectionLetter]: 'Carta de Correção',
  [InvoiceEventTypeEnum.NumberVoiding]: 'Inutilização',
  [InvoiceEventTypeEnum.RecipientManifestation]: 'Manifestação do Destinatário',
  [InvoiceEventTypeEnum.Denial]: 'Denegação',
};

/**
 * Origem do erro de NF-e.
 */
export enum InvoiceErrorSourceEnum {
  Validation = 1,
  Sefaz = 2,
  NuvemFiscal = 3,
  Internal = 4,
}

/**
 * Labels para origem do erro.
 */
export const InvoiceErrorSourceLabels: Record<InvoiceErrorSourceEnum, string> = {
  [InvoiceErrorSourceEnum.Validation]: 'Validação',
  [InvoiceErrorSourceEnum.Sefaz]: 'SEFAZ',
  [InvoiceErrorSourceEnum.NuvemFiscal]: 'Nuvem Fiscal',
  [InvoiceErrorSourceEnum.Internal]: 'Interno',
};

/**
 * Tipos de imposto de NF-e.
 */
export enum InvoiceTaxTypeEnum {
  ICMS = 1,
  ICMS_ST = 2,
  IPI = 3,
  PIS = 4,
  COFINS = 5,
  ISS = 6,
  II = 7,
  FCP = 8,
}
