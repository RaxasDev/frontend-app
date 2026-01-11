import { useCallback, useEffect, useRef } from 'react';
import { useNotificationStore, NOTIFICATION_PAGE_SIZE } from '@/stores';
import { useAuthStore } from '@/stores';
import { notificationsService } from '@/services/notifications';
import { signalRService } from '@/services/signalr';
import { useToast } from '@/hooks';
import type { NotificationSearchParams, Notification, UnreadNotificationCount } from '@/types/notification';

/**
 * Opções de configuração do hook.
 */
interface UseNotificationsOptions {
  /** Se deve conectar automaticamente ao SignalR (padrão: true) */
  autoConnect?: boolean;
  /** Se deve carregar notificações automaticamente (padrão: true) */
  autoLoad?: boolean;
  /** Se deve mostrar toast para novas notificações (padrão: true) */
  showNewNotificationToast?: boolean;
}

/**
 * Retorno do hook useNotifications.
 */
interface UseNotificationsReturn {
  /** Lista de notificações */
  notifications: Notification[];
  /** Contagem de não lidas */
  unreadCount: UnreadNotificationCount;
  /** Se está carregando */
  isLoading: boolean;
  /** Se o painel está aberto */
  isPanelOpen: boolean;
  /** Se está conectado ao SignalR */
  isConnected: boolean;
  /** Se há mais notificações para carregar */
  hasMore: boolean;
  /** Abre/fecha o painel */
  togglePanel: () => void;
  /** Define se o painel está aberto */
  setPanelOpen: (isOpen: boolean) => void;
  /** Carrega notificações (primeira página) */
  loadNotifications: (params?: NotificationSearchParams) => Promise<void>;
  /** Carrega mais notificações (próxima página) */
  loadMore: () => Promise<void>;
  /** Atualiza notificações e contagem */
  refresh: () => Promise<void>;
  /** Marca uma notificação como lida */
  markAsRead: (id: string) => Promise<void>;
  /** Marca todas como lidas */
  markAllAsRead: () => Promise<void>;
  /** Remove uma notificação */
  removeNotification: (id: string) => Promise<void>;
  /** Conecta ao SignalR */
  connect: () => Promise<void>;
  /** Desconecta do SignalR */
  disconnect: () => Promise<void>;
}

/**
 * Hook para gerenciamento de notificações.
 * Integra SignalR para tempo real e API REST para operações.
 * @param options - Opções de configuração
 * @returns Objeto com estado e ações de notificações
 */
