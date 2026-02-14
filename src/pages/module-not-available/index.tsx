import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Mail } from 'lucide-react';
import { Button } from '@/components/ui';
import { ROUTES } from '@/config/routes';

/**
 * Página exibida quando o usuário tenta acessar um módulo não contratado.
 * Exibe mensagem informativa e opções de contato para contratação.
 */
export default function ModuleNotAvailable() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        {/* Ícone de alerta */}
        <div className="flex justify-center">
          <div className="rounded-full bg-warning/10 p-4">
            <AlertCircle className="h-12 w-12 text-warning" />
          </div>
        </div>

        {/* Título e descrição */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            Módulo Não Contratado
          </h1>
          <p className="text-muted-foreground">
            Este módulo não está incluído no seu plano atual. Entre em contato
            com nossa equipe para saber mais sobre as opções disponíveis.
          </p>
        </div>

        {/* Card informativo */}
        <div className="rounded-lg border border-border bg-card p-6 text-left">
          <h2 className="mb-3 font-semibold text-foreground">
            Como contratar este módulo?
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              <span>
                Entre em contato com seu gerente de conta
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              <span>
                Envie um email para suporte@exemplo.com
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              <span>
                Solicite uma demonstração das funcionalidades
              </span>
            </li>
          </ul>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            variant="outline"
            onClick={() => navigate(ROUTES.HOME)}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para Home
          </Button>
          <Button
            onClick={() => window.location.href = 'mailto:suporte@exemplo.com?subject=Contratação de Módulo'}
            className="gap-2"
          >
            <Mail className="h-4 w-4" />
            Entrar em Contato
          </Button>
        </div>
      </div>
    </div>
  );
}
