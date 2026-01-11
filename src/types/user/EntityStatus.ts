/**
 * Status possíveis para entidades do sistema.
 */
export enum EntityStatus {
  /** Entidade ativa e operacional */
  Active = 0,
  /** Entidade desativada temporariamente */
  Inactive = 1,
  /** Entidade marcada como excluída */
  Deleted = 2,
}
