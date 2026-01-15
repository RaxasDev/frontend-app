import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FolderOpen,
  FileText,
  Upload,
  Trash2,
  Download,
  ChevronRight,
  AlertTriangle,
  LayoutList,
  LayoutGrid,
  MoreHorizontal,
} from 'lucide-react';
import { PageContainer } from '@/components/layout';
import {
  Button,
  Card,
  CardContent,
  LoadingSpinner,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Input,
  Label,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui';
import { documentsService } from '@/services/documents';
import { useAuthStore } from '@/stores';
import {
  DocumentOwnerType,
  type FolderContent,
  type Folder,
  type Document,
} from '@/types';

/**
 * Tamanho máximo de arquivo permitido (20 MB).
 */
const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * Extensões de arquivo permitidas.
 */
const ALLOWED_EXTENSIONS = [
  // Documentos
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.odt', '.ods', '.odp',
  '.txt', '.rtf', '.csv',
  // XML e dados
  '.xml', '.json',
  // Imagens
  '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.tiff', '.tif',
  // Certificados digitais
  '.pfx', '.p12', '.cer', '.crt', '.pem',
  // Arquivos compactados
  '.zip', '.rar', '.7z', '.tar', '.gz'
];

/**
 * Valida se um arquivo é permitido.
 */
const validateFile = (file: File): { valid: boolean; error?: string } => {
  // Verifica tamanho
  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `O arquivo excede o tamanho máximo de ${MAX_FILE_SIZE_MB} MB. Tamanho: ${sizeMB} MB.`
    };
  }

  // Verifica extensão
  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: `Tipo de arquivo não permitido (${extension}). Tipos aceitos: PDF, documentos Office, imagens, certificados digitais e arquivos compactados.`
    };
  }

  return { valid: true };
};

/**
 * Página de gerenciamento de documentos.
 */
const DocumentsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedTenantId, user } = useAuthStore();

  const [content, setContent] = useState<FolderContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados dos dialogs
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<{ type: 'folder' | 'document'; item: Folder | Document } | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estado de visualização
  const [viewMode, setViewMode] = useState<'list' | 'table'>('list');

  const currentFolderId = searchParams.get('folderId') || undefined;
  // Customer sempre vê apenas seus próprios documentos
  const ownerType = DocumentOwnerType.Customer;

  /**
   * Carrega o conteúdo da pasta.
   */
  const loadContent = useCallback(async () => {
    if (!selectedTenantId) return;

    // Customer precisa ter customerId para ver seus documentos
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
  }, [currentFolderId, selectedTenantId, user?.customerId]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  /**
   * Navega para uma pasta.
   */
  const handleNavigateToFolder = (folderId?: string) => {
    if (folderId) {
      setSearchParams({ folderId });
    } else {
      setSearchParams({});
    }
  };

  /**
   * Abre o dialog de upload.
   */
  const handleOpenUploadDialog = () => {
    setUploadFile(null);
    setUploadError(null);
    setIsUploadDialogOpen(true);
  };

  /**
   * Processa a seleção de arquivo para upload.
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      e.target.value = ''; // Limpa o input
      return;
    }

    setUploadFile(file);
    setUploadError(null);
  };

  /**
   * Faz upload do arquivo.
   */
  const handleUpload = async () => {
    if (!uploadFile) return;

    setIsSubmitting(true);
    try {
      await documentsService.uploadDocument(
        uploadFile,
        ownerType,
        currentFolderId,
        user?.customerId,
      );
      setIsUploadDialogOpen(false);
      loadContent();
    } catch (err) {
      console.error('Erro ao fazer upload:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Abre o dialog de confirmação de exclusão.
   */
  const handleOpenDeleteDialog = (type: 'folder' | 'document', item: Folder | Document) => {
    setSelectedItem({ type, item });
    setIsDeleteDialogOpen(true);
  };

  /**
   * Deleta o item selecionado.
   */
  const handleDelete = async () => {
    if (!selectedItem) return;

    setIsSubmitting(true);
    try {
      if (selectedItem.type === 'folder') {
        await documentsService.deleteFolder(selectedItem.item.id);
      } else {
        await documentsService.deleteDocument(selectedItem.item.id);
      }
      setIsDeleteDialogOpen(false);
      setSelectedItem(null);
      loadContent();
    } catch (err) {
      console.error('Erro ao deletar:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Faz download de um documento.
   */
  const handleDownload = async (document: Document) => {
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
  };

  if (isLoading) {
    return (
      <PageContainer title="Documentos">
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Documentos"
      description="Gerencie os documentos da empresa"
      actions={
        <Button variant="glow" onClick={handleOpenUploadDialog}>
          <Upload className="w-4 h-4 mr-2" />
          Enviar Arquivo
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Barra de ferramentas: Breadcrumb + Toggle de visualização */}
        <div className="flex items-center justify-between gap-4">
          {/* Breadcrumb */}
          {content?.breadcrumb && content.breadcrumb.length > 0 && (
            <nav className="flex items-center gap-1 text-sm flex-1 min-w-0">
              {content.breadcrumb.map((item, index) => (
                <div key={item.id || 'root'} className="flex items-center gap-1">
                  {index > 0 && <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                  <button
                    onClick={() => handleNavigateToFolder(item.id ?? undefined)}
                    className={`hover:text-primary transition-colors truncate ${
                      index === content.breadcrumb.length - 1
                        ? 'font-medium text-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {item.name}
                  </button>
                </div>
              ))}
            </nav>
          )}

          {/* Toggle de visualização */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              title="Visualizar como lista"
            >
              <LayoutList className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              title="Visualizar como tabela"
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Erro */}
        {error && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Conteúdo */}
        <Card>
          <CardContent className="p-4">
            {(!content?.folders.length && !content?.documents.length) ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FolderOpen className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Pasta vazia</h3>
                <p className="text-muted-foreground mb-4">
                  Clique em "Enviar Arquivo" para adicionar conteúdo
                </p>
              </div>
            ) : viewMode === 'list' ? (
              /* Visualização em Lista */
              <div className="space-y-2">
                {/* Pastas */}
                {content?.folders.map((folder) => (
                  <div
                    key={folder.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <button
                      onClick={() => handleNavigateToFolder(folder.id)}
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
                            onClick={() => handleOpenDeleteDialog('folder', folder)}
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
                {content?.documents.map((doc) => (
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
                        <DropdownMenuItem onClick={() => handleDownload(doc)}>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </DropdownMenuItem>
                        {doc.canDelete && (
                          <DropdownMenuItem
                            onClick={() => handleOpenDeleteDialog('document', doc)}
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
            ) : (
              /* Visualização em Tabela */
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
                    {/* Pastas na tabela */}
                    {content?.folders.map((folder) => (
                      <tr key={folder.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleNavigateToFolder(folder.id)}
                            className="flex items-center gap-2 hover:text-primary"
                          >
                            <FolderOpen className="w-4 h-4 text-primary" />
                            <span className="font-medium">{folder.name}</span>
                          </button>
                        </td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">Pasta</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {folder.documentCount} arquivos
                        </td>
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
                                  onClick={() => handleOpenDeleteDialog('folder', folder)}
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

                    {/* Documentos na tabela */}
                    {content?.documents.map((doc) => (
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
                              <DropdownMenuItem onClick={() => handleDownload(doc)}>
                                <Download className="w-4 h-4 mr-2" />
                                Download
                              </DropdownMenuItem>
                              {doc.canDelete && (
                                <DropdownMenuItem
                                  onClick={() => handleOpenDeleteDialog('document', doc)}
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
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dialog de upload */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload de Documento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 px-6">
            <div className="space-y-2">
              <Label htmlFor="file">Arquivo (máx. {MAX_FILE_SIZE_MB} MB)</Label>
              <Input
                id="file"
                type="file"
                accept={ALLOWED_EXTENSIONS.join(',')}
                onChange={handleFileChange}
              />
              <p className="text-xs text-muted-foreground">
                Tipos permitidos: PDF, documentos Office, imagens, certificados digitais (.pfx, .p12) e arquivos compactados.
              </p>
              {uploadError && (
                <p className="text-sm text-destructive">{uploadError}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpload} disabled={isSubmitting || !uploadFile}>
              {isSubmitting ? <LoadingSpinner size="sm" /> : 'Enviar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmação de exclusão */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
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
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting ? <LoadingSpinner size="sm" /> : 'Excluir'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
};

export default DocumentsPage;
