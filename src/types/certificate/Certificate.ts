import type { CertificateStatusEnum } from './enums';

/**
 * DTO de status do certificado do cliente (portal).
 */
export interface CertificateStatus {
  customerId: string;
  hasActiveCertificate: boolean;
  certificateId: string | null;
  cnpjCpf: string | null;
  companyName: string | null;
  expiresAt: string | null;
  daysUntilExpiration: number | null;
  certificateStatus: CertificateStatusEnum | null;
  isSyncedWithNuvemFiscal: boolean;
  canEmit: boolean;
}
