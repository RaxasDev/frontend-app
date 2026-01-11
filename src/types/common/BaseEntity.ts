/**
 * Interface base para entidades do sistema.
 * Contém campos comuns a todas as entidades persistidas.
 */
export interface BaseEntity {
  /** Identificador único da entidade */
  id: string;
  /** Data de criação (ISO string) */
  created: string;
  /** Data da última atualização (ISO string) */
  updated: string;
}
