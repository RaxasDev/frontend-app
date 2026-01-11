export { AUTH_STORAGE_KEY } from './authStorageKey';
export { USER_DATA_KEY } from './userDataKey';

/**
 * Nota: ACCESS_TOKEN_KEY e REFRESH_TOKEN_KEY foram removidos.
 * Tokens são gerenciados via cookies HTTP-Only no servidor,
 * não são mais armazenados no localStorage do cliente.
 */
