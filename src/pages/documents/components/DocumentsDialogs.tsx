import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Button, Input, Label, LoadingSpinner } from '@/components/ui';
import type { Folder, Document } from '@/types';
import type { SelectedItem } from '../types';
import { MAX_FILE_SIZE_MB, ALLOWED_EXTENSIONS } from '../constants';

interface UploadDialogProps {
  isOpen: boolean;
  uploadFile: File | null;
  uploadError: string | null;
  isSubmitting: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  onClose: () => void;
}

/**
 * Dialog de upload de documento.
 */
export function UploadDialog({ isOpen, uploadFile, uploadError, isSubmitting, onFileChange, onUpload, onClose }: UploadDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload de Documento</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 px-6">
          <div className="space-y-2">
            <Label htmlFor="file">Arquivo (máx. {MAX_FILE_SIZE_MB} MB)</Label>
            <Input id="file" type="file" accept={ALLOWED_EXTENSIONS.join(',')} onChange={onFileChange} />
            <p className="text-xs text-muted-foreground">
              Tipos permitidos: PDF, documentos Office, imagens, certificados digitais (.pfx, .p12) e arquivos compactados.
            </p>
            {uploadError && <p className="text-sm text-destructive">{uploadError}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={onUpload} disabled={isSubmitting || !uploadFile}>
            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Enviar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteDialogProps {
  isOpen: boolean;
  selectedItem: SelectedItem | null;
  isSubmitting: boolean;
  onDelete: () => void;
  onClose: () => void;
}

/**
 * Dialog de confirmação de exclusão.
 */
export function DeleteDialog({ isOpen, selectedItem, isSubmitting, onDelete, onClose }: DeleteDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmar Exclusão</DialogTitle>
        </DialogHeader>
        {selectedItem && (
          <p className="px-6">
            Tem certeza que deseja excluir{' '}
            {selectedItem.type === 'folder' ? 'a pasta' : 'o documento'}{' '}
            <strong>
              {selectedItem.type === 'folder'
                ? (selectedItem.item as Folder).name
                : (selectedItem.item as Document).originalFileName}
            </strong>
            ?
            {selectedItem.type === 'folder' && (
              <span className="text-destructive block mt-2">
                Todos os documentos e subpastas serão excluídos permanentemente.
              </span>
            )}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button variant="destructive" onClick={onDelete} disabled={isSubmitting}>
            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Excluir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
