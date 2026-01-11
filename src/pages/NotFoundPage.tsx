import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ROUTES } from '@/config/routes';

/**
 * Página 404 - Não encontrado.
 */
const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen gradient-background flex items-center justify-center p-6">
      <div className="text-center animate-slide-up">
        <h1 className="font-display text-8xl font-bold text-primary mb-4">
          404
        </h1>
        <h2 className="font-display text-2xl font-semibold mb-4">
          Página não encontrada
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md">
          A página que você está procurando não existe ou foi movida.
        </p>
        <Button asChild variant="glow">
          <Link to={ROUTES.LOGIN}>Voltar ao início</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
