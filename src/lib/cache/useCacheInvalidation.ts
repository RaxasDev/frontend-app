import { useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "./queryConfig";
import { invalidateByPrefix } from "./indexedDB";

/**
 * Tipos de eventos de cache recebidos via SignalR.
 */
export type CacheEventType =
  | "LookupTableUpdated"
  | "TenantDataUpdated"
  | "PermissionsUpdated"
  | "ReceiveNotification"
  | "UnreadCountUpdate"
  | "NotificationRead";

/**
 * Payload do evento LookupTableUpdated.
 */
export interface LookupTableUpdatedPayload {
  tableType: string;
  action: "created" | "updated" | "deleted";
  entityId?: string;
}

/**
 * Payload do evento TenantDataUpdated.
 */
export interface TenantDataUpdatedPayload {
  tenantId: string;
  dataType: string;
  action: "created" | "updated" | "deleted";
  entityId?: string;
}

/**
 * Mapeamento de tableType para query keys.
 */
const LOOKUP_TABLE_QUERY_KEYS: Record<string, readonly string[]> = {
  countries: QUERY_KEYS.countries.all,
  states: QUERY_KEYS.states.all,
  cities: QUERY_KEYS.cities.all,
};

/**
 * Mapeamento de dataType para query keys de tenant.
 */
const TENANT_DATA_QUERY_KEYS: Record<string, readonly string[]> = {
  documents: QUERY_KEYS.documents.all,
  notifications: QUERY_KEYS.notifications.all,
};

/**
 * Hook para invalidacao de cache baseada em eventos SignalR.
 * Deve ser usado no componente raiz da aplicacao.
 */
export function useCacheInvalidation() {
  const queryClient = useQueryClient();

  /**
   * Invalida cache de lookup table.
   */
  const invalidateLookupTable = useCallback(
    async (payload: LookupTableUpdatedPayload) => {
      const queryKey = LOOKUP_TABLE_QUERY_KEYS[payload.tableType];

      if (queryKey) {
        // Invalida no TanStack Query
        await queryClient.invalidateQueries({ queryKey });

        // Invalida no IndexedDB
        await invalidateByPrefix(payload.tableType);

        console.debug(`[Cache] Lookup invalidada: ${payload.tableType} (${payload.action})`);
      }
    },
    [queryClient]
  );

  /**
   * Invalida cache de dados de tenant.
   */
  const invalidateTenantData = useCallback(
    async (payload: TenantDataUpdatedPayload) => {
      const queryKey = TENANT_DATA_QUERY_KEYS[payload.dataType];

      if (queryKey) {
        // Invalida no TanStack Query
        await queryClient.invalidateQueries({ queryKey });

        console.debug(
          `[Cache] Tenant data invalidada: ${payload.dataType} (${payload.action}) - Tenant: ${payload.tenantId}`
        );
      }
    },
    [queryClient]
  );

  /**
   * Invalida cache de notificacoes.
   */
  const invalidateNotifications = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.all });
    console.debug("[Cache] Notificacoes invalidadas");
  }, [queryClient]);

  /**
   * Atualiza contagem de notificacoes nao lidas.
   */
  const updateUnreadCount = useCallback(
    (count: { totalUnread: number; highPriorityUnread: number; urgentUnread: number }) => {
      queryClient.setQueryData(QUERY_KEYS.notifications.unreadCount(), count);
      console.debug("[Cache] Contagem de nao lidas atualizada:", count.totalUnread);
    },
    [queryClient]
  );

  /**
   * Marca notificacao como lida no cache.
   */
  const markNotificationRead = useCallback(
    (notificationId: string) => {
      // Invalida lista de notificacoes
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.all });
      console.debug("[Cache] Notificacao marcada como lida:", notificationId);
    },
    [queryClient]
  );

  /**
   * Invalida cache de documentos.
   */
  const invalidateDocuments = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents.all });
    console.debug("[Cache] Documentos invalidados");
  }, [queryClient]);

  return {
    invalidateLookupTable,
    invalidateTenantData,
    invalidateNotifications,
    updateUnreadCount,
    markNotificationRead,
    invalidateDocuments,
  };
}

/**
 * Interface para conexao SignalR generica.
 */
interface SignalRConnection {
  on: <T = unknown>(event: string, callback: (data: T) => void) => void;
  off: <T = unknown>(event: string, callback: (data: T) => void) => void;
}

/**
 * Hook para registrar handlers de invalidacao no SignalR.
 * @param connection - Conexao SignalR (HubConnection)
 */
export function useSignalRCacheHandlers(connection: SignalRConnection | null) {
  const {
    invalidateLookupTable,
    invalidateTenantData,
    invalidateNotifications,
    updateUnreadCount,
    markNotificationRead,
  } = useCacheInvalidation();

  useEffect(() => {
    if (!connection) return;

    // Handler para LookupTableUpdated
    const handleLookupTableUpdated = (payload: LookupTableUpdatedPayload) => {
      invalidateLookupTable(payload);
    };

    // Handler para TenantDataUpdated
    const handleTenantDataUpdated = (payload: TenantDataUpdatedPayload) => {
      invalidateTenantData(payload);
    };

    // Handler para ReceiveNotification
    const handleReceiveNotification = () => {
      invalidateNotifications();
    };

    // Handler para UnreadCountUpdate
    const handleUnreadCountUpdate = (count: {
      totalUnread: number;
      highPriorityUnread: number;
      urgentUnread: number;
    }) => {
      updateUnreadCount(count);
    };

    // Handler para NotificationRead
    const handleNotificationRead = (notificationId: string) => {
      markNotificationRead(notificationId);
    };

    // Registra handlers
    connection.on<LookupTableUpdatedPayload>("LookupTableUpdated", handleLookupTableUpdated);
    connection.on<TenantDataUpdatedPayload>("TenantDataUpdated", handleTenantDataUpdated);
    connection.on("ReceiveNotification", handleReceiveNotification);
    connection.on<{ totalUnread: number; highPriorityUnread: number; urgentUnread: number }>(
      "UnreadCountUpdate",
      handleUnreadCountUpdate
    );
    connection.on<string>("NotificationRead", handleNotificationRead);

    // Cleanup
    return () => {
      connection.off<LookupTableUpdatedPayload>("LookupTableUpdated", handleLookupTableUpdated);
      connection.off<TenantDataUpdatedPayload>("TenantDataUpdated", handleTenantDataUpdated);
      connection.off("ReceiveNotification", handleReceiveNotification);
      connection.off<{ totalUnread: number; highPriorityUnread: number; urgentUnread: number }>(
        "UnreadCountUpdate",
        handleUnreadCountUpdate
      );
      connection.off<string>("NotificationRead", handleNotificationRead);
    };
  }, [
    connection,
    invalidateLookupTable,
    invalidateTenantData,
    invalidateNotifications,
    updateUnreadCount,
    markNotificationRead,
  ]);
}
