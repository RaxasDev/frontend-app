import { FolderOpen, Upload, AlertTriangle, LayoutList, LayoutGrid, ChevronRight } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button, Card, CardContent, LoadingSpinner } from '@/components/ui';
import { useDocumentsState } from './hooks';
import { DocumentsListView, DocumentsTableView, UploadDialog, DeleteDialog } from './components';

/**
 * Página de gerenciamento de documentos.
 */
const DocumentsPage: React.FC = () => {
  const {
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
    handleFileSelect,
    handleUpload,
    openDeleteDialog,
    closeDeleteDialog,
    handleDelete,
    handleDownload,
  } = useDocumentsState();

  if (isLoading) {
    return (
      <PageContainer title="Documentos">
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </PageContainer>
    );
  }

  const isEmpty = !content?.folders?.length && !content?.documents?.length;

  return (
    <PageContainer
      title="Documentos"
      description="Visualize os documentos de sua empresa"
      actions={
        <Button variant="glow" onClick={openUploadDialog}>
          <Upload className="w-4 h-4 mr-2" />
          Enviar Arquivo
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Barra de ferramentas */}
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
            {isEmpty ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FolderOpen className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Pasta vazia</h3>
                <p className="text-muted-foreground mb-4">
                  Clique em "Enviar Arquivo" para adicionar conteúdo
                </p>
              </div>
            ) : viewMode === 'list' ? (
              <DocumentsListView
                folders={content?.folders || []}
                documents={content?.documents || []}
                onNavigateToFolder={handleNavigateToFolder}
                onDownload={handleDownload}
                onDeleteFolder={(folder) => openDeleteDialog('folder', folder)}
                onDeleteDocument={(doc) => openDeleteDialog('document', doc)}
              />
            ) : (
              <DocumentsTableView
                folders={content?.folders || []}
                documents={content?.documents || []}
                onNavigateToFolder={handleNavigateToFolder}
                onDownload={handleDownload}
                onDeleteFolder={(folder) => openDeleteDialog('folder', folder)}
                onDeleteDocument={(doc) => openDeleteDialog('document', doc)}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dialogs */}
      <UploadDialog
        isOpen={dialogs.upload}
        uploadFile={uploadFile}
        uploadError={uploadError}
        isSubmitting={isSubmitting}
        onFileSelect={handleFileSelect}
        onUpload={handleUpload}
        onClose={closeUploadDialog}
      />

      <DeleteDialog
        isOpen={dialogs.delete}
        selectedItem={selectedItem}
        isSubmitting={isSubmitting}
        onDelete={handleDelete}
        onClose={closeDeleteDialog}
      />
    </PageContainer>
  );
};

export default DocumentsPage;
