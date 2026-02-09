import { useState } from 'react';
import { Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Button } from '@/components/ui';
import type { InvoiceFile } from '@/types';
import { invoicesService } from '@/services/invoices';
import { formatDateTime } from '@/utils';
import { FILE_TYPE_LABELS } from '../constants';

/**
 * Props do componente de arquivos.
 */
interface InvoiceFilesProps {
  invoiceId: string;
  files: InvoiceFile[];
}

/**
 * Formata o tamanho do arquivo em bytes para exibição legível.
 */
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Lista de arquivos de uma NF-e com download.
 */
const InvoiceFiles: React.FC<InvoiceFilesProps> = ({ invoiceId, files }) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  /**
   * Faz download de um arquivo da NF-e.
   */
  const handleDownload = async (file: InvoiceFile) => {
    setDownloadingId(file.id);
    try {
      const blob = await invoicesService.downloadFile(invoiceId, file.fileType);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Toast exibido pelo interceptor
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Arquivos ({files.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {files.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhum arquivo disponível.
          </p>
        ) : (
          <div className="space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
              >
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-sm">
                    {FILE_TYPE_LABELS[file.fileType]}
                  </span>
                  <div className="flex gap-3 text-xs text-muted-foreground mt-0.5">
                    <span>{file.fileName}</span>
                    <span>{formatFileSize(file.sizeBytes)}</span>
                    <span>{formatDateTime(file.uploadedAt)}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                  onClick={() => handleDownload(file)}
                  disabled={downloadingId === file.id}
                  title="Download"
                >
                  <Download className={`w-4 h-4 ${downloadingId === file.id ? 'animate-pulse' : ''}`} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InvoiceFiles;
