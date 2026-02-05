/**
 * Interface para resultado paginado da API.
 * Usado em listagens com paginação.
 * @template T - Tipo dos itens na lista
 */
export interface PagedResult<T> {
  /** Lista de itens da página atual */
  items: T[];
  /** Total de itens disponíveis */
  totalItems: number;
  /** Número da página atual (1-based) */
  pageNumber: number;
  /** Quantidade de itens por página */
  pageSize: number;
  /** Total de páginas disponíveis */
  totalPages: number;
}
