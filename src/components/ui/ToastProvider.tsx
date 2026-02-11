import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Toast, type ToastVariant } from './Toast';

/**
 * Interface para os dados de um toast na fila.
 */
interface ToastData {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration?: number;
}

/**
 * Interface para as opções ao criar um toast.
 */
export interface ToastOptions {
  title: string;
  description?: string;
  duration?: number;
}

/**
 * Interface do contexto de toast.
 */
interface ToastContextType {
  /** Exibe um toast de sucesso */
  success: (options: ToastOptions) => string;
  /** Exibe um toast de erro */
  error: (options: ToastOptions) => string;
  /** Exibe um toast de aviso */
  warning: (options: ToastOptions) => string;
  /** Exibe um toast informativo */
  info: (options: ToastOptions) => string;
  /** Remove um toast específico */
  dismiss: (id: string) => void;
  /** Remove todos os toasts */
  dismissAll: () => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

/**
 * Gera um ID único para o toast.
 * @returns ID único em formato string
 */
const generateId = (): string => {
  return `toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

/**
 * Props do ToastProvider.
 */
interface ToastProviderProps {
  children: ReactNode;
  /** Número máximo de toasts visíveis simultaneamente */
  maxToasts?: number;
}

/**
 * Provider que gerencia o sistema de notificações toast.
 * Deve envolver toda a aplicação para funcionar corretamente.
 * @param props - Propriedades do provider
 * @returns Provider React com o sistema de toasts
 */
export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  maxToasts = 5,
}) => {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  /**
   * Adiciona um novo toast à fila.
   * @param variant - Tipo de variante do toast
   * @param options - Opções de configuração do toast
   * @returns ID do toast criado
   */
  const addToast = useCallback(
    (variant: ToastVariant, options: ToastOptions): string => {
      const id = generateId();
      const newToast: ToastData = {
        id,
        variant,
        title: options.title,
        description: options.description,
        duration: options.duration,
      };

      setToasts((prev) => {
        const updated = [...prev, newToast];
        // Limita o número máximo de toasts
        if (updated.length > maxToasts) {
          return updated.slice(-maxToasts);
        }
        return updated;
      });

      return id;
    },
    [maxToasts]
  );

  /**
   * Remove um toast específico da fila.
   * @param id - ID do toast a ser removido
   */
  const dismiss = useCallback((id: string): void => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  /**
   * Remove todos os toasts da fila.
   */
  const dismissAll = useCallback((): void => {
    setToasts([]);
  }, []);

  const success = useCallback(
    (options: ToastOptions) => addToast('success', options),
    [addToast]
  );

  const error = useCallback(
    (options: ToastOptions) => addToast('error', options),
    [addToast]
  );

  const warning = useCallback(
    (options: ToastOptions) => addToast('warning', options),
    [addToast]
  );

  const info = useCallback(
    (options: ToastOptions) => addToast('info', options),
    [addToast]
  );

  const contextValue = useMemo<ToastContextType>(() => ({
    success,
    error,
    warning,
    info,
    dismiss,
    dismissAll,
  }), [success, error, warning, info, dismiss, dismissAll]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="toast-wrapper" aria-label="Notificações">
            {toasts.map((toast) => (
              <Toast
                key={toast.id}
                id={toast.id}
                title={toast.title}
                description={toast.description}
                variant={toast.variant}
                duration={toast.duration}
                onClose={dismiss}
              />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
};

/**
 * Hook para acessar o sistema de toasts.
 * Deve ser usado dentro de um ToastProvider.
 * @returns Funções para criar e gerenciar toasts
 * @throws Error se usado fora do ToastProvider
 */
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast deve ser usado dentro de um ToastProvider');
  }

  return context;
};

/**
 * Instância global para uso fora de componentes React.
 * Útil para interceptadores HTTP.
 */
let globalToast: ToastContextType | null = null;

/**
 * Define a instância global de toast.
 * @param toastInstance - Instância do contexto de toast
 */
export const setGlobalToast = (toastInstance: ToastContextType): void => {
  globalToast = toastInstance;
};

/**
 * Obtém a instância global de toast.
 * @returns Instância de toast ou null se não configurada
 */
export const getGlobalToast = (): ToastContextType | null => {
  return globalToast;
};

export default ToastProvider;
