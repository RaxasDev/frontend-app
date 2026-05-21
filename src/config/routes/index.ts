export { LOGIN_ROUTE } from './loginRoute';
export { HOME_ROUTE } from './homeRoute';
export { NOT_FOUND_ROUTE } from './notFoundRoute';
export { DOCUMENTS_ROUTE } from './documentsRoute';
export { NFE_ROUTE } from './nfeRoute';
export { CERTIFICATE_ROUTE } from './certificateRoute';
export { PRODUCTS_ROUTE } from './productsRoute';
export { PROFILE_ROUTE } from './profileRoute';
export { FEEDBACK_ROUTE } from './feedbackRoute';
export { BUG_REPORT_ROUTE } from './bugReportRoute';
export { MODULE_NOT_AVAILABLE_ROUTE } from './moduleNotAvailableRoute';
export { FORGOT_PASSWORD_ROUTE } from './forgotPasswordRoute';
export { RESET_PASSWORD_ROUTE } from './resetPasswordRoute';

// Re-importa para criar objeto de compatibilidade
import { LOGIN_ROUTE } from './loginRoute';
import { HOME_ROUTE } from './homeRoute';
import { NOT_FOUND_ROUTE } from './notFoundRoute';
import { DOCUMENTS_ROUTE } from './documentsRoute';
import { NFE_ROUTE } from './nfeRoute';
import { CERTIFICATE_ROUTE } from './certificateRoute';
import { PRODUCTS_ROUTE } from './productsRoute';
import { PROFILE_ROUTE } from './profileRoute';
import { FEEDBACK_ROUTE } from './feedbackRoute';
import { BUG_REPORT_ROUTE } from './bugReportRoute';
import { MODULE_NOT_AVAILABLE_ROUTE } from './moduleNotAvailableRoute';
import { FORGOT_PASSWORD_ROUTE } from './forgotPasswordRoute';
import { RESET_PASSWORD_ROUTE } from './resetPasswordRoute';

/**
 * Objeto de rotas da aplicação (Portal do Cliente).
 */
export const ROUTES = {
  LOGIN: LOGIN_ROUTE,
  HOME: HOME_ROUTE,
  NOT_FOUND: NOT_FOUND_ROUTE,
  DOCUMENTS: DOCUMENTS_ROUTE,
  NFE: NFE_ROUTE,
  CERTIFICATE: CERTIFICATE_ROUTE,
  PRODUCTS: PRODUCTS_ROUTE,
  PROFILE: PROFILE_ROUTE,
  FEEDBACK: FEEDBACK_ROUTE,
  BUG_REPORT: BUG_REPORT_ROUTE,
  MODULE_NOT_AVAILABLE: MODULE_NOT_AVAILABLE_ROUTE,
  FORGOT_PASSWORD: FORGOT_PASSWORD_ROUTE,
  RESET_PASSWORD: RESET_PASSWORD_ROUTE,
} as const;
