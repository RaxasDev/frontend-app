import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FolderOpen, FileText, Trash2, Download, MoreHorizontal } from 'lucide-react';
import { Button, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui';
import type { Folder, Document } from '@/types';
import { toTitleCase } from '@/utils';

interface DocumentsListViewProps {
  folders: Folder[];
  documents: Document[];
  onNavigateToFolder: (folderId: string) => void;
  onDownload: (doc: Document) => void;
  onDeleteFolder: (folder: Folder) => void;
  onDeleteDocument: (doc: Document) => void;
}

const MENU_ITEM_CLASS = 'relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted';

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
      const menu = document.getElementById('ctx-menu-list');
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
    <>
      <div className="space-y-2">
        {/* Pastas */}
        {folders.map((folder) => (
          <div
            key={folder.id}
            onContextMenu={(e) => handleContextMenu(e, 'folder', folder)}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-context-menu"
          >
            <button
              onClick={() => onNavigateToFolder(folder.id)}
              className="flex items-center gap-3 flex-1 text-left"
            >
              <FolderOpen className="w-5 h-5 text-primary" />
              <div>
                <span className="font-medium">{toTitleCase(folder.name)}</span>
                <span className="text-sm text-muted-foreground ml-2">
                  ({folder.documentCount} arquivos, {folder.subFolderCount} pastas)
                </span>
              </div>
            </button>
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
          </div>
        ))}

        {/* Documentos */}
        {documents.map((doc) => (
          <div
            key={doc.id}
            onContextMenu={(e) => handleContextMenu(e, 'document', doc)}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-context-menu"
          >
            <div className="flex items-center gap-3 flex-1">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <div>
                <span className="font-medium">{toTitleCase(doc.originalFileName)}</span>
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

      {/* Context menu customizado (clique direito) */}
      {contextMenu && createPortal(
        <div
          id="ctx-menu-list"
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
    </>
  );
}
