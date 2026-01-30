import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { documentsService } from '@/services/documents';
import { useAuthStore } from '@/stores';
import { DocumentOwnerType, type FolderContent, type Folder, type Document } from '@/types';
import type { ViewMode, SelectedItem, DialogState } from '../types';
import { validateFile } from '../constants';

/**
 * Hook para gerenciar estado da página de documentos.
 */
export function useDocumentsState() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedTenantId, user } = useAuthStore();

  const [content, setContent] = useState<FolderContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const [dialogs, setDialogs] = useState<DialogState>({ upload: false, delete: false });
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentFolderId = searchParams.get('folderId') || undefined;
  const ownerType = DocumentOwnerType.Customer;

  const loadContent = useCallback(async () => {
    if (!selectedTenantId) return;

    if (!user?.customerId) {
      setError('Usuário não vinculado a um customer.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const folderContent = await documentsService.getFolderContent({
        folderId: currentFolderId,
        ownerType,
        customerId: user.customerId,
      });
      setContent(folderContent);
    } catch (err) {
      setError('Erro ao carregar documentos.');
      console.error('Erro ao carregar documentos:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentFolderId, selectedTenantId, user?.customerId, ownerType]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleNavigateToFolder = useCallback((folderId?: string) => {
    if (folderId) {
      setSearchParams({ folderId });
    } else {
      setSearchParams({});
    }
  }, [setSearchParams]);

  const openUploadDialog = useCallback(() => {
    setUploadFile(null);
    setUploadError(null);
    setDialogs(prev => ({ ...prev, upload: true }));
  }, []);

  const closeUploadDialog = useCallback(() => {
    setDialogs(prev => ({ ...prev, upload: false }));
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setUploadFile(null);
      setUploadError(null);
      return;
    }

    const validation = validateFile(file);
    if (!validation.valid) {
      setUploadFile(null);
      setUploadError(validation.error || 'Arquivo inválido.');
      e.target.value = '';
      return;
    }

    setUploadFile(file);
    setUploadError(null);
  }, []);

  const handleUpload = useCallback(async () => {
    if (!uploadFile) return;

    setIsSubmitting(true);
    try {
      await documentsService.uploadDocument(uploadFile, ownerType, currentFolderId, user?.customerId);
      setDialogs(prev => ({ ...prev, upload: false }));
      loadContent();
    } catch (err) {
      console.error('Erro ao fazer upload:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [uploadFile, ownerType, currentFolderId, user?.customerId, loadContent]);

  const openDeleteDialog = useCallback((type: 'folder' | 'document', item: Folder | Document) => {
    setSelectedItem({ type, item });
    setDialogs(prev => ({ ...prev, delete: true }));
  }, []);

  const closeDeleteDialog = useCallback(() => {
    setDialogs(prev => ({ ...prev, delete: false }));
    setSelectedItem(null);
  }, []);

  const handleDelete = useCallback(async () => {
    if (!selectedItem) return;

    setIsSubmitting(true);
    try {
      if (selectedItem.type === 'folder') {
        await documentsService.deleteFolder(selectedItem.item.id);
      } else {
        await documentsService.deleteDocument(selectedItem.item.id);
      }
      setDialogs(prev => ({ ...prev, delete: false }));
      setSelectedItem(null);
      loadContent();
    } catch (err) {
      console.error('Erro ao deletar:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedItem, loadContent]);

  const handleDownload = useCallback(async (document: Document) => {
    try {
      const blob = await documentsService.downloadDocument(document.id);
      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = document.originalFileName;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao baixar documento:', err);
    }
  }, []);

  return {
    content,
    isLoading,
    error,
    viewMode,
    setViewMode,
    dialogs,
    selectedItem,
    uploadFile,
    uploadError,
    isSubmitting,
    handleNavigateToFolder,
    openUploadDialog,
    closeUploadDialog,
    handleFileChange,
    handleUpload,
    openDeleteDialog,
    closeDeleteDialog,
    handleDelete,
    handleDownload,
  };
}
