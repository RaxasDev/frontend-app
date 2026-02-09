import { useState } from 'react';
import { Send } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Textarea,
  useToast,
} from '@/components/ui';
import { NpsScoreSelector } from '@/components/common/NpsScoreSelector';
import { npsService } from '@/services/feedback/npsService';
import { NpsType } from '@/types/feedback';

/**
 * Pagina de feedback voluntario (NPS).
 * Permite ao usuario enviar sua avaliacao do sistema.
 */
const FeedbackPage: React.FC = () => {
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
   * Envia a resposta NPS voluntaria.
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
        type: NpsType.Voluntary,
      });

      toast.success({
        title: 'Feedback enviado',
        description: 'Obrigado pela sua avaliacao!',
      });

      resetForm();
    } catch {
      toast.error({
        title: 'Erro ao enviar',
        description: 'Nao foi possivel enviar o feedback. Tente novamente.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Feedback"
      description="Sua opiniao e importante para melhorarmos o sistema"
    >
      <Card>
        <CardHeader>
          <CardTitle>Que nota voce daria para o sistema?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6 max-w-xl mx-auto">
            {/* Seletor de score NPS */}
            <NpsScoreSelector value={score} onChange={setScore} />

            {/* Campo de descricao */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Comentario (opcional)
              </label>
              <Textarea
                placeholder="Conte-nos mais sobre sua experiencia..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
                rows={4}
              />
              <p className="text-xs text-muted-foreground text-right">
                {description.length}/2000
              </p>
            </div>

            {/* Botao de envio */}
            <div className="flex justify-end">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || score === null}
              >
                <Send className="w-4 h-4 mr-2" />
                {isSubmitting ? 'Enviando...' : 'Enviar Feedback'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
};

export default FeedbackPage;
