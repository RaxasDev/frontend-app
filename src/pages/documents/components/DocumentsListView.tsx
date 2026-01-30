import { FolderOpen, FileText, Trash2, Download, MoreHorizontal } from 'lucide-react';
import { Button, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui';
import type { Folder, Document } from '@/types';

interface DocumentsListViewProps {
  folders: Folder[];
  documents: Document[];
  onNavigateToFolder: (folderId: string) => void;
  onDownload: (doc: Document) => void;
  onDeleteFolder: (folder: Folder) => void;
  onDeleteDocument: (doc: Document) => void;
}

/**
 * Visualização em lista dos documentos.
 */
export function DocumentsListView({
  folders,
  documents,
  onNavigateToFolder,
  onDownload,
  onDeleteFolder,
  onDeleteDocument,
}: DocumentsListViewProps) {
  return (
    <div className="space-y-2">
      {/* Pastas */}
      {folders.map((folder) => (
        <div
          key={folder.id}
          className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
        >
          <button
            onClick={() => onNavigateToFolder(folder.id)}
            className="flex items-center gap-3 flex-1 text-left"
          >
            <FolderOpen className="w-5 h-5 text-primary" />
            <div>
              <span className="font-medium">{folder.name}</span>
              <span className="text-sm text-muted-foreground ml-2">
                ({folder.documentCount} arquivos, {folder.subFolderCount} pastas)
              </span>
            </div>
          </button>
          {folder.canDelete && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => onDeleteFolder(folder)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      ))}

      {/* Documentos */}
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-3 flex-1">
            <FileText className="w-5 h-5 text-muted-foreground" />
            <div>
              <span className="font-medium">{doc.originalFileName}</span>
              <span className="text-sm text-muted-foreground ml-2">
                ({doc.sizeFormatted})
              </span>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onDownload(doc)}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </DropdownMenuItem>
              {doc.canDelete && (
                <DropdownMenuItem
                  onClick={() => onDeleteDocument(doc)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ))}
    </div>
  );
}
