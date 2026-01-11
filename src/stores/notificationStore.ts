import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification, UnreadNotificationCount } from '@/types/notification';

/**
 * Interface para o estado de notificações.
 */
interface NotificationState {
  /** Lista de notificações carregadas */
  notifications: Notification[];
  /** Contagem de notificações não lidas */
  unreadCount: UnreadNotificationCount;
  /** Indica se está carregando notificações */
  isLoading: boolean;
  /** Indica se o painel de notificações está aberto */
  isPanelOpen: boolean;
  /** Indica se a conexão SignalR está ativa */
  isConnected: boolean;
  /** Última vez que as notificações foram atualizadas */
  lastUpdatedAt: number | null;
  /** Indica se há mais notificações para carregar */
  hasMore: boolean;
  /** Página atual para paginação */
  currentPage: number;
}

/**
 * Interface para as ações do store de notificações.
 */
interface NotificationActions {
  /**
   * Define a lista de notificações (substitui a lista atual).
   * @param notifications - Lista de notificações
   * @param hasMore - Se há mais notificações para carregar
   */
  setNotifications: (notifications: Notification[], hasMore: boolean) => void;

  /**
   * Adiciona mais notificações à lista (para paginação).
   * @param notifications - Lista de notificações adicionais
   * @param hasMore - Se há mais notificações para carregar
   */
  appendNotifications: (notifications: Notification[], hasMore: boolean) => void;

  /**
   * Adiciona uma nova notificação no início da lista.
   * Usada quando uma notificação é recebida via SignalR.
   * @param notification - Nova notificação
   */
  addNotification: (notification: Notification) => void;

  /**
   * Marca uma notificação como lida.
   * @param notificationId - ID da notificação
   */
  markAsRead: (notificationId: string) => void;

  /**
   * Marca todas as notificações como lidas.
   */
  markAllAsRead: () => void;

  /**
   * Remove uma notificação da lista.
   * @param notificationId - ID da notificação
   */
  removeNotification: (notificationId: string) => void;

  /**
   * Atualiza a contagem de não lidas.
   * @param count - Nova contagem
   */
  setUnreadCount: (count: UnreadNotificationCount) => void;

  /**
   * Define o estado de carregamento.
   * @param isLoading - Estado de carregamento
   */
  setIsLoading: (isLoading: boolean) => void;

  /**
   * Abre ou fecha o painel de notificações.
   * @param isOpen - Estado do painel
   */
  setPanelOpen: (isOpen: boolean) => void;

  /**
   * Alterna o estado do painel de notificações.
   */
  togglePanel: () => void;

  /**
   * Define o estado de conexão SignalR.
   * @param isConnected - Estado da conexão
   */
  setIsConnected: (isConnected: boolean) => void;

  /**
   * Incrementa a página atual para paginação.
   */
  nextPage: () => void;

  /**
   * Reseta o estado de paginação.
   */
  resetPagination: () => void;

  /**
   * Limpa todas as notificações e reseta o estado.
   */
  clearNotifications: () => void;

  /**
   * Decrementa a contagem de não lidas.
   * Usado quando uma notificação é marcada como lida.
   * @param priority - Prioridade da notificação lida
   */
  decrementUnreadCount: (priority: number) => void;

  /**
   * Incrementa a contagem de não lidas.
   * Usado quando uma nova notificação é recebida.
   * @param priority - Prioridade da nova notificação
   */
  incrementUnreadCount: (priority: number) => void;
}

/**
 * Estado inicial do store de notificações.
 */
const initialState: NotificationState = {
  notifications: [],
  unreadCount: {
    totalUnread: 0,
    highPriorityUnread: 0,
    urgentUnread: 0,
  },
  isLoading: false,
  isPanelOpen: false,
  isConnected: false,
  lastUpdatedAt: null,
  hasMore: true,
  currentPage: 1,
};

/** Tamanho da página para paginação */
const PAGE_SIZE = 20;

/**
 * Store Zustand para gerenciamento de notificações.
 * Persiste apenas dados essenciais no localStorage.
 */
