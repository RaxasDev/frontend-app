import type {
  InvoiceStatusEnum,
  InvoiceOperationTypeEnum,
  InvoicePurposeEnum,
  FreightModeEnum,
  InvoiceFileTypeEnum,
  InvoiceEventTypeEnum,
  InvoiceErrorSourceEnum,
  InvoiceTaxTypeEnum,
} from './enums';

/**
 * DTO de NF-e para listagem.
 */
export interface Invoice {
  id: string;
  number: number | null;
  series: number;
  accessKey: string | null;
  invoiceStatus: InvoiceStatusEnum;
  operationType: InvoiceOperationTypeEnum;
  operationNature: string;
  recipientName: string;
  recipientDocument: string;
  totalInvoiceValue: number;
  emissionDate: string | null;
  authorizationDate: string | null;
  status: number;
  created: string;
}

/**
 * DTO detalhado de NF-e.
 */
export interface InvoiceDetail {
  id: string;
  customerId: string;
  number: number | null;
  series: number;
  accessKey: string | null;
  invoiceStatus: InvoiceStatusEnum;
  operationType: InvoiceOperationTypeEnum;
  purpose: InvoicePurposeEnum;
  operationNature: string;
  freightMode: FreightModeEnum;
  emissionDate: string | null;
  authorizationProtocol: string | null;
  authorizationDate: string | null;
  totalProductsValue: number;
  totalDiscountValue: number;
  freightValue: number;
  insuranceValue: number;
  otherExpensesValue: number;
  totalTaxValue: number;
  totalInvoiceValue: number;
  recipientName: string;
  recipientDocument: string;
  recipientStateRegistration: string | null;
  recipientEmail: string | null;
  recipientPhone: string | null;
  recipientStreet: string | null;
  recipientAddressNumber: string | null;
  recipientComplement: string | null;
  recipientNeighborhood: string | null;
  recipientCity: string | null;
  recipientState: string | null;
  recipientZipCode: string | null;
  additionalInfo: string | null;
  fiscalInfo: string | null;
  sefazStatusCode: number | null;
  sefazStatusMessage: string | null;
  items: InvoiceItem[];
  events: InvoiceEvent[];
  errors: InvoiceError[];
  files: InvoiceFile[];
  status: number;
  created: string;
}

/**
 * Item da NF-e.
 */
export interface InvoiceItem {
  id: string;
  itemNumber: number;
  productId: string | null;
  productCode: string;
  productDescription: string;
  ncmCode: string;
  cestCode: string | null;
  cfop: number;
  unitOfMeasure: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discountValue: number;
  merchandiseOrigin: number;
  taxes: InvoiceItemTax[];
}

/**
 * Imposto do item da NF-e.
 */
export interface InvoiceItemTax {
  taxType: InvoiceTaxTypeEnum;
  cst: string | null;
  csosn: string | null;
  baseValue: number | null;
  rate: number | null;
  taxValue: number | null;
  stBaseValue: number | null;
  stRate: number | null;
  stTaxValue: number | null;
  baseReductionPercent: number | null;
  mvaPercent: number | null;
  ipiFrameworkCode: string | null;
}

/**
 * Evento da NF-e.
 */
export interface InvoiceEvent {
  id: string;
  eventType: InvoiceEventTypeEnum;
  sequenceNumber: number;
  protocol: string | null;
  eventDate: string;
  description: string | null;
  sefazStatusCode: number | null;
  sefazStatusMessage: string | null;
}

/**
 * Erro da NF-e.
 */
export interface InvoiceError {
  id: string;
  errorSource: InvoiceErrorSourceEnum;
  errorCode: string | null;
  errorMessage: string;
  occurredAt: string;
}

/**
 * Arquivo da NF-e.
 */
export interface InvoiceFile {
  id: string;
  fileType: InvoiceFileTypeEnum;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
}

/**
 * Parâmetros de busca para listagem de NF-e (portal do cliente).
 */
export interface GetInvoicesParams {
  pageNumber?: number;
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  search?: string;
  invoiceStatus?: InvoiceStatusEnum;
}

/**
 * Dados do destinatário para emissão.
 */
export interface EmitInvoiceRecipient {
  name: string;
  document: string;
  stateRegistration?: string;
  email?: string;
  phone?: string;
  street?: string;
  addressNumber?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  cityCode?: string;
  state?: string;
  zipCode?: string;
}

/**
 * Item para emissão de NF-e.
 */
export interface EmitInvoiceItem {
  productId?: string;
  productCode: string;
  productDescription: string;
  ncmCode: string;
  cestCode?: string;
  cfop: number;
  unitOfMeasure: string;
  quantity: number;
  unitPrice: number;
  discountValue: number;
  merchandiseOrigin: number;
}

/**
 * Request para emissão de NF-e (portal do cliente).
 */
export interface EmitInvoiceRequest {
  operationType: InvoiceOperationTypeEnum;
  purpose: InvoicePurposeEnum;
  operationNature: string;
  freightMode: FreightModeEnum;
  recipient: EmitInvoiceRecipient;
  items: EmitInvoiceItem[];
  freightValue: number;
  insuranceValue: number;
  otherExpensesValue: number;
  additionalInfo?: string;
}

/**
 * Resultado da emissão de NF-e.
 */
export interface EmitInvoiceResult {
  invoiceId: string;
  status: string;
  message: string;
}

/**
 * Request para cancelamento de NF-e.
 */
export interface CancelInvoiceRequest {
  justification: string;
}

/**
 * Request para carta de correção.
 */
export interface CorrectionLetterRequest {
  correctionText: string;
}

/**
 * Request para inutilização de numeração.
 */
export interface VoidNumberRangeRequest {
  tenantId: string;
  customerId?: string;
  series: number;
  startNumber: number;
  endNumber: number;
  justification: string;
}
