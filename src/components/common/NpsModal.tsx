import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Textarea,
  useToast,
} from '@/components/ui';
import { NpsScoreSelector } from './NpsScoreSelector';
import { npsService } from '@/services/feedback/npsService';
import { NpsType } from '@/types/feedback';

/**
 * Props do componente NpsModal.
 */
interface NpsModalProps {
  /** Se o modal esta aberto */
  open: boolean;
  /** Callback para mudar estado de abertura */
  onOpenChange: (open: boolean) => void;
  /** Tipo de NPS (Quarterly para login, Voluntary para menu) */
  type?: NpsType;
}

/**
 * Modal de coleta de feedback NPS.
 * Exibe um seletor de estrelas e campo de descricao opcional.
 * @param props - Propriedades do componente
 * @returns Componente React do modal NPS
 */
export const NpsModal: React.FC<NpsModalProps> = ({
  open,
  onOpenChange,
  type = NpsType.Quarterly,
}) => {
  const toast = useToast();
  const [score, setScore] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Reseta os campos do formulario.
   */
  const resetForm = (): void => {
    setScore(null);
    setDescription('');
  };

  /**
   * Fecha o modal e limpa os dados.
   * Marca como dispensado na sessão para não reabrir até o próximo login.
   */
  const handleCancel = (): void => {
    sessionStorage.setItem('npsModalDismissed', 'true');
    onOpenChange(false);
    resetForm();
  };

  /**
   * Envia a resposta NPS.
   */
  const handleSubmit = async (): Promise<void> => {
    if (score === null) {
      toast.warning({ title: 'Selecione uma nota' });
      return;
    }

    setIsSubmitting(true);

    try {
      await npsService.submit({
        score,
        description: description.trim() || undefined,
        type,
      });

      toast.success({
        title: 'Avaliacao enviada',
        description: 'Obrigado pela sua avaliacao!',
      });

      sessionStorage.setItem('npsModalDismissed', 'true');
      onOpenChange(false);
      resetForm();
    } catch {
      toast.error({
        title: 'Erro ao enviar',
        description: 'Nao foi possivel enviar a avaliacao. Tente novamente.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Que nota voce daria para o sistema?</DialogTitle>
        </DialogHeader>

        <div className="px-6 space-y-4">
          {/* Seletor de estrelas NPS */}
          <NpsScoreSelector value={score} onChange={setScore} />

          {/* Campo de descricao */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">
              Comentario (opcional)
            </label>
            <Textarea
              placeholder="Conte-nos mais sobre sua experiencia..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={3}
            />
            <p className="text-xs text-muted-foreground text-right">
              {description.length}/2000
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || score === null}>
            {isSubmitting ? 'Enviando...' : 'Enviar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NpsModal;
