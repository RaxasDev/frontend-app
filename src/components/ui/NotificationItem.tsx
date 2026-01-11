import * as React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Bell, User, Key, Users, FileText, AlertTriangle, Check, Trash2 } from 'lucide-react';
import { cn } from '@/utils';
import {
  type Notification,
  NotificationType,
  NotificationPriority,
  NotificationPriorityColors,
} from '@/types/notification';

/**
 * Props do componente NotificationItem.
 */
export interface NotificationItemProps {
  /** Dados da notificação */
  notification: Notification;
  /** Callback ao clicar na notificação */
  onClick?: (notification: Notification) => void;
  /** Callback ao marcar como lida */
  onMarkAsRead?: (id: string) => void;
  /** Callback ao remover */
  onRemove?: (id: string) => void;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Retorna o ícone apropriado para o tipo de notificação.
 * @param type - Tipo da notificação
 * @returns Componente de ícone
 */
const getNotificationIcon = (type: NotificationType): React.ReactNode => {
  const iconClass = 'w-5 h-5';

  switch (type) {
    case NotificationType.UserCreated:
    case NotificationType.Welcome:
      return <User className={iconClass} />;
    case NotificationType.PasswordReset:
    case NotificationType.PasswordChanged:
    case NotificationType.AccountLocked:
      return <Key className={iconClass} />;
    case NotificationType.CustomerCreated:
    case NotificationType.CustomerAssigned:
      return <Users className={iconClass} />;
    case NotificationType.TaxSent:
    case NotificationType.TaxDueReminder:
      return <FileText className={iconClass} />;
    case NotificationType.CustomerLimitWarning:
    case NotificationType.CustomerLimitReached:
      return <AlertTriangle className={iconClass} />;
    default:
      return <Bell className={iconClass} />;
  }
};

/**
 * Retorna a cor de fundo do ícone baseada na prioridade.
 * @param priority - Prioridade da notificação
 * @returns Classes CSS para o fundo
 */
const getIconBackgroundColor = (priority: NotificationPriority): string => {
  switch (priority) {
    case NotificationPriority.Urgent:
      return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
    case NotificationPriority.High:
      return 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400';
    case NotificationPriority.Normal:
      return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
    case NotificationPriority.Low:
    default:
      return 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400';
  }
};

/**
 * Formata a data relativa da notificação.
 * @param dateString - Data em formato ISO
 * @returns String formatada (ex: "há 5 minutos")
 */
const formatRelativeTime = (dateString: string): string => {
  try {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: ptBR,
    });
  } catch {
    return '';
  }
};

/**
 * Componente que renderiza um item de notificação.
 * @param props - Propriedades do componente
 * @returns Componente React do item de notificação
 */
export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onClick,
  onMarkAsRead,
  onRemove,
  className,
}) => {
  /**
   * Handler de clique na notificação.
   */
  const handleClick = (): void => {
    onClick?.(notification);
    if (!notification.isRead) {
      onMarkAsRead?.(notification.id);
    }
  };

  /**
   * Handler para marcar como lida.
   */
  const handleMarkAsRead = (e: React.MouseEvent): void => {
    e.stopPropagation();
    onMarkAsRead?.(notification.id);
  };

  /**
   * Handler para remover.
   */
  const handleRemove = (e: React.MouseEvent): void => {
    e.stopPropagation();
    onRemove?.(notification.id);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      className={cn(
        'flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors',
        'hover:bg-accent/5',
        !notification.isRead && 'bg-accent/5 dark:bg-accent/10',
        className
      )}
    >
      {/* Ícone */}
      <div
        className={cn(
          'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center',
          getIconBackgroundColor(notification.priority)
        )}
      >
        {getNotificationIcon(notification.type)}
      </div>

      {/* Conteúdo */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              'text-sm font-medium truncate',
              !notification.isRead
                ? 'text-foreground'
                : 'text-muted-foreground'
            )}
          >
            {notification.title}
          </p>

          {/* Indicador de não lida */}
          {!notification.isRead && (
            <span className="flex-shrink-0 w-2 h-2 mt-1.5 rounded-full bg-primary" />
          )}
        </div>

        <p
          className={cn(
            'text-sm mt-0.5 line-clamp-2',
            !notification.isRead
              ? 'text-muted-foreground'
              : 'text-muted-foreground/70'
          )}
        >
          {notification.message}
        </p>

        <div className="flex items-center justify-between mt-2">
          <span
            className={cn(
              'text-xs',
              NotificationPriorityColors[notification.priority]
            )}
          >
            {formatRelativeTime(notification.createdAt)}
          </span>

          {/* Ações */}
          <div className="flex items-center gap-1">
            {!notification.isRead && onMarkAsRead && (
              <button
                type="button"
                onClick={handleMarkAsRead}
                className="p-1 rounded hover:bg-accent/10 text-muted-foreground hover:text-foreground transition-colors"
                title="Marcar como lida"
              >
                <Check className="w-4 h-4" />
              </button>
            )}

            {onRemove && (
              <button
                type="button"
                onClick={handleRemove}
                className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                title="Remover notificação"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationItem;
