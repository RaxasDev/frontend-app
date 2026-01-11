import { useCallback, useState } from 'react';

/**
 * Tipo para variantes de toast.
 */
type ToastVariant = 'default' | 'success' | 'destructive';

/**
 * Interface para dados do toast.
 */
interface Toast {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

/**
 * Interface para opções ao criar um toast.
 */
interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

/**
 * Hook para gerenciar toasts/notificações na aplicação.
 * @returns Objeto com lista de toasts e função para criar novos
 */
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  /**
   * Cria um novo toast.
   */
  const toast = useCallback(
    ({ title, description, variant = 'default', duration = 5000 }: ToastOptions) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: Toast = { id, title, description, variant };

      setToasts((prev) => [...prev, newToast]);

      // Remove automaticamente após a duração
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);

      return id;
    },
    []
  );

  /**
   * Remove um toast específico.
   */
  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, toast, dismiss };
}
