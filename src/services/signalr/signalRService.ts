import * as signalR from "@microsoft/signalr";
import { useAuthStore } from "@/stores";
import { authService } from "@/services/auth";
import { useNotificationStore } from "@/stores/notificationStore";
import type { Notification, UnreadNotificationCount } from "@/types/notification";

const SIGNALR_CLIENT_TYPE = "app";

/**
 * URL base para conexão SignalR.
 * Remove '/api' do final da URL base da API.
 */
const getSignalRBaseUrl = (): string => {
  const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
  return apiUrl.replace(/\/api$/, "");
};

/**
 * Eventos do SignalR Hub de notificações.
 */
export const SignalREvents = {
  /** Recebe uma nova notificação */
  RECEIVE_NOTIFICATION: "ReceiveNotification",
  /** Atualização da contagem de não lidas */
  UNREAD_COUNT_UPDATE: "UnreadCountUpdate",
  /** Notificação marcada como lida */
  NOTIFICATION_READ: "NotificationRead",
  /** Lookup table atualizada (paises, estados, etc.) */
  LOOKUP_TABLE_UPDATED: "LookupTableUpdated",
  /** Dados de tenant atualizados */
  TENANT_DATA_UPDATED: "TenantDataUpdated",
  /** Licenças do customer atualizadas (grant/revoke) */
  LICENSES_UPDATED: "LicensesUpdated",
} as const;

/**
 * Estado da conexão SignalR.
 */
export type SignalRConnectionState =
  | "Disconnected"
  | "Connecting"
  | "Connected"
  | "Disconnecting"
  | "Reconnecting";

/**
 * Callbacks para eventos de conexão.
 */
interface SignalRCallbacks {
  /** Chamado quando a conexão é estabelecida */
  onConnected?: () => void;
  /** Chamado quando a conexão é perdida */
  onDisconnected?: (error?: Error) => void;
  /** Chamado quando está reconectando */
  onReconnecting?: (error?: Error) => void;
  /** Chamado quando reconecta com sucesso */
  onReconnected?: (connectionId?: string) => void;
}

/**
 * Classe singleton para gerenciar a conexão SignalR.
 * A autenticação é feita via cookies HTTP-Only enviados automaticamente.
 */
