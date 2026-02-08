import { FileText, FolderOpen, ShieldX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useAuthStore } from '@/stores';
import { useMyLicenses } from '@/hooks';
import { ROUTES } from '@/config/routes';

/** Valor numérico do LicenseTypeEnum.NfeEmitter no backend */
const NFE_EMITTER_LICENSE = 1;

/**
 * Página inicial do Portal do Cliente.
 * Exibe boas-vindas e acesso rápido às funcionalidades.
 */
const HomePage: React.FC = () => {
  const { user } = useAuthStore();
  const { activeLicenses } = useMyLicenses();
  const hasNfeLicense = activeLicenses.includes(NFE_EMITTER_LICENSE);

  /**
   * Formata a data/hora atual.
   * @returns String formatada
   */
  const getFormattedDate = (): string => {
    return new Date().toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <PageContainer>
      <div className="space-y-8">
        {/* Header com boas-vindas */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Olá, <span className="text-primary">{user?.name || 'Usuário'}</span>!
          </h1>
          <p className="text-muted-foreground mt-1 capitalize">
            {getFormattedDate()}
          </p>
        </div>

        {/* Cards de acesso rápido */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Acesso Rápido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {hasNfeLicense ? (
                <Link
                  to={ROUTES.NFE}
                  className="flex items-center gap-4 p-6 rounded-lg border border-border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all duration-200"
                >
                  <div className="p-3 rounded-lg bg-primary/10">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Emitir NF-e</h3>
                    <p className="text-sm text-muted-foreground">
                      Emita suas notas fiscais eletrônicas
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="relative flex items-center gap-4 p-6 rounded-lg border border-border bg-card opacity-50 cursor-not-allowed">
                  <div className="p-3 rounded-lg bg-muted">
                    <ShieldX className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">Emitir NF-e</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">
                        Não contratado
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Entre em contato com o administrador
                    </p>
                  </div>
                </div>
              )}

              <Link
                to={ROUTES.DOCUMENTS}
                className="flex items-center gap-4 p-6 rounded-lg border border-border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all duration-200"
              >
                <div className="p-3 rounded-lg bg-primary/10">
                  <FolderOpen className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Documentos</h3>
                  <p className="text-sm text-muted-foreground">
                    Acesse e gerencie seus documentos
                  </p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Card informativo */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="py-6">
            <div className="text-center">
              <h3 className="font-semibold text-lg mb-2">Bem-vindo ao Portal do Cliente</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Aqui você pode gerenciar seus documentos e em breve emitir suas notas fiscais
                eletrônicas de forma rápida e simples.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
};

export default HomePage;
