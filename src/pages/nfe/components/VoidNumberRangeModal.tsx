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
import { useAuthStore } from '@/stores';
import { invoicesService } from '@/services/invoices';
import { voidNumberRangeSchema, type VoidNumberRangeFormData } from '@/schemas';

interface VoidNumberRangeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

/**
 * Modal de inutilização de numeração de NF-e.
 * No portal do cliente, o tenantId é obtido automaticamente do contexto.
 */
const VoidNumberRangeModal: React.FC<VoidNumberRangeModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const { selectedTenantId } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<VoidNumberRangeFormData>({
    resolver: zodResolver(voidNumberRangeSchema),
    defaultValues: { series: 1, startNumber: 1, endNumber: 1, justification: '' },
  });

  const onSubmit = async (data: VoidNumberRangeFormData) => {
    if (!selectedTenantId) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await invoicesService.voidNumberRange({
        tenantId: selectedTenantId,
        series: data.series,
        startNumber: data.startNumber,
        endNumber: data.endNumber,
        justification: data.justification,
      });
      reset();
      onSuccess();
    } catch {
      setError('Erro ao inutilizar numeração. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    setError(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Inutilizar Numeração</DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md text-sm text-muted-foreground">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>Inutilize uma faixa de números de NF-e que foram pulados ou não serão utilizados.</span>
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="void-series">Série *</Label>
            <Input
              id="void-series"
              type="number"
              min={1}
              max={999}
              {...register('series')}
            />
            {errors.series && (
              <p className="text-destructive text-xs">{errors.series.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="void-startNumber">Número Inicial *</Label>
              <Input
                id="void-startNumber"
                type="number"
                min={1}
                {...register('startNumber')}
              />
              {errors.startNumber && (
                <p className="text-destructive text-xs">{errors.startNumber.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="void-endNumber">Número Final *</Label>
              <Input
                id="void-endNumber"
                type="number"
                min={1}
                {...register('endNumber')}
              />
              {errors.endNumber && (
                <p className="text-destructive text-xs">{errors.endNumber.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="void-justification">Justificativa *</Label>
            <Input
              id="void-justification"
              placeholder="Mínimo 15 caracteres"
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Inutilizando...' : 'Inutilizar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default VoidNumberRangeModal;
