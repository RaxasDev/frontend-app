/**
 * Re-exportacao dos modulos de cache.
 */

export {
  setCacheItem,
  getCacheItem,
  removeCacheItem,
  cleanExpiredItems,
  clearAllCache,
  invalidateByPrefix,
} from "./indexedDB";

export {
  IMMUTABLE_QUERY_CONFIG,
  REFERENCE_QUERY_CONFIG,
  TENANT_QUERY_CONFIG,
  REALTIME_QUERY_CONFIG,
  SEARCH_SELECT_QUERY_CONFIG,
  DYNAMIC_QUERY_CONFIG,
  QUERY_KEYS,
  type QueryKeys,
} from "./queryConfig";

export { createIndexedDBPersister, getIndexedDBPersister } from "./persister";

export {
  useCacheInvalidation,
  useSignalRCacheHandlers,
  type CacheEventType,
  type LookupTableUpdatedPayload,
  type TenantDataUpdatedPayload,
} from "./useCacheInvalidation";
