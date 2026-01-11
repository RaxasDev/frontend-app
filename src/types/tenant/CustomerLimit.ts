/**
 * Informações sobre o limite de customers de um tenant.
 */
export interface CustomerLimit {
  tenantId: string;
  tenantName: string;
  maxCustomers: number;
  currentCustomers: number;
  availableSlots: number;
  usagePercentage: number;
  isLimitReached: boolean;
  isNearLimit: boolean;
}

/**
 * Request para atualizar o limite de customers.
 */
export interface UpdateCustomerLimitRequest {
  maxCustomers: number;
}
