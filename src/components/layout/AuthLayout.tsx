import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks';

/**
 * Props do componente AuthLayout.
 */
export interface AuthLayoutProps {
  /** Título exibido no cabeçalho mobile (acima do card). */
  mobileTitle: React.ReactNode;
  /** Conteúdo do card de autenticação. */
  children: React.ReactNode;
  /**
   * Conteúdo opcional renderizado abaixo do card.
   * Quando ausente, exibe o footer padrão de Termos/Privacidade em mobile.
   */
  belowCard?: React.ReactNode;
}

/**
 * Layout split-screen compartilhado pelas telas de autenticação
 * (login, esqueci minha senha, redefinir senha).
 *
 * Lado esquerdo: área decorativa (visível apenas em lg+).
 * Lado direito: card com o conteúdo da página.
 */
export const AuthLayout: React.FC<AuthLayoutProps> = ({
  mobileTitle,
  children,
  belowCard,
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen min-h-[100dvh] bg-background flex relative">
      {/* Botão de alternância de tema */}
      <button
        type="button"
        onClick={toggleTheme}
        className="absolute top-4 right-4 z-50 p-2.5 rounded-lg bg-card/80 backdrop-blur-sm border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
        title={isDark ? 'Tema claro' : 'Tema escuro'}
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      {/* Lado Esquerdo - Decorativo (visível apenas em lg+) */}
      <aside className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 gradient-background">
        <DecorativeBackground />
        <DecorativeContent isDark={isDark} />
      </aside>

      {/* Lado Direito - Conteúdo */}
      <main className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-8 lg:p-12">
        <div className="w-full max-w-md animate-slide-up">
          <MobileHeader isDark={isDark}>{mobileTitle}</MobileHeader>

          <div className="gradient-card glass rounded-2xl p-6 sm:p-8 shadow-card border border-border/50">
            {children}
          </div>

          {belowCard ? (
            <div className="mt-6 text-center">{belowCard}</div>
          ) : (
            <footer className="mt-6 text-center lg:hidden">
              <p className="text-xs text-muted-foreground">
                Ao continuar, você concorda com nossos{' '}
                <a href="#" className="text-primary hover:underline">
                  Termos de Uso
                </a>{' '}
                e{' '}
                <a href="#" className="text-primary hover:underline">
                  Política de Privacidade
                </a>
              </p>
            </footer>
          )}
        </div>
      </main>
    </div>
  );
};

/**
 * Background decorativo animado (apenas no lado esquerdo, em lg+).
 */
const DecorativeBackground: React.FC = () => (
  <div className="absolute inset-0">
    <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow animation-delay-1000" />
  </div>
);

/**
 * Conteúdo decorativo central (logo + boas-vindas + grid).
 */
const DecorativeContent: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <div className="relative z-10 text-center animate-slide-up">
    <div className="mb-8 animate-float">
      <img
        src={isDark ? '/logo-with-text-white.png' : '/logo-with-text.png'}
        alt="Logo"
        className="h-40 xl:h-48 w-auto mx-auto drop-shadow-lg"
      />
    </div>

    <h1 className="font-display text-4xl xl:text-5xl font-bold mb-6 leading-tight">
      Bem-vindo
    </h1>

    <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
      Acesse sua conta e continue sua jornada conosco.
    </p>

    <div className="mt-12 grid grid-cols-3 gap-4 max-w-xs mx-auto opacity-40">
      {Array.from({ length: 9 }).map((_, index) => (
        <div key={index} className="h-2 w-2 rounded-full bg-primary/50" />
      ))}
    </div>
  </div>
);

/**
 * Header exibido apenas em dispositivos móveis (logo + título).
 */
const MobileHeader: React.FC<{
  isDark: boolean;
  children: React.ReactNode;
}> = ({ isDark, children }) => (
  <div className="lg:hidden text-center mb-6 sm:mb-8">
    <div className="mb-4">
      <img
        src={isDark ? '/logo-with-text-white.png' : '/logo-with-text.png'}
        alt="Logo"
        className="h-20 sm:h-24 w-auto mx-auto"
      />
    </div>
    <h1 className="font-display text-xl sm:text-2xl font-bold">{children}</h1>
  </div>
);
