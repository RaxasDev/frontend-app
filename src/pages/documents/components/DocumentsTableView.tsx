import { FolderOpen, FileText, Trash2, Download, MoreHorizontal } from 'lucide-react';
import { Button, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui';
import type { Folder, Document } from '@/types';

interface DocumentsTableViewProps {
  folders: Folder[];
  documents: Document[];
  onNavigateToFolder: (folderId: string) => void;
  onDownload: (doc: Document) => void;
  onDeleteFolder: (folder: Folder) => void;
  onDeleteDocument: (doc: Document) => void;
}

/**
 * Visualização em tabela dos documentos.
 */
export function DocumentsTableView({
  folders,
  documents,
  onNavigateToFolder,
  onDownload,
  onDeleteFolder,
  onDeleteDocument,
}: DocumentsTableViewProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Nome</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Tipo</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Tamanho</th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Ações</th>
          </tr>
        </thead>
        <tbody>
          {/* Pastas */}
          {folders.map((folder) => (
            <tr key={folder.id} className="border-b border-border hover:bg-muted/50 transition-colors">
              <td className="py-3 px-4">
                <button
                  onClick={() => onNavigateToFolder(folder.id)}
                  className="flex items-center gap-2 hover:text-primary"
                >
                  <FolderOpen className="w-4 h-4 text-primary" />
                  <span className="font-medium">{folder.name}</span>
                </button>
              </td>
              <td className="py-3 px-4 text-sm text-muted-foreground">Pasta</td>
              <td className="py-3 px-4 text-sm text-muted-foreground">{folder.documentCount} arquivos</td>
              <td className="py-3 px-4 text-right">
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
              </td>
            </tr>
          ))}

          {/* Documentos */}
          {documents.map((doc) => (
            <tr key={doc.id} className="border-b border-border hover:bg-muted/50 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{doc.originalFileName}</span>
                </div>
              </td>
              <td className="py-3 px-4 text-sm text-muted-foreground">{doc.contentType}</td>
              <td className="py-3 px-4 text-sm text-muted-foreground">{doc.sizeFormatted}</td>
              <td className="py-3 px-4 text-right">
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
