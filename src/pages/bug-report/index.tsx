import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Bug, Send } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Textarea,
  useToast,
} from '@/components/ui';
import { bugReportSchema, type BugReportFormData } from '@/schemas/feedback.schema';
import { bugReportsService } from '@/services/feedback/bugReportsService';

/**
 * Pagina de reporte de bugs.
 * Permite ao usuario reportar problemas encontrados no sistema.
 */
const BugReportPage: React.FC = () => {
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
    defaultValues: {
      title: '',
      description: '',
    },
  });

  const descriptionValue = watch('description', '');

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
    <PageContainer
      title="Reportar Bug"
      description="Descreva o problema encontrado para que possamos corrigi-lo"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bug className="w-5 h-5" />
            Novo Bug Report
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-xl mx-auto">
            {/* Titulo */}
            <div className="space-y-2">
              <Label htmlFor="title">Titulo</Label>
              <Input
                id="title"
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
              <Label htmlFor="description">Descricao</Label>
              <Textarea
                id="description"
                placeholder="Descreva o problema com detalhes: o que estava fazendo, o que esperava acontecer e o que aconteceu de fato..."
                maxLength={5000}
                rows={6}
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

            {/* Botao de envio */}
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting}>
                <Send className="w-4 h-4 mr-2" />
                {isSubmitting ? 'Enviando...' : 'Enviar Report'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
};

export default BugReportPage;
