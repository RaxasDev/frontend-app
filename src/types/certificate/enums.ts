/**
 * Status do certificado digital.
 */
export enum CertificateStatusEnum {
  Pending = 0,
  Active = 1,
  Expired = 2,
  Revoked = 3,
}

/**
 * Labels em português para status de certificado.
 */
export const CertificateStatusLabels: Record<CertificateStatusEnum, string> = {
  [CertificateStatusEnum.Pending]: 'Pendente',
  [CertificateStatusEnum.Active]: 'Ativo',
  [CertificateStatusEnum.Expired]: 'Expirado',
  [CertificateStatusEnum.Revoked]: 'Revogado',
};

/**
 * Tipo de certificado digital.
 */
export enum CertificateTypeEnum {
  A1 = 1,
}

/**
 * Labels em português para tipos de certificado.
 */
export const CertificateTypeLabels: Record<CertificateTypeEnum, string> = {
  [CertificateTypeEnum.A1]: 'A1',
};