class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private callbacks: SignalRCallbacks = {};
  private maxReconnectAttempts = 5;
  private isManualDisconnect = false;

  /**
   * Retorna o estado atual da conexão.
   * @returns Estado da conexão
   */
  getConnectionState(): SignalRConnectionState {
    if (!this.connection) {
      return "Disconnected";
    }

    switch (this.connection.state) {
      case signalR.HubConnectionState.Connected:
        return "Connected";
      case signalR.HubConnectionState.Connecting:
        return "Connecting";
      case signalR.HubConnectionState.Disconnected:
        return "Disconnected";
      case signalR.HubConnectionState.Disconnecting:
        return "Disconnecting";
      case signalR.HubConnectionState.Reconnecting:
        return "Reconnecting";
      default:
        return "Disconnected";
    }
  }

  /**
   * Verifica se está conectado.
   * @returns true se conectado
   */
  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }

  /**
   * Configura os callbacks de eventos de conexão.
   * @param callbacks - Callbacks para eventos
   */
  setCallbacks(callbacks: SignalRCallbacks): void {
    this.callbacks = callbacks;
  }

  /**
   * Inicia a conexão com o hub de notificações.
   * A autenticação é feita via cookies HTTP-Only enviados automaticamente.
   * @returns Promise que resolve quando conectado
   */
  async connect(): Promise<void> {
    // Se já está conectado ou conectando, não faz nada
    if (
      this.connection &&
      (this.connection.state === signalR.HubConnectionState.Connected ||
        this.connection.state === signalR.HubConnectionState.Connecting)
    ) {
      return;
    }

    // Verifica se o usuário está autenticado
    const { isAuthenticated } = useAuthStore.getState();
    if (!isAuthenticated) {
      return;
    }

    // Verifica se está na página de login (não deve conectar)
    if (window.location.pathname.includes("/login")) {
      return;
    }

    this.isManualDisconnect = false;
    const baseUrl = getSignalRBaseUrl();
    const hubUrl = `${baseUrl}/hubs/notifications?clientType=${SIGNALR_CLIENT_TYPE}`;

    // Cria a conexão com withCredentials para enviar cookies
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        withCredentials: true,
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: retryContext => {
          // Estratégia de backoff exponencial
          if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
            return null; // Para de tentar
          }
          return Math.min(1000 * Math.pow(2, retryContext.previousRetryCount), 30000);
        },
      })
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    // Configura handlers de eventos de conexão
    this.setupConnectionHandlers();

    // Configura handlers de eventos do hub
    this.setupHubHandlers();

    try {
      await this.connection.start();
      useNotificationStore.getState().setIsConnected(true);
      console.info("[SignalR] Conexão estabelecida com sucesso");
      this.callbacks.onConnected?.();
    } catch (error) {
      useNotificationStore.getState().setIsConnected(false);
      throw error;
    }
  }

  /**
   * Configura os handlers de eventos de conexão.
   */
  private setupConnectionHandlers(): void {
    if (!this.connection) return;

    this.connection.onclose(error => {
      useNotificationStore.getState().setIsConnected(false);

      if (!this.isManualDisconnect) {
        this.callbacks.onDisconnected?.(error);
      }
    });

    this.connection.onreconnecting(error => {
      useNotificationStore.getState().setIsConnected(false);
      this.callbacks.onReconnecting?.(error);
    });

    this.connection.onreconnected(connectionId => {
      console.info("[SignalR] Reconectado:", connectionId);
      useNotificationStore.getState().setIsConnected(true);
      this.callbacks.onReconnected?.(connectionId);
    });
  }

  /**
   * Configura os handlers de eventos do hub de notificações.
   */
  private setupHubHandlers(): void {
    if (!this.connection) return;

    // Handler para nova notificação
    this.connection.on(SignalREvents.RECEIVE_NOTIFICATION, (notification: Notification) => {
      console.debug("[SignalR] Nova notificação recebida:", notification.id);
      useNotificationStore.getState().addNotification(notification);
    });

    // Handler para atualização de contagem de não lidas
    this.connection.on(SignalREvents.UNREAD_COUNT_UPDATE, (count: UnreadNotificationCount) => {
      console.debug("[SignalR] Contagem atualizada:", count);
      useNotificationStore.getState().setUnreadCount(count);
    });

    // Handler para notificação marcada como lida
    this.connection.on(SignalREvents.NOTIFICATION_READ, (notificationId: string) => {
      console.debug("[SignalR] Notificação lida:", notificationId);
      useNotificationStore.getState().markAsRead(notificationId);
    });

    // Handler para atualização de licenças do customer
    this.connection.on(SignalREvents.LICENSES_UPDATED, async (data: { activeLicenses: number[] }) => {
      console.debug("[SignalR] Licenças atualizadas:", data.activeLicenses);
      useAuthStore.getState().updateUser({ activeLicenses: data.activeLicenses });
      // Faz refresh silencioso para atualizar permissoes junto com as licencas
      try {
        const { selectedTenantId } = useAuthStore.getState();
        const response = await authService.refreshToken({
          tenantId: selectedTenantId ?? undefined,
        });
        useAuthStore.getState().updateAuth({
          expiresIn: response.expiresIn,
          user: response.user,
          tenants: response.tenants,
        });
        console.debug("[SignalR] Permissoes atualizadas via refresh silencioso");
      } catch (error) {
        console.warn("[SignalR] Falha no refresh silencioso de permissoes:", error);
      }
    });
  }

  /**
   * Desconecta do hub de notificações.
   * @returns Promise que resolve quando desconectado
   */
  async disconnect(): Promise<void> {
    if (!this.connection) return;

    this.isManualDisconnect = true;

    try {
      await this.connection.stop();
      console.info("[SignalR] Desconectado com sucesso");
    } catch {
    } finally {
      useNotificationStore.getState().setIsConnected(false);
      this.connection = null;
    }
  }

  /**
   * Reconecta ao hub de notificações.
   * @returns Promise que resolve quando reconectado
   */
  async reconnect(): Promise<void> {
    await this.disconnect();
    await this.connect();
  }

  /**
   * Retorna a conexao atual.
   * @returns Conexao SignalR ou null
   */
  getConnection(): signalR.HubConnection | null {
    return this.connection;
  }

  /**
   * Registra um handler para um evento.
   * @param event - Nome do evento
   * @param callback - Funcao de callback
   */
  on<T = unknown>(event: string, callback: (data: T) => void): void {
    if (this.connection) {
      this.connection.on(event, callback);
    }
  }

  /**
   * Remove um handler de um evento.
   * @param event - Nome do evento
   * @param callback - Funcao de callback
   */
  off<T = unknown>(event: string, callback: (data: T) => void): void {
    if (this.connection) {
      this.connection.off(event, callback);
    }
  }
}

/**
 * Instância singleton do serviço SignalR.
 */
export const signalRService = new SignalRService();
