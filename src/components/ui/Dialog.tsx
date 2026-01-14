import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * Props do componente Dialog.
 */
export interface DialogProps {
  /** Se o dialog está aberto */
  open: boolean;
  /** Callback para mudar estado de abertura */
  onOpenChange: (open: boolean) => void;
  /** Conteúdo do dialog */
  children: ReactNode;
}

/**
 * Componente de Dialog/Modal.
 */
export const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onOpenChange(false);
    }
  };

  return (
    <div
      className="fixed top-0 left-0 right-0 bottom-0 z-[9999] w-screen h-screen flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={handleOverlayClick}
      aria-modal="true"
      role="dialog"
      style={{ position: 'fixed', margin: 0, padding: 0 }}
    >
      {children}
    </div>
  );
};

/**
 * Props do componente DialogContent.
 */
export interface DialogContentProps {
  /** Conteúdo do dialog */
  children: ReactNode;
  /** Classes adicionais */
  className?: string;
}

/**
 * Conteúdo do Dialog.
 */
export const DialogContent: React.FC<DialogContentProps> = ({ children, className }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={contentRef}
      className={cn(
        'relative w-full max-w-md mx-4 bg-card border border-border rounded-xl shadow-2xl animate-slide-up',
        className
      )}
    >
      {children}
    </div>
  );
};

/**
 * Props do componente DialogHeader.
 */
export interface DialogHeaderProps {
  /** Conteúdo do header */
  children: ReactNode;
  /** Classes adicionais */
  className?: string;
}

/**
 * Header do Dialog.
 */
export const DialogHeader: React.FC<DialogHeaderProps> = ({ children, className }) => {
  return (
    <div className={cn('p-6 border-b border-border', className)}>
      {children}
    </div>
  );
};

/**
 * Props do componente DialogTitle.
 */
export interface DialogTitleProps {
  /** Conteúdo do título */
  children: ReactNode;
  /** Classes adicionais */
  className?: string;
}

/**
 * Título do Dialog.
 */
export const DialogTitle: React.FC<DialogTitleProps> = ({ children, className }) => {
  return (
    <h2 className={cn('text-lg font-semibold', className)}>
      {children}
    </h2>
  );
};

/**
 * Props do componente DialogFooter.
 */
export interface DialogFooterProps {
  /** Conteúdo do footer */
  children: ReactNode;
  /** Classes adicionais */
  className?: string;
}

/**
 * Footer do Dialog.
 */
export const DialogFooter: React.FC<DialogFooterProps> = ({ children, className }) => {
  return (
    <div className={cn('flex items-center justify-end gap-3 p-6 border-t border-border', className)}>
      {children}
    </div>
  );
};
