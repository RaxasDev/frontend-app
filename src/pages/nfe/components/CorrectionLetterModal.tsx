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
  Label,
} from '@/components/ui';
import { invoicesService } from '@/services/invoices';
import { correctionLetterSchema, type CorrectionLetterFormData } from '@/schemas';

/**
 * Props do modal de carta de correção.
 */
interface CorrectionLetterModalProps {
  invoiceId: string;
  invoiceNumber: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

/**
 * Modal para emissão de Carta de Correção Eletrônica (CC-e).
 */
const CorrectionLetterModal: React.FC<CorrectionLetterModalProps> = ({
  invoiceId,
  invoiceNumber,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CorrectionLetterFormData>({
    resolver: zodResolver(correctionLetterSchema),
  });

  /**
   * Submete a carta de correção.
   */
  const onSubmit = async (data: CorrectionLetterFormData) => {
    setIsSubmitting(true);
    try {
      await invoicesService.emitCorrectionLetter(invoiceId, { correctionText: data.correctionText });
      reset();
      onSuccess();
    } catch {
      // Toast exibido pelo interceptor
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Carta de Correção - NF-e {invoiceNumber ? `Nº ${invoiceNumber}` : ''}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Texto de Correção *</Label>
            <textarea
              className="w-full min-h-[120px] p-3 rounded-md border border-input bg-background text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Descreva a correção (mín. 15 caracteres)"
              {...register('correctionText')}
            />
            {errors.correctionText && (
              <p className="text-destructive text-xs">{errors.correctionText.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Emitindo...' : 'Emitir CC-e'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CorrectionLetterModal;
