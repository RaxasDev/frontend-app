import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@/utils';

/**
 * Tipos de variantes disponíveis para o toast.
 */
export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

/**
 * Interface para as propriedades do componente Toast.
 */
export interface ToastProps {
  /** Identificador único do toast */
  id: string;
  /** Título principal do toast */
  title: string;
  /** Descrição opcional adicional */
  description?: string;
  /** Variante visual do toast */
  variant: ToastVariant;
  /** Duração em milissegundos antes de fechar automaticamente */
  duration?: number;
  /** Callback executado ao fechar o toast */
  onClose: (id: string) => void;
}

/**
 * Configuração de estilos e ícones por variante.
 */
const variantConfig: Record<
  ToastVariant,
  {
    icon: React.ReactNode;
    containerClass: string;
    iconClass: string;
  }
> = {
  success: {
    icon: <CheckCircle className="w-5 h-5" />,
    containerClass: 'toast-success',
    iconClass: 'text-emerald-400',
  },
  error: {
    icon: <XCircle className="w-5 h-5" />,
    containerClass: 'toast-error',
    iconClass: 'text-rose-400',
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5" />,
    containerClass: 'toast-warning',
    iconClass: 'text-amber-400',
  },
  info: {
    icon: <Info className="w-5 h-5" />,
    containerClass: 'toast-info',
    iconClass: 'text-sky-400',
  },
};

/**
 * Componente de notificação toast individual.
 * Exibe mensagens com ícones e cores suaves baseadas na variante.
 * @param props - Propriedades do toast
 * @returns Componente React do toast
 */
export const Toast: React.FC<ToastProps> = ({
  id,
  title,
  description,
  variant,
  duration = 5000,
  onClose,
}) => {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);
  const config = variantConfig[variant];

  /**
   * Inicia a animação de saída e fecha o toast.
   */
  const handleClose = (): void => {
    setIsExiting(true);
    setTimeout(() => onClose(id), 300);
  };

  useEffect(() => {
    const startTime = Date.now();
    const endTime = startTime + duration;

    const progressInterval = setInterval(() => {
      const now = Date.now();
      const remaining = Math.max(0, endTime - now);
      const newProgress = (remaining / duration) * 100;
      setProgress(newProgress);

      if (newProgress <= 0) {
        clearInterval(progressInterval);
        handleClose();
      }
    }, 50);

    return () => clearInterval(progressInterval);
  }, [duration, id]);

  return (
    <div
      className={cn(
        'toast-container',
        config.containerClass,
        isExiting && 'toast-exit'
      )}
      role="alert"
      aria-live="polite"
    >
      {/* Ícone */}
      <div className={cn('toast-icon', config.iconClass)}>{config.icon}</div>

      {/* Conteúdo */}
      <div className="toast-content">
        <p className="toast-title">{title}</p>
        {description && <p className="toast-description">{description}</p>}
      </div>

      {/* Botão de fechar */}
      <button
        type="button"
        onClick={handleClose}
        className="toast-close"
        aria-label="Fechar notificação"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Barra de progresso */}
      <div className="toast-progress-track">
        <div
          className={cn('toast-progress-bar', `toast-progress-${variant}`)}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default Toast;
