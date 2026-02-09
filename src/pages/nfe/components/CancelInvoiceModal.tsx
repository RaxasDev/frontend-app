import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Label,
  Input,
} from '@/components/ui';
import { invoicesService } from '@/services/invoices';
import { cancelInvoiceSchema, type CancelInvoiceFormData } from '@/schemas';

/**
 * Props do modal de cancelamento de NF-e.
 */
interface CancelInvoiceModalProps {
  invoiceId: string;
  invoiceNumber: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

/**
 * Modal para cancelamento de uma NF-e autorizada.
 */
const CancelInvoiceModal: React.FC<CancelInvoiceModalProps> = ({
  invoiceId,
  invoiceNumber,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CancelInvoiceFormData>({
    resolver: zodResolver(cancelInvoiceSchema),
  });

  /**
   * Submete o cancelamento.
   */
  const onSubmit = async (data: CancelInvoiceFormData) => {
    setIsSubmitting(true);
    try {
      await invoicesService.cancelInvoice(invoiceId, { justification: data.justification });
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
          <DialogTitle>Cancelar NF-e {invoiceNumber ? `Nº ${invoiceNumber}` : ''}</DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>Esta ação é irreversível. A NF-e será cancelada junto à SEFAZ.</span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Justificativa *</Label>
            <Input
              placeholder="Motivo do cancelamento (mín. 15 caracteres)"
              {...register('justification')}
            />
            {errors.justification && (
              <p className="text-destructive text-xs">{errors.justification.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Voltar
            </Button>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting ? 'Cancelando...' : 'Confirmar Cancelamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CancelInvoiceModal;
