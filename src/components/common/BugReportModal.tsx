import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Label,
  Textarea,
  useToast,
} from '@/components/ui';
import { bugReportSchema, type BugReportFormData } from '@/schemas/feedback.schema';
import { bugReportsService } from '@/services/feedback/bugReportsService';

/**
 * Props do componente BugReportModal.
 */
interface BugReportModalProps {
  /** Se o modal esta aberto */
  open: boolean;
  /** Callback para mudar estado de abertura */
  onOpenChange: (open: boolean) => void;
}

/**
 * Modal de reporte de bugs.
 * Formulario com titulo e descricao para reportar problemas.
 * @param props - Propriedades do componente
 * @returns Componente React do modal de bug report
 */
export const BugReportModal: React.FC<BugReportModalProps> = ({ open, onOpenChange }) => {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<BugReportFormData>({
    resolver: zodResolver(bugReportSchema),
    defaultValues: { title: '', description: '' },
  });

  const descriptionValue = watch('description', '');

  /**
   * Fecha o modal e limpa os dados.
   */
  const handleCancel = (): void => {
    onOpenChange(false);
    reset();
  };

  /**
   * Envia o bug report.
   * @param data - Dados do formulario validados
   */
  const onSubmit = async (data: BugReportFormData): Promise<void> => {
    setIsSubmitting(true);

    try {
      await bugReportsService.submit({
        title: data.title.trim(),
        description: data.description.trim(),
      });

      toast.success({
        title: 'Bug report enviado',
        description: 'Obrigado por reportar! Analisaremos o problema.',
      });

      onOpenChange(false);
      reset();
    } catch {
      toast.error({
        title: 'Erro ao enviar',
        description: 'Nao foi possivel enviar o report. Tente novamente.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reportar Bug</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="px-6 space-y-4">
            {/* Titulo */}
            <div className="space-y-2">
              <Label htmlFor="bug-title">Titulo</Label>
              <Input
                id="bug-title"
                placeholder="Resuma o problema em poucas palavras..."
                maxLength={200}
                {...register('title')}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            {/* Descricao */}
            <div className="space-y-2">
              <Label htmlFor="bug-description">Descricao</Label>
              <Textarea
                id="bug-description"
                placeholder="Descreva o problema com detalhes..."
                maxLength={5000}
                rows={4}
                {...register('description')}
              />
              <div className="flex items-center justify-between">
                {errors.description ? (
                  <p className="text-xs text-destructive">{errors.description.message}</p>
                ) : (
                  <span />
                )}
                <p className="text-xs text-muted-foreground">
                  {descriptionValue.length}/5000
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Enviando...' : 'Enviar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BugReportModal;
