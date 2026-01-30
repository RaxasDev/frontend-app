/**
 * Tamanho máximo de arquivo permitido (20 MB).
 */
export const MAX_FILE_SIZE_MB = 20;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * Extensões de arquivo permitidas.
 */
export const ALLOWED_EXTENSIONS = [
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
export const validateFile = (file: File): { valid: boolean; error?: string } => {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `O arquivo excede o tamanho máximo de ${MAX_FILE_SIZE_MB} MB. Tamanho: ${sizeMB} MB.`
    };
  }

  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: `Tipo de arquivo não permitido (${extension}). Tipos aceitos: PDF, documentos Office, imagens, certificados digitais e arquivos compactados.`
    };
  }

  return { valid: true };
};
