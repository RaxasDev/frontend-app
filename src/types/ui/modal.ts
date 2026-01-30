/**
 * Modo de operacao do modal CRUD.
 */
export type ModalMode = 'create' | 'edit' | 'view';

/**
 * Estado base para modais CRUD.
 * @template T - Tipo da entidade sendo gerenciada
 */
export interface BaseModalState<T> {
  /** Se o modal esta aberto */
  isOpen: boolean;
  /** Modo atual do modal */
  mode: ModalMode;
  /** Dados da entidade (null para criacao) */
  data: T | null;
}

/**
 * Estado para modal de confirmacao de exclusao.
 */
export interface DeleteModalState {
  /** Se o modal esta aberto */
  isOpen: boolean;
  /** ID da entidade a ser excluida */
  id: string | null;
}

/**
 * Cria estado inicial para modal CRUD.
 * @returns Estado inicial do modal
 */
export function createInitialModalState<T>(): BaseModalState<T> {
  return {
    isOpen: false,
    mode: 'create',
    data: null,
  };
}

/**
 * Cria estado inicial para modal de exclusao.
 * @returns Estado inicial do modal de exclusao
 */
export function createInitialDeleteModalState(): DeleteModalState {
  return {
    isOpen: false,
    id: null,
  };
}
