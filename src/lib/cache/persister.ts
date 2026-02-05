import type { PersistedClient, Persister } from "@tanstack/react-query-persist-client";
import { setCacheItem, getCacheItem, removeCacheItem } from "./indexedDB";

/**
 * Chave para armazenar o estado do cliente React Query.
 */
const QUERY_CLIENT_KEY = "react-query-client";

/**
 * TTL padrao para persistencia (7 dias).
 */
const DEFAULT_TTL = 7 * 24 * 60 * 60 * 1000;

/**
 * Lista de prefixos de queries que devem ser persistidas.
 * Apenas dados imutaveis/referencia sao persistidos.
 */
const PERSISTABLE_PREFIXES = ["countries", "states", "cities"];

/**
 * Verifica se uma query deve ser persistida.
 * @param queryKey - Chave da query
 * @returns true se deve ser persistida
 */
function shouldPersistQuery(queryKey: readonly unknown[]): boolean {
  const prefix = queryKey[0];
  if (typeof prefix !== "string") {
    return false;
  }
  return PERSISTABLE_PREFIXES.includes(prefix);
}

/**
 * Filtra o estado do cliente para persistir apenas queries relevantes.
 * @param client - Estado completo do cliente
 * @returns Estado filtrado
 */
function filterClientForPersistence(client: PersistedClient): PersistedClient {
  return {
    ...client,
    clientState: {
      ...client.clientState,
      queries: client.clientState.queries.filter(query => shouldPersistQuery(query.queryKey)),
      mutations: [], // Nao persiste mutations
    },
  };
}

/**
 * Cria um persister para IndexedDB.
 * Persiste apenas queries de dados imutaveis/referencia.
 * @returns Persister para uso com PersistQueryClientProvider
 */
export function createIndexedDBPersister(): Persister {
  return {
    /**
     * Persiste o estado do cliente no IndexedDB.
     */
    persistClient: async (client: PersistedClient) => {
      try {
        const filteredClient = filterClientForPersistence(client);

        // So persiste se houver queries relevantes
        if (filteredClient.clientState.queries.length === 0) {
          return;
        }

        await setCacheItem(QUERY_CLIENT_KEY, filteredClient, DEFAULT_TTL);
        console.debug(
          `[Persister] ${filteredClient.clientState.queries.length} queries persistidas`
        );
      } catch (error) {
        console.error("[Persister] Erro ao persistir cliente:", error);
      }
    },

    /**
     * Restaura o estado do cliente do IndexedDB.
     */
    restoreClient: async (): Promise<PersistedClient | undefined> => {
      try {
        const client = await getCacheItem<PersistedClient>(QUERY_CLIENT_KEY);

        if (client) {
          console.debug(`[Persister] ${client.clientState.queries.length} queries restauradas`);
        }

        return client;
      } catch (error) {
        console.error("[Persister] Erro ao restaurar cliente:", error);
        return undefined;
      }
    },

    /**
     * Remove o estado persistido do IndexedDB.
     */
    removeClient: async () => {
      try {
        await removeCacheItem(QUERY_CLIENT_KEY);
        console.debug("[Persister] Cliente removido");
      } catch (error) {
        console.error("[Persister] Erro ao remover cliente:", error);
      }
    },
  };
}

/**
 * Instancia singleton do persister.
 */
let persisterInstance: Persister | null = null;

/**
 * Obtem a instancia do persister IndexedDB.
 * @returns Persister para uso com PersistQueryClientProvider
 */
export function getIndexedDBPersister(): Persister {
  if (!persisterInstance) {
    persisterInstance = createIndexedDBPersister();
  }
  return persisterInstance;
}
