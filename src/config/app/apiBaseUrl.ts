/**
 * Obtem a URL base da API com validacao de seguranca.
 * Em producao, exige que VITE_API_BASE_URL esteja definida e use HTTPS.
 */
function getApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  const isProduction = import.meta.env.PROD;

  // Em producao, a variavel de ambiente e obrigatoria
  if (isProduction && !envUrl) {
    throw new Error(
      'VITE_API_BASE_URL deve estar definida em producao. ' +
      'Configure a variavel de ambiente com a URL da API.'
    );
  }

  // Em producao, exige HTTPS
  if (isProduction && envUrl && !envUrl.startsWith('https://')) {
    throw new Error(
      'VITE_API_BASE_URL deve usar HTTPS em producao. ' +
      `URL atual: ${envUrl}`
    );
  }

  // Fallback HTTP apenas em desenvolvimento
  return envUrl || 'http://localhost:5000/api';
}

/**
 * URL base da API.
 */
export const API_BASE_URL = getApiBaseUrl();
