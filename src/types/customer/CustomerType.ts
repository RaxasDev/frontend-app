/**
 * Tipo de cliente.
 */
export enum CustomerType {
  /** Pessoa Física */
  PF = 0,
  /** Pessoa Jurídica */
  PJ = 1,
}

/**
 * Labels para tipos de cliente.
 */
export const customerTypeLabels: Record<CustomerType, string> = {
  [CustomerType.PF]: 'Pessoa Física',
  [CustomerType.PJ]: 'Pessoa Jurídica',
};
