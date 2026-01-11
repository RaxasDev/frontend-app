import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import customerLimitService from '@/services/customerLimit/customerLimitService';
import { UserType } from '@/types';
import type { CustomerLimit } from '@/types/tenant/CustomerLimit';

/**
 * Hook para verificar o limite de customers do tenant atual.
 * Retorna informações sobre o limite e se deve mostrar o alerta.
 * 
 * IMPORTANTE: O alerta é exibido APENAS para usuários Owner (proprietários).
 * Developers NUNCA veem o alerta de limite, mesmo que tenham tenant selecionado.
 */
export const useCustomerLimitCheck = () => {
  const { user } = useAuthStore();
  const [limitData, setLimitData] = useState<CustomerLimit | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [shouldShowAlert, setShouldShowAlert] = useState(false);

  useEffect(() => {
    /**
     * Verifica o limite de customers do tenant.
     * Só executa para usuários Owner (proprietários).
     */
    const checkLimit = async () => {
      // IMPORTANTE: Modal de limite é APENAS para Owner (proprietário)
      // Developer NUNCA deve ver o alerta de limite
      const isOwner = user?.userType === UserType.Owner;
      
      if (!user || !isOwner) {
        setIsLoading(false);
        setShouldShowAlert(false);
        return;
      }

      try {
        const data = await customerLimitService.getCustomerLimit();
        setLimitData(data);

        // Mostra alerta se estiver próximo do limite (>= 80%) ou limite atingido
        setShouldShowAlert(data.isNearLimit || data.isLimitReached);
      } catch (error) {
        console.error('Erro ao verificar limite de customers:', error);
        setShouldShowAlert(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkLimit();
  }, [user]);

  return {
    limitData,
    isLoading,
    shouldShowAlert,
  };
};
