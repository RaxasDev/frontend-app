export { LOGIN_ROUTE } from './loginRoute';
export { HOME_ROUTE } from './homeRoute';
export { NOT_FOUND_ROUTE } from './notFoundRoute';
export { DOCUMENTS_ROUTE } from './documentsRoute';
export { NFE_ROUTE } from './nfeRoute';

// Re-importa para criar objeto de compatibilidade
import { LOGIN_ROUTE } from './loginRoute';
import { HOME_ROUTE } from './homeRoute';
import { NOT_FOUND_ROUTE } from './notFoundRoute';
import { DOCUMENTS_ROUTE } from './documentsRoute';
import { NFE_ROUTE } from './nfeRoute';

/**
 * Objeto de rotas da aplicação (Portal do Cliente).
 */
export const ROUTES = {
  LOGIN: LOGIN_ROUTE,
  HOME: HOME_ROUTE,
  NOT_FOUND: NOT_FOUND_ROUTE,
  DOCUMENTS: DOCUMENTS_ROUTE,
  NFE: NFE_ROUTE,
} as const;
