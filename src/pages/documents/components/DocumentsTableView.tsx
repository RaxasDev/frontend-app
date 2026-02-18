import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FolderOpen, FileText, Trash2, Download, MoreHorizontal } from 'lucide-react';
import { Button, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui';
import type { Folder, Document } from '@/types';
import { toTitleCase } from '@/utils';

interface DocumentsTableViewProps {
  folders: Folder[];
  documents: Document[];
  onNavigateToFolder: (folderId: string) => void;
  onDownload: (doc: Document) => void;
  onDeleteFolder: (folder: Folder) => void;
  onDeleteDocument: (doc: Document) => void;
}

const MENU_ITEM_CLASS = 'relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted';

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
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    type: 'folder' | 'document';
    item: Folder | Document;
  } | null>(null);

  /**
   * Abre o context menu na posicao do clique direito.
   */
  const handleContextMenu = useCallback((
    e: React.MouseEvent,
    type: 'folder' | 'document',
    item: Folder | Document
  ) => {
    e.preventDefault();
    const x = e.clientX + 192 > window.innerWidth ? e.clientX - 192 : e.clientX;
    const y = e.clientY + 160 > window.innerHeight ? e.clientY - 160 : e.clientY;
    setContextMenu({ x, y, type, item });
  }, []);

  /**
   * Executa acao do menu e fecha.
   */
  const handleAction = useCallback((action: () => void) => {
    setContextMenu(null);
    action();
  }, []);

  /**
   * Fecha o context menu ao clicar fora, Escape ou scroll.
   */
  useEffect(() => {
    if (!contextMenu) return;

    const close = () => setContextMenu(null);
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const handleClick = (e: MouseEvent) => {
      const menu = document.getElementById('ctx-menu');
      if (!menu || !menu.contains(e.target as Node)) close();
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', close, true);

    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', close, true);
    };
  }, [contextMenu]);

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
            <tr
              key={folder.id}
              onContextMenu={(e) => handleContextMenu(e, 'folder', folder)}
              className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <td className="py-3 px-4">
                <button
                  onClick={() => onNavigateToFolder(folder.id)}
                  className="flex items-center gap-2 hover:text-primary"
                >
                  <FolderOpen className="w-4 h-4 text-primary" />
                  <span className="font-medium">{toTitleCase(folder.name)}</span>
                </button>
              </td>
              <td className="py-3 px-4 text-sm text-muted-foreground">Pasta</td>
              <td className="py-3 px-4 text-sm text-muted-foreground">{folder.documentCount} arquivos</td>
              <td className="py-3 px-4 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onNavigateToFolder(folder.id)}>
                      <FolderOpen className="w-4 h-4 mr-2" />
                      Abrir
                    </DropdownMenuItem>
                    {folder.canDelete && (
                      <DropdownMenuItem
                        onClick={() => onDeleteFolder(folder)}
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

          {/* Documentos */}
          {documents.map((doc) => (
            <tr
              key={doc.id}
              onContextMenu={(e) => handleContextMenu(e, 'document', doc)}
              className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{toTitleCase(doc.originalFileName)}</span>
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

      {/* Context menu customizado (clique direito) */}
      {contextMenu && createPortal(
        <div
          id="ctx-menu"
          role="menu"
          onContextMenu={(e) => e.preventDefault()}
          className="fixed z-[9999] min-w-[8rem] overflow-hidden rounded-md border border-border bg-card p-1 text-foreground shadow-md animate-in fade-in-0 zoom-in-95"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          {contextMenu.type === 'folder' && (
            <>
              <button
                className={MENU_ITEM_CLASS}
                onClick={() => handleAction(() => onNavigateToFolder((contextMenu.item as Folder).id))}
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Abrir
              </button>
              {(contextMenu.item as Folder).canDelete && (
                <>
                  <div className="-mx-1 my-1 h-px bg-border" />
                  <button
                    className={`${MENU_ITEM_CLASS} text-destructive hover:text-destructive`}
                    onClick={() => handleAction(() => onDeleteFolder(contextMenu.item as Folder))}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir
                  </button>
                </>
              )}
            </>
          )}
          {contextMenu.type === 'document' && (
            <>
              <button
                className={MENU_ITEM_CLASS}
                onClick={() => handleAction(() => onDownload(contextMenu.item as Document))}
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </button>
              {(contextMenu.item as Document).canDelete && (
                <>
                  <div className="-mx-1 my-1 h-px bg-border" />
                  <button
                    className={`${MENU_ITEM_CLASS} text-destructive hover:text-destructive`}
                    onClick={() => handleAction(() => onDeleteDocument(contextMenu.item as Document))}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir
                  </button>
                </>
              )}
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
