import * as React from 'react';
import { Bell, Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/utils';
import { NotificationList } from './NotificationList';
import { useNotifications } from '@/hooks';
import type { Notification } from '@/types/notification';

/**
 * Props do componente NotificationBell.
 */
export interface NotificationBellProps {
  /** Callback ao clicar em uma notificação */
  onNotificationClick?: (notification: Notification) => void;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Componente de sino de notificações com dropdown.
 * Exibe badge com contagem e painel de notificações.
 * @param props - Propriedades do componente
 * @returns Componente React do sino de notificações
 */
export const NotificationBell: React.FC<NotificationBellProps> = ({
  onNotificationClick,
  className,
}) => {
  const {
    notifications,
    unreadCount,
    isLoading,
    isPanelOpen,
    isConnected,
    hasMore,
    togglePanel,
    setPanelOpen,
    loadMore,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotifications();

  const containerRef = React.useRef<HTMLDivElement>(null);

  /**
   * Fecha o painel ao clicar fora.
   */
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setPanelOpen(false);
      }
    };

    if (isPanelOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPanelOpen, setPanelOpen]);

  /**
   * Fecha o painel ao pressionar Escape.
   */
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && isPanelOpen) {
        setPanelOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isPanelOpen, setPanelOpen]);

  /**
   * Handler de clique em notificação.
   */
  const handleNotificationClick = (notification: Notification): void => {
    onNotificationClick?.(notification);
    // Navegar para a referência se existir
    if (notification.referenceId && notification.referenceType) {
      // Implementar navegação baseada no tipo
      console.info('[NotificationBell] Navegar para:', {
        type: notification.referenceType,
        id: notification.referenceId,
      });
    }
  };

  /**
   * Formata a contagem de não lidas para exibição.
   */
  const formatBadgeCount = (count: number): string => {
    if (count > 99) return '99+';
    return count.toString();
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* Botão do sino */}
      <button
        type="button"
        onClick={togglePanel}
        className={cn(
          'header-icon-button relative',
          isPanelOpen && 'bg-accent/10'
        )}
        aria-label={`Notificações${unreadCount.totalUnread > 0 ? ` (${unreadCount.totalUnread} não lidas)` : ''}`}
        aria-expanded={isPanelOpen}
        aria-haspopup="true"
      >
        <Bell className="w-5 h-5" />

        {/* Badge de contagem de notificações não lidas */}
        {unreadCount.totalUnread > 0 && (
          <span
            className={cn(
              'absolute -top-1 -right-1 min-w-[18px] h-[18px]',
              'flex items-center justify-center',
              'text-[10px] font-bold text-white rounded-full',
              'px-1',
              unreadCount.urgentUnread > 0
                ? 'bg-red-500 animate-pulse'
                : unreadCount.highPriorityUnread > 0
                  ? 'bg-orange-500'
                  : 'bg-primary'
            )}
          >
            {formatBadgeCount(unreadCount.totalUnread)}
          </span>
        )}
      </button>

      {/* Painel de notificações */}
      {isPanelOpen && (
        <div
          className={cn(
            'absolute right-0 top-full mt-2 z-50',
            'w-80 sm:w-96',
            'bg-background border border-border rounded-lg shadow-lg',
            'animate-in fade-in-0 zoom-in-95 slide-in-from-top-2',
            'duration-200'
          )}
        >
          {/* Status da conexão */}
          <div
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-xs border-b border-border',
              isConnected
                ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
                : 'text-gray-500 bg-gray-50 dark:bg-gray-800/50'
            )}
          >
            {isConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span>Conectado</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>Desconectado - Reconectando...</span>
              </>
            )}
          </div>

          {/* Lista de notificações */}
          <NotificationList
            notifications={notifications}
            isLoading={isLoading}
            hasMore={hasMore}
            onNotificationClick={handleNotificationClick}
            onMarkAsRead={markAsRead}
            onMarkAllAsRead={markAllAsRead}
            onRemove={removeNotification}
            onLoadMore={loadMore}
            maxHeight="350px"
          />
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
