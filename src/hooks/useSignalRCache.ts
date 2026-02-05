import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { signalRService, SignalREvents } from "@/services/signalr";
import { QUERY_KEYS } from "@/lib/cache";
import { invalidateByPrefix } from "@/lib/cache/indexedDB";
import type { LookupTableUpdatedPayload, TenantDataUpdatedPayload } from "@/lib/cache";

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
 * Hook para integrar SignalR com invalidacao de cache do TanStack Query.
 * Registra handlers para eventos de cache do backend.
 */
export function useSignalRCache(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    /**
     * Handler para evento de lookup table atualizada.
     */
    const handleLookupTableUpdated = async (payload: LookupTableUpdatedPayload) => {
      const queryKey = LOOKUP_TABLE_QUERY_KEYS[payload.tableType];

      if (queryKey) {
        // Invalida no TanStack Query
        await queryClient.invalidateQueries({ queryKey });

        // Invalida no IndexedDB
        await invalidateByPrefix(payload.tableType);

        console.debug(
          `[SignalR Cache] Lookup invalidada: ${payload.tableType} (${payload.action})`
        );
      }
    };

    /**
     * Handler para evento de dados de tenant atualizados.
     */
    const handleTenantDataUpdated = async (payload: TenantDataUpdatedPayload) => {
      const queryKey = TENANT_DATA_QUERY_KEYS[payload.dataType];

      if (queryKey) {
        await queryClient.invalidateQueries({ queryKey });

        console.debug(
          `[SignalR Cache] Tenant data invalidada: ${payload.dataType} (${payload.action})`
        );
      }
    };

    // Registra handlers
    signalRService.on<LookupTableUpdatedPayload>(
      SignalREvents.LOOKUP_TABLE_UPDATED,
      handleLookupTableUpdated
    );
    signalRService.on<TenantDataUpdatedPayload>(
      SignalREvents.TENANT_DATA_UPDATED,
      handleTenantDataUpdated
    );

    // Cleanup
    return () => {
      signalRService.off<LookupTableUpdatedPayload>(
        SignalREvents.LOOKUP_TABLE_UPDATED,
        handleLookupTableUpdated
      );
      signalRService.off<TenantDataUpdatedPayload>(
        SignalREvents.TENANT_DATA_UPDATED,
        handleTenantDataUpdated
      );
    };
  }, [queryClient]);
}
