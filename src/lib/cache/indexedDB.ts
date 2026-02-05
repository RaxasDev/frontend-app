import { openDB, type IDBPDatabase } from "idb";

/**
 * Nome do banco de dados IndexedDB.
 */
const DB_NAME = "base-customer-cache";

/**
 * Versao do banco de dados.
 */
const DB_VERSION = 1;

/**
 * Nome da store de cache.
 */
const CACHE_STORE = "cache";

/**
 * Interface para item do cache.
 */
interface CacheItem<T = unknown> {
  key: string;
  value: T;
  expiresAt: number;
  createdAt: number;
}

/**
 * Instancia do banco de dados.
 */
let dbInstance: IDBPDatabase | null = null;

/**
 * Obtem ou cria a instancia do banco de dados.
 * @returns Promise com a instancia do banco
 */
async function getDB(): Promise<IDBPDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Cria a store de cache se nao existir
      if (!db.objectStoreNames.contains(CACHE_STORE)) {
        const store = db.createObjectStore(CACHE_STORE, { keyPath: "key" });
        store.createIndex("expiresAt", "expiresAt");
      }
    },
  });

  return dbInstance;
}

/**
 * Salva um item no cache.
 * @param key - Chave do item
 * @param value - Valor a ser salvo
 * @param ttlMs - Tempo de vida em milissegundos
 */
export async function setCacheItem<T>(key: string, value: T, ttlMs: number): Promise<void> {
  try {
    const db = await getDB();
    const now = Date.now();

    const item: CacheItem<T> = {
      key,
      value,
      expiresAt: now + ttlMs,
      createdAt: now,
    };

    await db.put(CACHE_STORE, item);
  } catch (error) {
    console.error("[IndexedDB] Erro ao salvar cache:", error);
  }
}

/**
 * Obtem um item do cache.
 * @param key - Chave do item
 * @returns Valor do item ou undefined se expirado/inexistente
 */
export async function getCacheItem<T>(key: string): Promise<T | undefined> {
  try {
    const db = await getDB();
    const item = (await db.get(CACHE_STORE, key)) as CacheItem<T> | undefined;

    if (!item) {
      return undefined;
    }

    // Verifica se expirou
    if (Date.now() > item.expiresAt) {
      await removeCacheItem(key);
      return undefined;
    }

    return item.value;
  } catch (error) {
    console.error("[IndexedDB] Erro ao obter cache:", error);
    return undefined;
  }
}

/**
 * Remove um item do cache.
 * @param key - Chave do item
 */
export async function removeCacheItem(key: string): Promise<void> {
  try {
    const db = await getDB();
    await db.delete(CACHE_STORE, key);
  } catch (error) {
    console.error("[IndexedDB] Erro ao remover cache:", error);
  }
}

/**
 * Remove itens expirados do cache.
 */
export async function cleanExpiredItems(): Promise<void> {
  try {
    const db = await getDB();
    const now = Date.now();

    const tx = db.transaction(CACHE_STORE, "readwrite");
    const index = tx.store.index("expiresAt");

    // Itera pelos itens expirados
    let cursor = await index.openCursor(IDBKeyRange.upperBound(now));
    let deletedCount = 0;

    while (cursor) {
      await cursor.delete();
      deletedCount++;
      cursor = await cursor.continue();
    }

    await tx.done;

    if (deletedCount > 0) {
      console.debug(`[IndexedDB] ${deletedCount} itens expirados removidos`);
    }
  } catch (error) {
    console.error("[IndexedDB] Erro ao limpar cache expirado:", error);
  }
}

/**
 * Limpa todo o cache.
 */
export async function clearAllCache(): Promise<void> {
  try {
    const db = await getDB();
    await db.clear(CACHE_STORE);
    console.debug("[IndexedDB] Cache limpo");
  } catch (error) {
    console.error("[IndexedDB] Erro ao limpar cache:", error);
  }
}

/**
 * Invalida cache por prefixo de chave.
 * @param prefix - Prefixo das chaves a invalidar
 */
export async function invalidateByPrefix(prefix: string): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(CACHE_STORE, "readwrite");
    const store = tx.store;

    let cursor = await store.openCursor();
    let invalidatedCount = 0;

    while (cursor) {
      if (cursor.key.toString().startsWith(prefix)) {
        await cursor.delete();
        invalidatedCount++;
      }
      cursor = await cursor.continue();
    }

    await tx.done;

    if (invalidatedCount > 0) {
      console.debug(`[IndexedDB] ${invalidatedCount} itens invalidados com prefixo: ${prefix}`);
    }
  } catch (error) {
    console.error("[IndexedDB] Erro ao invalidar cache por prefixo:", error);
  }
}
