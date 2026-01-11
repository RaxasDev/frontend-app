/**
 * Interface para informações de limite de customers.
 */
export interface CustomerLimitInfo {
  /** Número máximo de customers permitidos */
  maxCustomers: number;
  /** Número atual de customers */
  currentCustomers: number;
  /** Percentual de uso (0-100) */
  usagePercentage: number;
  /** Se o limite foi atingido */
  isLimitReached: boolean;
  /** Se está próximo do limite */
  isNearLimit: boolean;
}

/**
 * Interface para métricas totais do sistema.
 */
export interface DashboardTotals {
  /** Total de usuários */
  users: number;
  /** Total de usuários ativos */
  activeUsers: number;
  /** Total de clientes */
  customers: number;
  /** Total de tenants/empresas */
  tenants: number;
  /** Total de perfis/roles */
  roles: number;
  /** Total de departamentos */
  departments: number;
  /** Total de cargos */
  positions: number;
  /** Informações de limite de customers (apenas quando há contexto de tenant) */
  customerLimit?: CustomerLimitInfo;
}

/**
 * Contexto para buscar métricas do dashboard.
 */
export interface DashboardContext {
  /** Se o usuário é Developer */
  isDeveloper: boolean;
  /** Se há contexto de tenant ativo */
  hasTenantContext: boolean;
  /** ID do tenant selecionado (opcional) */
  selectedTenantId?: string | null;
}

/**
 * Interface para métricas do dashboard.
 */
export interface DashboardMetrics {
  /** Totais das entidades */
  totals: DashboardTotals;
  /** Data/hora de geração das métricas */
  generatedAt: string;
  /** Se está carregando */
  isLoading: boolean;
  /** Se houve erro */
  hasError: boolean;
}

/**
 * Interface para um card de estatística.
 */
export interface StatCardData {
  /** ID único do card */
  id: string;
  /** Título do card */
  title: string;
  /** Valor numérico */
  value: number;
  /** Ícone do card */
  icon: string;
  /** Cor do card (classes CSS) */
  color: string;
  /** Rota de navegação */
  href?: string;
  /** Descrição adicional */
  description?: string;
}
