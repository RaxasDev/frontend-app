import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { licensesService } from '@/services/licenses';
import { useAuthStore } from '@/stores';

/**
 * Hook para buscar e manter atualizado o estado de licenças do customer.
 * Faz fetch via API na montagem e atualiza o auth store com dados frescos.
 * @returns Licenças ativas e estado de loading
 */
export function useMyLicenses(): { activeLicenses: number[]; isLoading: boolean } {
  const user = useAuthStore(state => state.user);
  const updateUser = useAuthStore(state => state.updateUser);
  const isCustomer = !!user?.customerId;

  const { data, isLoading } = useQuery({
    queryKey: ['my-licenses', user?.id],
    queryFn: licensesService.getMyLicenses,
    enabled: isCustomer && !!user?.id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    if (data) {
      updateUser({ activeLicenses: data });
    }
  }, [data, updateUser]);

  return {
    activeLicenses: user?.activeLicenses ?? [],
    isLoading,
  };
}
