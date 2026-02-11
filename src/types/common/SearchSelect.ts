/**
 * Item de search-select retornado pelo backend.
 */
export interface SearchSelectItem {
  /** Identificador único do item. */
  id: string;
  /** Texto exibido no dropdown. */
  label: string;
}

/**
 * Resultado de uma consulta search-select.
 */
export interface SearchSelectResult {
  /** Lista de itens para o dropdown. */
  items: SearchSelectItem[];
  /** Total de itens disponíveis. */
  totalItems: number;
  /** Indica se há mais itens além dos retornados. */
  hasMore: boolean;
}

/**
 * Parâmetros para consulta search-select.
 */
export interface SearchSelectParams {
  /** Termo de busca opcional (case-insensitive). */
  search?: string;
  /** Quantidade máxima de itens a retornar. */
  pageSize?: number;
  /** Número da página (1-based) para infinite scroll. */
  pageNumber?: number;
}
