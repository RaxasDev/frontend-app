export { APP_NAME } from './appName';
export { APP_VERSION } from './appVersion';
export { API_BASE_URL } from './apiBaseUrl';

// Re-importa para criar objeto de compatibilidade
import { APP_NAME } from './appName';
import { APP_VERSION } from './appVersion';
import { API_BASE_URL } from './apiBaseUrl';

/**
 * Objeto de configuração da aplicação.
 * Fornece compatibilidade com código legado.
 */
export const APP_CONFIG = {
  APP_NAME,
  APP_VERSION,
  API_BASE_URL,
} as const;
