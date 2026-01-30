import type { Folder, Document } from '@/types';

/**
 * Modo de visualização.
 */
export type ViewMode = 'list' | 'table';

/**
 * Item selecionado para exclusão.
 */
export interface SelectedItem {
  type: 'folder' | 'document';
  item: Folder | Document;
}

/**
 * Estado dos dialogs.
 */
export interface DialogState {
  upload: boolean;
  delete: boolean;
}
