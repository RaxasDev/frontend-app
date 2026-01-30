/**
 * Tipo base para erros de formulario.
 * Mapeia campos para mensagens de erro opcionais.
 */
export type FormErrors<T> = {
  [K in keyof T]?: string;
};

/**
 * Estado de validacao de formulario.
 */
export interface FormValidationState {
  /** Se o formulario e valido */
  isValid: boolean;
  /** Se o formulario foi tocado */
  isDirty: boolean;
  /** Se o formulario esta sendo submetido */
  isSubmitting: boolean;
}

/**
 * Resultado de validacao de campo.
 */
export interface FieldValidationResult {
  /** Se o campo e valido */
  isValid: boolean;
  /** Mensagem de erro (se invalido) */
  error?: string;
}
