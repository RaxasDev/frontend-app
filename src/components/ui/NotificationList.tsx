import * as React from 'react';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { cn } from '@/utils';
import { NotificationItem } from './NotificationItem';
import type { Notification } from '@/types/notification';

/**
 * Props do componente NotificationList.
 */
export interface NotificationListProps {
  /** Lista de notificações */
  notifications: Notification[];
  /** Se está carregando */
  isLoading?: boolean;
  /** Se há mais notificações para carregar */
  hasMore?: boolean;
  /** Callback ao clicar em uma notificação */
  onNotificationClick?: (notification: Notification) => void;
  /** Callback ao marcar uma notificação como lida */
  onMarkAsRead?: (id: string) => void;
  /** Callback ao marcar todas como lidas */
  onMarkAllAsRead?: () => void;
  /** Callback ao remover uma notificação */
  onRemove?: (id: string) => void;
  /** Callback ao carregar mais notificações */
  onLoadMore?: () => void;
  /** Altura máxima do container */
  maxHeight?: string;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Componente que renderiza uma lista de notificações.
 * Suporta scroll infinito e ações em lote.
 * @param props - Propriedades do componente
 * @returns Componente React da lista de notificações
 */
export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  isLoading = false,
  hasMore = false,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onRemove,
  onLoadMore,
  maxHeight = '400px',
  className,
}) => {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  /**
   * Verifica se há notificações não lidas.
   */
  const hasUnread = React.useMemo(
    () => notifications.some((n) => !n.isRead),
    [notifications]
  );

  /**
   * Handler de scroll para carregar mais.
   */
  const handleScroll = React.useCallback((): void => {
    if (!scrollContainerRef.current || isLoading || !hasMore || !onLoadMore) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollThreshold = 50;

    if (scrollHeight - scrollTop - clientHeight < scrollThreshold) {
      onLoadMore();
    }
  }, [isLoading, hasMore, onLoadMore]);

  // Adiciona listener de scroll
  React.useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <div className={cn('flex flex-col', className)}>
      {/* Header com ações */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Notificações</h3>

        {hasUnread && onMarkAllAsRead && (
          <button
            type="button"
            onClick={onMarkAllAsRead}
            className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Marcar todas como lidas</span>
          </button>
        )}
      </div>

      {/* Lista de notificações */}
      <div
        ref={scrollContainerRef}
        className="overflow-y-auto"
        style={{ maxHeight }}
      >
        {notifications.length === 0 && !isLoading ? (
          // Estado vazio
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Bell className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">Nenhuma notificação</p>
          </div>
        ) : (
          // Lista
          <div className="divide-y divide-border/50">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onClick={onNotificationClick}
                onMarkAsRead={onMarkAsRead}
                onRemove={onRemove}
              />
            ))}
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          </div>
        )}

        {/* Fim da lista */}
        {!isLoading && !hasMore && notifications.length > 0 && (
          <div className="py-3 text-center text-xs text-muted-foreground">
            Fim das notificações
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationList;
