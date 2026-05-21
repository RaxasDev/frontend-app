/**
 * Tipos relacionados aos fluxos de recuperação e redefinição de senha.
 */

/**
 * Payload para solicitar o link de redefinição de senha.
 */
export interface RequestPasswordResetRequest {
  email: string;
}

/**
 * Resposta genérica do endpoint de solicitação de reset.
 * Retorna 200 mesmo quando o e-mail não está cadastrado (por segurança).
 */
export interface RequestPasswordResetResponse {
  message: string;
}

/**
 * Payload para redefinir a senha usando o token recebido por e-mail.
 */
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Resposta do endpoint de redefinição de senha.
 */
export interface ResetPasswordResponse {
  message: string;
}

/**
 * Formato de erro de validação retornado pelo backend (400).
 * As chaves de `errors` chegam em PascalCase (`Email`, `NewPassword`, `ConfirmPassword`).
 */
export interface ValidationErrorResponse {
  code: 'VALIDATION_ERROR';
  message: string;
  errors: Record<string, string[]>;
  traceId?: string;
}

/**
 * Formato específico retornado quando o token é inválido/expirado.
 * Estrutura aninhada `error.code` diferente do `VALIDATION_ERROR`.
 */
export interface InvalidTokenErrorResponse {
  error: {
    code: 'INVALID_TOKEN';
    message: string;
  };
}
