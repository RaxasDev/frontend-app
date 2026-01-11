import { useCallback, useEffect, useRef } from 'react';
import { X, AlertTriangle, Trash2, Info } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

/**
 * Variantes visuais do modal de confirmação.
 */
export type ConfirmationModalVariant = 'danger' | 'warning' | 'info';

/**
 * Props do componente ConfirmationModal.
 */
export interface ConfirmationModalProps {
  /** Se o modal está aberto */
  isOpen: boolean;
  /** Callback para fechar o modal */
  onClose: () => void;
  /** Callback ao confirmar a ação */
  onConfirm: () => void;
  /** Título do modal */
  title: string;
  /** Descrição/mensagem do modal */
  description: string;
  /** Texto do botão de confirmação */
  confirmText?: string;
  /** Texto do botão de cancelar */
  cancelText?: string;
  /** Variante visual do modal */
  variant?: ConfirmationModalVariant;
  /** Se está processando a ação */
  isLoading?: boolean;
}

/**
 * Configuração de estilos por variante.
 */
const variantConfig: Record<ConfirmationModalVariant, {
  icon: typeof AlertTriangle;
  iconClass: string;
  buttonVariant: 'danger' | 'default' | 'outline';
}> = {
  danger: {
    icon: Trash2,
    iconClass: 'text-destructive bg-destructive/10',
    buttonVariant: 'danger',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20',
    buttonVariant: 'default',
  },
  info: {
    icon: Info,
    iconClass: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
    buttonVariant: 'default',
  },
};

/**
 * Modal de confirmação reutilizável.
 * Substitui window.confirm com melhor UX e acessibilidade.
 */
export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger',
  isLoading = false,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const config = variantConfig[variant];
  const Icon = config.icon;

  /**
   * Fecha o modal ao pressionar Escape.
   */
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, isLoading, onClose]);

  /**
   * Impede scroll do body quando o modal está aberto.
   */
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  /**
   * Fecha o modal ao clicar no backdrop.
   */
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget && !isLoading) {
        onClose();
      }
    },
    [isLoading, onClose]
  );

  /**
   * Executa a confirmação.
   */
  const handleConfirm = useCallback(() => {
    onConfirm();
  }, [onConfirm]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-md bg-background rounded-lg shadow-xl border border-border animate-in zoom-in-95 duration-200"
      >
        {/* Botão de fechar */}
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-4 right-4 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
          aria-label="Fechar modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6">
          {/* Ícone */}
          <div className="flex justify-center mb-4">
            <div className={cn('p-3 rounded-full', config.iconClass)}>
              <Icon className="w-6 h-6" />
            </div>
          </div>

          {/* Título */}
          <h2
            id="modal-title"
            className="text-lg font-semibold text-center text-foreground mb-2"
          >
            {title}
          </h2>

          {/* Descrição */}
          <p
            id="modal-description"
            className="text-sm text-muted-foreground text-center mb-6"
          >
            {description}
          </p>

          {/* Botões */}
          <div className="flex gap-3 justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              {cancelText}
            </Button>
            <Button
              type="button"
              variant={config.buttonVariant}
              onClick={handleConfirm}
              disabled={isLoading}
            >
              {isLoading ? 'Processando...' : confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
