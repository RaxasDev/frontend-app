import { useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { LoadingSpinner } from './LoadingSpinner';

/**
 * Props do componente CnpjLoadingModal.
 */
export interface CnpjLoadingModalProps {
  /** Se o modal esta aberto */
  isOpen: boolean;
}

/**
 * Modal de loading para consulta CNPJ.
 * Exibe mensagem "Buscando dados na Receita Federal..." enquanto consulta.
 */
export const CnpjLoadingModal: React.FC<CnpjLoadingModalProps> = ({ isOpen }) => {
  /**
   * Impede scroll do body quando o modal esta aberto.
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cnpj-loading-title"
    >
      <div className="relative w-full max-w-sm bg-background rounded-lg shadow-xl border border-border animate-in zoom-in-95 duration-200">
        <div className="p-6">
          {/* Icone */}
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-primary/10">
              <Building2 className="w-8 h-8 text-primary" />
            </div>
          </div>

          {/* Spinner */}
          <div className="flex justify-center mb-4">
            <LoadingSpinner size="lg" />
          </div>

          {/* Titulo */}
          <h2
            id="cnpj-loading-title"
            className="text-lg font-semibold text-center text-foreground mb-2"
          >
            Buscando dados na Receita Federal
          </h2>

          {/* Descricao */}
          <p className="text-sm text-muted-foreground text-center">
            Aguarde enquanto consultamos os dados do CNPJ...
          </p>
        </div>
      </div>
    </div>
  );
};
