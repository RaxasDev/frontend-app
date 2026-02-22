/**
 * Tipos e interfaces relacionados ao sistema de notificações.
 * Espelham os DTOs e enums do backend .NET.
 */

/**
 * Tipos de notificação disponíveis no sistema.
 * Corresponde a NotificationTypeEnum do backend.
 */
export enum NotificationType {
  /** Notificação genérica do sistema */
  System = 0,
  /** Novo usuário criado */
  UserCreated = 1,
  /** Reset de senha solicitado */
  PasswordReset = 2,
  /** Senha alterada com sucesso */
  PasswordChanged = 3,
  /** Novo cliente criado */
  CustomerCreated = 4,
  /** Usuário atribuído como responsável de cliente */
  CustomerAssigned = 5,
  /** Documento fiscal enviado */
  TaxSent = 6,
  /** Lembrete de vencimento fiscal */
  TaxDueReminder = 7,
  /** Aviso de limite de clientes próximo */
  CustomerLimitWarning = 8,
  /** Limite de clientes atingido */
  CustomerLimitReached = 9,
  /** Conta bloqueada por tentativas de login */
  AccountLocked = 10,
  /** Boas-vindas para novos usuários */
  Welcome = 11,
  /** Responsável alterado para um cliente */
  ResponsibleChanged = 12,
}

/**
 * Canais de entrega de notificação.
 * Corresponde a NotificationChannelEnum do backend (flags).
 */
export enum NotificationChannel {
  /** Nenhum canal */
  None = 0,
  /** Notificação in-app (SignalR) */
  App = 1,
  /** Email */
  Email = 2,
  /** WhatsApp */
  WhatsApp = 4,
  /** SMS (uso futuro) */
  Sms = 8,
  /** Push (uso futuro) */
  Push = 16,
}

/**
 * Níveis de prioridade da notificação.
 * Corresponde a NotificationPriorityEnum do backend.
 */
export enum NotificationPriority {
  /** Baixa prioridade */
  Low = 0,
  /** Prioridade normal */
  Normal = 1,
  /** Alta prioridade */
  High = 2,
  /** Urgente - requer atenção imediata */
  Urgent = 3,
}

/**
 * Status de entrega da notificação.
 * Corresponde a NotificationDeliveryStatusEnum do backend.
 */
export enum NotificationDeliveryStatus {
  /** Pendente - ainda não enviada */
  Pending = 0,
  /** Agendada para envio futuro */
  Scheduled = 1,
  /** Em processamento */
  Processing = 2,
  /** Enviada com sucesso */
  Sent = 3,
  /** Falha no envio */
  Failed = 4,
  /** Cancelada */
  Cancelled = 5,
  /** Reenviada após falha */
  Retried = 6,
}

/**
 * Registro de entrega de notificação por canal.
 * Corresponde a NotificationDeliveryDto do backend.
 */
export interface NotificationDelivery {
  /** Identificador do registro de entrega */
  id: string;
  /** Canal de entrega */
  channel: NotificationChannel;
  /** Nome do canal para exibição */
  channelName: string;
  /** Status da entrega */
  status: NotificationDeliveryStatus;
  /** Nome do status para exibição */
  statusName: string;
  /** Data/hora agendada para entrega */
  scheduledFor: string | null;
  /** Data/hora em que foi enviada */
  sentAt: string | null;
  /** Número de tentativas de reenvio */
  retryCount: number;
  /** Última mensagem de erro */
  lastError: string | null;
  /** Se pode ser reenviada */
  canRetry: boolean;
}

/**
 * Notificação do sistema.
 * Corresponde a NotificationDto do backend.
 */
export interface Notification {
  /** Identificador único da notificação */
  id: string;
  /** Identificador do tenant */
  tenantId: string;
  /** Identificador do usuário destinatário */
  userId: string;
  /** Tipo da notificação */
  type: NotificationType;
  /** Nome do tipo para exibição */
  typeName: string;
  /** Título da notificação */
  title: string;
  /** Mensagem da notificação */
  message: string;
  /** Canais de entrega (flags) */
  channels: NotificationChannel;
  /** Prioridade */
  priority: NotificationPriority;
  /** Dados adicionais em JSON */
  payload: string | null;
  /** ID da entidade relacionada */
  referenceId: string | null;
  /** Tipo da entidade relacionada */
  referenceType: string | null;
  /** Se foi lida */
  isRead: boolean;
  /** Data/hora em que foi lida */
  readAt: string | null;
  /** Data/hora de criação */
  createdAt: string;
  /** Registros de entrega */
  deliveries: NotificationDelivery[];
}

/**
 * Contagem de notificações não lidas.
 * Corresponde a UnreadNotificationCountDto do backend.
 */
export interface UnreadNotificationCount {
  /** Total de não lidas */
  totalUnread: number;
  /** Não lidas com alta prioridade */
  highPriorityUnread: number;
  /** Não lidas urgentes */
  urgentUnread: number;
}

/**
 * Parâmetros para busca de notificações.
 */
export interface NotificationSearchParams {
  /** Número da página (1-based) */
  pageNumber?: number;
  /** Tamanho da página */
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  /** Filtrar apenas não lidas */
  unreadOnly?: boolean;
  /** Filtrar por tipo */
  type?: NotificationType;
  /** Filtrar por prioridade */
  priority?: NotificationPriority;
}

/**
 * Labels para tipos de notificação (português).
 */
export const NotificationTypeLabels: Record<NotificationType, string> = {
  [NotificationType.System]: 'Sistema',
  [NotificationType.UserCreated]: 'Usuário Criado',
  [NotificationType.PasswordReset]: 'Reset de Senha',
  [NotificationType.PasswordChanged]: 'Senha Alterada',
  [NotificationType.CustomerCreated]: 'Cliente Criado',
  [NotificationType.CustomerAssigned]: 'Cliente Atribuído',
  [NotificationType.TaxSent]: 'Fiscal Enviado',
  [NotificationType.TaxDueReminder]: 'Lembrete Fiscal',
  [NotificationType.CustomerLimitWarning]: 'Aviso de Limite',
  [NotificationType.CustomerLimitReached]: 'Limite Atingido',
  [NotificationType.AccountLocked]: 'Conta Bloqueada',
  [NotificationType.Welcome]: 'Boas-vindas',
  [NotificationType.ResponsibleChanged]: 'Responsável Alterado',
};

/**
 * Labels para prioridades de notificação (português).
 */
export const NotificationPriorityLabels: Record<NotificationPriority, string> = {
  [NotificationPriority.Low]: 'Baixa',
  [NotificationPriority.Normal]: 'Normal',
  [NotificationPriority.High]: 'Alta',
  [NotificationPriority.Urgent]: 'Urgente',
};

/**
 * Cores CSS para prioridades de notificação.
 */
export const NotificationPriorityColors: Record<NotificationPriority, string> = {
  [NotificationPriority.Low]: 'text-gray-500',
  [NotificationPriority.Normal]: 'text-blue-500',
  [NotificationPriority.High]: 'text-orange-500',
  [NotificationPriority.Urgent]: 'text-red-500',
};
