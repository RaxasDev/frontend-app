/**
 * Interface para o objeto de erro interno.
 */
export interface ApiErrorDetails {
  /** Código do erro para identificação programática */
  code: string;
  /** Mensagem de erro legível */
  message: string;
  /** Detalhes adicionais do erro (ex: validação de campos) */
  details?: Record<string, string[]>;
}

/**
 * Interface para resposta de erro da API.
 * O backend retorna erros no formato: { error: { code, message, details? } }
 */
export interface ApiError {
  /** Objeto de erro aninhado */
  error?: ApiErrorDetails;
  /** Código do erro (formato alternativo) */
  code?: string;
  /** Mensagem de erro (formato alternativo) */
  message?: string;
  /** Detalhes adicionais do erro (formato alternativo) */
  details?: Record<string, string[]>;
}
