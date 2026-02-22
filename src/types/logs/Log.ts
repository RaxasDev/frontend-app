/**
 * Enum que define os tipos de log disponíveis no sistema.
 */
export enum LogType {
  /** Log de erro - indica uma falha ou exceção no sistema. */
  Error = 1,
  /** Log de aviso - indica uma situação que pode causar problemas. */
  Warning = 2,
  /** Log informativo - registra informações gerais do sistema. */
  Info = 3,
  /** Log de debug - informações detalhadas para desenvolvimento. */
  Debug = 4,
}

/**
 * Interface para log retornado pela API.
 */
export interface Log {
  /** Identificador único do log */
  id: string;
  /** Tipo do log (Erro, Aviso, Info, Debug) */
  type: LogType;
  /** Mensagem do log */
  message: string;
  /** Stack trace (aplicável para logs de erro) */
  stackTrace: string | null;
  /** Caminho da requisição que gerou o log */
  path: string | null;
  /** Identificador de rastreamento da requisição */
  traceId: string | null;
  /** Tipo da exceção que foi lançada (aplicável para logs de erro) */
  exceptionType: string | null;
  /** Data de criação do log */
  created: string;
}

/**
 * Parâmetros para busca de logs.
 */
export interface GetLogsParams {
  /** Número da página (1-based) */
  pageNumber?: number;
  /** Tamanho da página */
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  /** Filtro por tipo de log */
  type?: LogType;
  /** Termo de busca */
  search?: string;
  /** Data inicial do filtro */
  startDate?: string;
  /** Data final do filtro */
  endDate?: string;
}