export const useNotificationStore = create<NotificationState & NotificationActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setNotifications: (notifications, hasMore) => {
        set({
          notifications,
          hasMore,
          lastUpdatedAt: Date.now(),
          currentPage: 1,
        });
      },

      appendNotifications: (notifications, hasMore) => {
        const state = get();
        // Evita duplicatas
        const existingIds = new Set(state.notifications.map(n => n.id));
        const newNotifications = notifications.filter(n => !existingIds.has(n.id));

        set({
          notifications: [...state.notifications, ...newNotifications],
          hasMore,
          lastUpdatedAt: Date.now(),
        });
      },

      addNotification: notification => {
        const state = get();
        // Verifica se já existe
        if (state.notifications.some(n => n.id === notification.id)) {
          return;
        }

        set({
          notifications: [notification, ...state.notifications],
          lastUpdatedAt: Date.now(),
        });

        // Incrementa contagem de não lidas se não foi lida
        if (!notification.isRead) {
          get().incrementUnreadCount(notification.priority);
        }
      },

      markAsRead: notificationId => {
        const state = get();
        const notification = state.notifications.find(n => n.id === notificationId);

        if (!notification || notification.isRead) {
          return;
        }

        set({
          notifications: state.notifications.map(n =>
            n.id === notificationId
              ? { ...n, isRead: true, readAt: new Date().toISOString() }
              : n
          ),
        });

        // Decrementa contagem de não lidas
        get().decrementUnreadCount(notification.priority);
      },

      markAllAsRead: () => {
        const state = get();
        set({
          notifications: state.notifications.map(n =>
            n.isRead ? n : { ...n, isRead: true, readAt: new Date().toISOString() }
          ),
          unreadCount: {
            totalUnread: 0,
            highPriorityUnread: 0,
            urgentUnread: 0,
          },
        });
      },

      removeNotification: notificationId => {
        const state = get();
        const notification = state.notifications.find(n => n.id === notificationId);

        set({
          notifications: state.notifications.filter(n => n.id !== notificationId),
        });

        // Se não foi lida, decrementa contagem
        if (notification && !notification.isRead) {
          get().decrementUnreadCount(notification.priority);
        }
      },

      setUnreadCount: count => {
        set({ unreadCount: count });
      },

      setIsLoading: isLoading => {
        set({ isLoading });
      },

      setPanelOpen: isOpen => {
        set({ isPanelOpen: isOpen });
      },

      togglePanel: () => {
        set(state => ({ isPanelOpen: !state.isPanelOpen }));
      },

      setIsConnected: isConnected => {
        set({ isConnected });
      },

      nextPage: () => {
        set(state => ({ currentPage: state.currentPage + 1 }));
      },

      resetPagination: () => {
        set({ currentPage: 1, hasMore: true });
      },

      clearNotifications: () => {
        set(initialState);
      },

      decrementUnreadCount: priority => {
        set(state => {
          const newCount = { ...state.unreadCount };
          newCount.totalUnread = Math.max(0, newCount.totalUnread - 1);

          // Priority: 2 = High, 3 = Urgent
          if (priority === 2) {
            newCount.highPriorityUnread = Math.max(0, newCount.highPriorityUnread - 1);
          } else if (priority === 3) {
            newCount.urgentUnread = Math.max(0, newCount.urgentUnread - 1);
          }

          return { unreadCount: newCount };
        });
      },

      incrementUnreadCount: priority => {
        set(state => {
          const newCount = { ...state.unreadCount };
          newCount.totalUnread += 1;

          // Priority: 2 = High, 3 = Urgent
          if (priority === 2) {
            newCount.highPriorityUnread += 1;
          } else if (priority === 3) {
            newCount.urgentUnread += 1;
          }

          return { unreadCount: newCount };
        });
      },
    }),
    {
      name: 'notification-storage',
      partialize: state => ({
        // Persiste apenas dados essenciais
        lastUpdatedAt: state.lastUpdatedAt,
      }),
    }
  )
);

export { PAGE_SIZE as NOTIFICATION_PAGE_SIZE };