export function useNotifications(options: UseNotificationsOptions = {}): UseNotificationsReturn {
  const {
    autoConnect = true,
    autoLoad = true,
    showNewNotificationToast = true,
  } = options;

  const toast = useToast();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasInitialized = useRef(false);
  const previousUnreadCount = useRef<number | null>(null);

  // Selectors do store
  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const isLoading = useNotificationStore((s) => s.isLoading);
  const isPanelOpen = useNotificationStore((s) => s.isPanelOpen);
  const isConnected = useNotificationStore((s) => s.isConnected);
  const hasMore = useNotificationStore((s) => s.hasMore);
  const currentPage = useNotificationStore((s) => s.currentPage);

  // Actions do store
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const appendNotifications = useNotificationStore((s) => s.appendNotifications);
  const setUnreadCount = useNotificationStore((s) => s.setUnreadCount);
  const setIsLoading = useNotificationStore((s) => s.setIsLoading);
  const togglePanel = useNotificationStore((s) => s.togglePanel);
  const setPanelOpen = useNotificationStore((s) => s.setPanelOpen);
  const markAsReadStore = useNotificationStore((s) => s.markAsRead);
  const markAllAsReadStore = useNotificationStore((s) => s.markAllAsRead);
  const removeNotificationStore = useNotificationStore((s) => s.removeNotification);
  const nextPage = useNotificationStore((s) => s.nextPage);
  const resetPagination = useNotificationStore((s) => s.resetPagination);
  const clearNotifications = useNotificationStore((s) => s.clearNotifications);

  /**
   * Carrega notificações da API.
   */
  const loadNotifications = useCallback(
    async (params?: NotificationSearchParams): Promise<void> => {
      try {
        setIsLoading(true);
        resetPagination();

        const result = await notificationsService.getNotifications({
          pageNumber: 1,
          pageSize: NOTIFICATION_PAGE_SIZE,
          ...params,
        });

        const hasNextPage = result.pageNumber < result.totalPages;
        setNotifications(result.data, hasNextPage);
      } catch (error) {
        console.error('[useNotifications] Erro ao carregar notificações:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [setIsLoading, resetPagination, setNotifications]
  );

  /**
   * Carrega mais notificações (próxima página).
   */
  const loadMore = useCallback(async (): Promise<void> => {
    if (isLoading || !hasMore) return;

    try {
      setIsLoading(true);
      nextPage();

      const result = await notificationsService.getNotifications({
        pageNumber: currentPage + 1,
        pageSize: NOTIFICATION_PAGE_SIZE,
      });

      const hasNextPage = result.pageNumber < result.totalPages;
      appendNotifications(result.data, hasNextPage);
    } catch (error) {
      console.error('[useNotifications] Erro ao carregar mais notificações:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, currentPage, setIsLoading, nextPage, appendNotifications]);

  /**
   * Carrega a contagem de não lidas.
   */
  const loadUnreadCount = useCallback(async (): Promise<void> => {
    try {
      const count = await notificationsService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('[useNotifications] Erro ao carregar contagem:', error);
    }
  }, [setUnreadCount]);

  /**
   * Atualiza notificações e contagem.
   */
  const refresh = useCallback(async (): Promise<void> => {
    await Promise.all([loadNotifications(), loadUnreadCount()]);
  }, [loadNotifications, loadUnreadCount]);

  /**
   * Marca uma notificação como lida.
   */
  const markAsRead = useCallback(
    async (id: string): Promise<void> => {
      try {
        await notificationsService.markAsRead(id);
        markAsReadStore(id);
      } catch (error) {
        console.error('[useNotifications] Erro ao marcar como lida:', error);
        throw error;
      }
    },
    [markAsReadStore]
  );

  /**
   * Marca todas as notificações como lidas.
   */
  const markAllAsRead = useCallback(async (): Promise<void> => {
    try {
      await notificationsService.markAllAsRead();
      markAllAsReadStore();
    } catch (error) {
      console.error('[useNotifications] Erro ao marcar todas como lidas:', error);
      throw error;
    }
  }, [markAllAsReadStore]);

  /**
   * Remove uma notificação.
   */
  const removeNotification = useCallback(
    async (id: string): Promise<void> => {
      try {
        await notificationsService.deleteNotification(id);
        removeNotificationStore(id);
      } catch (error) {
        console.error('[useNotifications] Erro ao remover notificação:', error);
        throw error;
      }
    },
    [removeNotificationStore]
  );

  /**
   * Conecta ao SignalR.
   */
  const connect = useCallback(async (): Promise<void> => {
    try {
      await signalRService.connect();
    } catch (error) {
      console.error('[useNotifications] Erro ao conectar SignalR:', error);
    }
  }, []);

  /**
   * Desconecta do SignalR.
   */
  const disconnect = useCallback(async (): Promise<void> => {
    await signalRService.disconnect();
  }, []);

  // Efeito para mostrar toast quando há nova notificação
  useEffect(() => {
    if (!showNewNotificationToast) return;

    // Ignora a primeira renderização
    if (previousUnreadCount.current === null) {
      previousUnreadCount.current = unreadCount.totalUnread;
      return;
    }

    // Se aumentou a contagem, mostra toast
    if (unreadCount.totalUnread > previousUnreadCount.current) {
      const newCount = unreadCount.totalUnread - previousUnreadCount.current;
      toast.info({
        title: 'Nova notificação',
        description:
          newCount === 1
            ? 'Você tem uma nova notificação'
            : `Você tem ${newCount} novas notificações`,
      });
    }

    previousUnreadCount.current = unreadCount.totalUnread;
  }, [unreadCount.totalUnread, showNewNotificationToast, toast]);

  // Efeito para inicialização automática
  useEffect(() => {
    // Não inicializa se não estiver autenticado ou se estiver na página de login
    const isOnLoginPage = window.location.pathname.includes('/login');
    if (!isAuthenticated || hasInitialized.current || isOnLoginPage) return;

    hasInitialized.current = true;

    const initialize = async () => {
      if (autoLoad) {
        await refresh();
      }

      if (autoConnect) {
        await connect();
      }
    };

    initialize();

    // Cleanup ao desmontar
    return () => {
      if (autoConnect) {
        disconnect();
      }
    };
  }, [isAuthenticated, autoLoad, autoConnect, refresh, connect, disconnect]);

  // Efeito para limpar quando deslogar
  useEffect(() => {
    if (!isAuthenticated && hasInitialized.current) {
      hasInitialized.current = false;
      clearNotifications();
      disconnect();
    }
  }, [isAuthenticated, clearNotifications, disconnect]);

  return {
    notifications,
    unreadCount,
    isLoading,
    isPanelOpen,
    isConnected,
    hasMore,
    togglePanel,
    setPanelOpen,
    loadNotifications,
    loadMore,
    refresh,
    markAsRead,
    markAllAsRead,
    removeNotification,
    connect,
    disconnect,
  };
}
