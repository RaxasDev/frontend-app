/// <reference types="vite/client" />

/**
 * Declaração de tipos para variáveis de ambiente do Vite.
 */
interface ImportMetaEnv {
  /** URL base da API do backend */
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
