import { apiClient } from '@/services/api';
import type {
  Notification,
  UnreadNotificationCount,
  NotificationSearchParams,
} from '@/types/notification';
import type { PagedResult } from '@/types/api';

/**
 * Endpoints da API de notificações.
 */
const NOTIFICATIONS_ENDPOINTS = {
  BASE: '/Notifications',
  UNREAD_COUNT: '/Notifications/unread-count',
  READ_ALL: '/Notifications/read-all',
} as const;

/**
 * Serviço de notificações.
 * Gerencia consulta, leitura e exclusão de notificações do usuário.
 */
export const notificationsService = {
  /**
   * Lista notificações do usuário com paginação e filtros.
   * @param params - Parâmetros de busca e paginação
   * @returns Resultado paginado com notificações
   */
  async getNotifications(params?: NotificationSearchParams): Promise<PagedResult<Notification>> {
    const response = await apiClient.get<PagedResult<Notification>>(NOTIFICATIONS_ENDPOINTS.BASE, {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 20,
        unreadOnly: params?.unreadOnly,
        type: params?.type,
        priority: params?.priority,
      },
    });
    return response.data;
  },

  /**
   * Obtém uma notificação por ID.
   * @param id - ID da notificação
   * @returns Dados completos da notificação
   */
  async getNotificationById(id: string): Promise<Notification> {
    const response = await apiClient.get<Notification>(`${NOTIFICATIONS_ENDPOINTS.BASE}/${id}`);
    return response.data;
  },

  /**
   * Obtém a contagem de notificações não lidas.
   * @returns Contagem de não lidas por prioridade
   */
  async getUnreadCount(): Promise<UnreadNotificationCount> {
    const response = await apiClient.get<UnreadNotificationCount>(
      NOTIFICATIONS_ENDPOINTS.UNREAD_COUNT
    );
    return response.data;
  },

  /**
   * Marca uma notificação como lida.
   * @param id - ID da notificação
   */
  async markAsRead(id: string): Promise<void> {
    await apiClient.patch(`${NOTIFICATIONS_ENDPOINTS.BASE}/${id}/read`, undefined, {
      ...( { silentSuccess: true } as unknown as Record<string, unknown> ),
    });
  },

  /**
   * Marca todas as notificações do usuário como lidas.
   */
  async markAllAsRead(): Promise<void> {
    await apiClient.post(NOTIFICATIONS_ENDPOINTS.READ_ALL);
  },

  /**
   * Deleta uma notificação.
   * @param id - ID da notificação a ser deletada
   */
  async deleteNotification(id: string): Promise<void> {
    await apiClient.delete(`${NOTIFICATIONS_ENDPOINTS.BASE}/${id}`);
  },
};
