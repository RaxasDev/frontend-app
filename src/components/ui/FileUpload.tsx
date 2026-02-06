import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react';
import { Upload, X, FileText, AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from './Button';

/**
 * Extensoes de arquivo permitidas por padrao.
 */
const DEFAULT_ALLOWED_EXTENSIONS = [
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
 * Props do componente FileUpload.
 */
export interface FileUploadProps {
  /** Callback quando arquivo e selecionado */
  onFileSelect: (file: File | null) => void;
  /** Arquivo atualmente selecionado */
  file?: File | null;
  /** Extensoes permitidas */
  allowedExtensions?: string[];
  /** Tamanho maximo em bytes */
  maxSizeBytes?: number;
  /** Placeholder do texto */
  placeholder?: string;
  /** Descricao dos tipos permitidos */
  acceptDescription?: string;
  /** Se esta desabilitado */
  disabled?: boolean;
  /** Classe CSS adicional */
  className?: string;
  /** Erro externo */
  error?: string;
}

/**
 * Formata tamanho de arquivo para exibicao.
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Componente de upload de arquivo com drag-and-drop.
 */
export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  file,
  allowedExtensions = DEFAULT_ALLOWED_EXTENSIONS,
  maxSizeBytes = 20 * 1024 * 1024, // 20MB default
  placeholder = 'Arraste um arquivo aqui ou clique para selecionar',
  acceptDescription = 'PDF, documentos Office, imagens, certificados digitais e arquivos compactados',
  disabled = false,
  className,
  error: externalError,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const error = externalError || internalError;

  /**
   * Valida se o arquivo e permitido.
   */
  const validateFile = useCallback((selectedFile: File): { valid: boolean; error?: string } => {
    // Verifica tamanho
    if (selectedFile.size > maxSizeBytes) {
      const sizeMB = (selectedFile.size / (1024 * 1024)).toFixed(2);
      const maxMB = (maxSizeBytes / (1024 * 1024)).toFixed(0);
      return {
        valid: false,
        error: `O arquivo excede o tamanho maximo de ${maxMB} MB. Tamanho: ${sizeMB} MB.`
      };
    }

    // Verifica extensao
    const extension = '.' + selectedFile.name.split('.').pop()?.toLowerCase();
    if (!extension || !allowedExtensions.includes(extension)) {
      return {
        valid: false,
        error: `Tipo de arquivo nao permitido (${extension}).`
      };
    }

    return { valid: true };
  }, [allowedExtensions, maxSizeBytes]);

  /**
   * Processa a selecao de arquivo.
   */
  const handleFile = useCallback((selectedFile: File | null) => {
    if (!selectedFile) {
      onFileSelect(null);
      setInternalError(null);
      return;
    }

    const validation = validateFile(selectedFile);
    if (!validation.valid) {
      setInternalError(validation.error || 'Arquivo invalido.');
      onFileSelect(null);
      return;
    }

    setInternalError(null);
    onFileSelect(selectedFile);
  }, [onFileSelect, validateFile]);

  /**
   * Handler para drag over.
   */
  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  /**
   * Handler para drag leave.
   */
  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  /**
   * Handler para drop.
   */
  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  }, [disabled, handleFile]);

  /**
   * Handler para input file change.
   */
  const handleFileInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    handleFile(selectedFile);
    // Reset input para permitir selecionar o mesmo arquivo novamente
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [handleFile]);

  /**
   * Abre o file picker.
   */
  const handleClick = useCallback(() => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  }, [disabled]);

  /**
   * Remove o arquivo selecionado.
   */
  const handleRemove = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    setInternalError(null);
  }, [onFileSelect]);

  const maxSizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(0);

  return (
    <div className={cn('space-y-2', className)}>
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors',
          isDragging && 'border-primary bg-primary/5',
          error && 'border-destructive bg-destructive/5',
          !isDragging && !error && 'border-border hover:border-primary/50 hover:bg-muted/50',
          disabled && 'opacity-50 cursor-not-allowed',
          file && 'border-primary/50 bg-primary/5'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={allowedExtensions.join(',')}
          onChange={handleFileInputChange}
          disabled={disabled}
          className="hidden"
        />

        {file ? (
          // Arquivo selecionado
          <div className="flex items-center gap-3 w-full">
            <div className="flex-shrink-0 p-2 rounded-lg bg-primary/10">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
            </div>
            {!disabled && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ) : (
          // Placeholder
          <>
            <div className="p-3 rounded-full bg-muted mb-3">
              <Upload className={cn(
                'w-6 h-6',
                isDragging ? 'text-primary' : 'text-muted-foreground'
              )} />
            </div>
            <p className="text-sm text-center text-muted-foreground mb-1">
              {isDragging ? 'Solte o arquivo aqui' : placeholder}
            </p>
            <p className="text-xs text-center text-muted-foreground/70">
              Tamanho maximo: {maxSizeMB} MB
            </p>
          </>
        )}
      </div>

      {/* Descricao dos tipos aceitos */}
      {!file && !error && (
        <p className="text-xs text-muted-foreground">
          Tipos permitidos: {acceptDescription}
        </p>
      )}

      {/* Mensagem de erro */}
      {error && (
        <div className="flex items-start gap-2 text-destructive">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
