import { useState, useCallback } from 'react';
import type { BaseModalState, DeleteModalState } from '@/types/ui';

/**
 * Opcoes para o hook useCrudModal.
 * @template T - Tipo da entidade
 * @template F - Tipo dos dados do formulario
 */
interface UseCrudModalOptions<T, F> {
  /** Dados iniciais do formulario */
  initialFormData: F;
  /** Funcao para mapear entidade para dados do formulario */
  entityToFormData?: (entity: T) => F;
  /** Callback ao abrir modal de criacao */
  onOpenCreate?: () => void;
  /** Callback ao abrir modal de edicao */
  onOpenEdit?: (entity: T) => void;
  /** Callback ao abrir modal de visualizacao */
  onOpenView?: (entity: T) => void;
}

/**
 * Resultado do hook useCrudModal.
 * @template T - Tipo da entidade
 * @template F - Tipo dos dados do formulario
 */
interface UseCrudModalResult<T, F> {
  /** Estado do modal CRUD */
  modalState: BaseModalState<T>;
  /** Dados do formulario */
  formData: F;
  /** Estado do modal de exclusao */
  deleteModal: DeleteModalState;
  /** Se esta salvando */
  isSaving: boolean;
  /** Se esta excluindo */
  isDeleting: boolean;
  /** Abre modal de criacao */
  openCreate: () => void;
  /** Abre modal de edicao */
  openEdit: (entity: T) => void;
  /** Abre modal de visualizacao */
  openView: (entity: T) => void;
  /** Fecha o modal */
  closeModal: () => void;
  /** Abre modal de exclusao */
  openDelete: (id: string) => void;
  /** Fecha modal de exclusao */
  closeDelete: () => void;
  /** Atualiza dados do formulario */
  setFormData: React.Dispatch<React.SetStateAction<F>>;
  /** Define estado de salvamento */
  setIsSaving: React.Dispatch<React.SetStateAction<boolean>>;
  /** Define estado de exclusao */
  setIsDeleting: React.Dispatch<React.SetStateAction<boolean>>;
  /** Reseta formulario para estado inicial */
  resetForm: () => void;
  /** Verifica se esta no modo visualizacao */
  isViewMode: boolean;
  /** Verifica se esta no modo edicao */
  isEditMode: boolean;
  /** Verifica se esta no modo criacao */
  isCreateMode: boolean;
}

/**
 * Hook para gerenciar estado de modal CRUD.
 * Centraliza logica comum de modais de criacao, edicao e visualizacao.
 *
 * @template T - Tipo da entidade
 * @template F - Tipo dos dados do formulario
 * @param options - Opcoes do hook
 * @returns Objeto com estado e funcoes do modal
 *
 * @example
 * ```tsx
 * const {
 *   modalState,
 *   formData,
 *   openCreate,
 *   openEdit,
 *   closeModal,
 *   setFormData,
 *   isViewMode,
 * } = useCrudModal<Role, RoleFormData>({
 *   initialFormData: { name: '', description: '', status: EntityStatus.Active },
 *   entityToFormData: (role) => ({
 *     name: role.name,
 *     description: role.description ?? '',
 *     status: role.status,
 *   }),
 * });
 * ```
 */
export function useCrudModal<T, F>(options: UseCrudModalOptions<T, F>): UseCrudModalResult<T, F> {
  const { initialFormData, entityToFormData, onOpenCreate, onOpenEdit, onOpenView } = options;

  const [modalState, setModalState] = useState<BaseModalState<T>>({
    isOpen: false,
    mode: 'create',
    data: null,
  });

  const [formData, setFormData] = useState<F>(initialFormData);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({
    isOpen: false,
    id: null,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const resetForm = useCallback(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  const openCreate = useCallback(() => {
    resetForm();
    setModalState({ isOpen: true, mode: 'create', data: null });
    onOpenCreate?.();
  }, [resetForm, onOpenCreate]);

  const openEdit = useCallback((entity: T) => {
    if (entityToFormData) {
      setFormData(entityToFormData(entity));
    }
    setModalState({ isOpen: true, mode: 'edit', data: entity });
    onOpenEdit?.(entity);
  }, [entityToFormData, onOpenEdit]);

  const openView = useCallback((entity: T) => {
    if (entityToFormData) {
      setFormData(entityToFormData(entity));
    }
    setModalState({ isOpen: true, mode: 'view', data: entity });
    onOpenView?.(entity);
  }, [entityToFormData, onOpenView]);

  const closeModal = useCallback(() => {
    setModalState({ isOpen: false, mode: 'create', data: null });
    resetForm();
  }, [resetForm]);

  const openDelete = useCallback((id: string) => {
    setDeleteModal({ isOpen: true, id });
  }, []);

  const closeDelete = useCallback(() => {
    setDeleteModal({ isOpen: false, id: null });
  }, []);

  return {
    modalState,
    formData,
    deleteModal,
    isSaving,
    isDeleting,
    openCreate,
    openEdit,
    openView,
    closeModal,
    openDelete,
    closeDelete,
    setFormData,
    setIsSaving,
    setIsDeleting,
    resetForm,
    isViewMode: modalState.mode === 'view',
    isEditMode: modalState.mode === 'edit',
    isCreateMode: modalState.mode === 'create',
  };
}
