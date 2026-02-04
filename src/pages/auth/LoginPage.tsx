import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Sun, Moon } from 'lucide-react';
import { Button, Input, Label, LoadingSpinner } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import { useAuthStore } from '@/stores';
import { useTheme } from '@/hooks';
import { authService } from '@/services/auth';
import { ROUTES } from '@/config/routes';
import { loginSchema, type LoginFormData } from '@/schemas';
import type { AxiosError } from 'axios';
import type { ApiError } from '@/types';
import { UserType } from '@/types';

/**
 * Página de login da aplicação.
 * Layout split-screen com área decorativa e formulário.
 * Totalmente responsivo para mobile, tablet e desktop.
 */
const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const { setAuth, clearAuth } = useAuthStore();
  const { isDark, toggleTheme } = useTheme();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  /**
   * Manipula o envio do formulário de login.
   * Apenas usuários do tipo Customer podem acessar este portal.
   * @param data - Dados validados do formulário
   */
  const onSubmit = async (data: LoginFormData): Promise<void> => {
    setIsLoading(true);

    try {
      const response = await authService.login({
        email: data.email,
        password: data.password,
        tenantId: null,
      });

      // Verifica se o usuário é Customer
      // Apenas Customers podem acessar o portal do cliente
      if (response.user.userType !== UserType.Customer) {
        // Faz logout para limpar os cookies do servidor
        // Aguarda a conclusão para garantir que os cookies sejam removidos
        await authService.logout().catch(() => {
          // Ignora erro de logout, mas continua o fluxo
        });

        // Limpa dados do localStorage para evitar que o ProtectedRoute
        // detecte como autenticado e tente fazer refresh
        clearAuth();

        // Mostra toast de erro APÓS o logout
        toast.error({
          title: 'Acesso negado',
          description: 'Este portal é exclusivo para clientes. Utilize o Backoffice para acesso administrativo.',
        });

        setIsLoading(false);
        return;
      }

      // Salva os dados de autenticação no store
      // Nota: Tokens são gerenciados via cookies HTTP-Only no servidor
      setAuth({
        expiresIn: response.expiresIn,
        user: response.user,
        tenants: response.tenants,
      });

      toast.success({
        title: 'Login realizado!',
        description: `Bem-vindo de volta, ${response.user.name}!`,
      });

      navigate(ROUTES.HOME);
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      const responseData = axiosError.response?.data;

      // Extrai mensagem do formato { error: { message } } ou { message }
      const errorMessage =
        responseData?.error?.message ||
        responseData?.message ||
        'Verifique suas credenciais e tente novamente.';

      // Toast de erro para feedback ao usuário
      // O interceptor suprime toasts automáticos para /Auth/login,
      // então mostramos manualmente aqui
      toast.error({
        title: 'Erro ao fazer login',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Alterna a visibilidade da senha.
   */
  const togglePasswordVisibility = (): void => {
    setShowPassword((prev) => !prev);
  };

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
        {isDark ? (
          <Sun className="w-5 h-5" />
        ) : (
          <Moon className="w-5 h-5" />
        )}
      </button>

      {/* Lado Esquerdo - Decorativo (visível apenas em lg+) */}
      <aside className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 gradient-background">
        <DecorativeBackground />
        <DecorativeContent isDark={isDark} />
      </aside>

      {/* Lado Direito - Formulário */}
      <main className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-8 lg:p-12">
        <div className="w-full max-w-md animate-slide-up">
          {/* Header Mobile */}
          <MobileHeader isDark={isDark} />

          {/* Card do Formulário */}
          <div className="gradient-card glass rounded-2xl p-6 sm:p-8 shadow-card border border-border/50">
            <header className="mb-6 sm:mb-8">
              <h2 className="font-display text-xl sm:text-2xl font-semibold mb-2">
                Entrar
              </h2>
              <p className="text-muted-foreground text-sm">
                Entre com suas credenciais para acessar sua conta
              </p>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 sm:space-y-6">
              {/* Campo Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  {...register('email')}
                  leftIcon={<Mail className="w-4 h-4" />}
                  disabled={isLoading}
                  autoComplete="email"
                  className={`text-base sm:text-sm ${errors.email ? 'border-destructive' : ''}`}
                />
                {errors.email && (
                  <span className="text-sm text-destructive">{errors.email.message}</span>
                )}
              </div>

              {/* Campo Senha */}
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <Label htmlFor="password">Senha</Label>
                  <button
                    type="button"
                    className="text-xs text-primary hover:text-primary/80 transition-colors"
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password')}
                  leftIcon={<Lock className="w-4 h-4" />}
                  rightIcon={
                    showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )
                  }
                  onRightIconClick={togglePasswordVisibility}
                  disabled={isLoading}
                  autoComplete="current-password"
                  className={`text-base sm:text-sm ${errors.password ? 'border-destructive' : ''}`}
                />
                {errors.password && (
                  <span className="text-sm text-destructive">{errors.password.message}</span>
                )}
              </div>

              {/* Botão de Submit */}
              <Button
                type="submit"
                variant="glow"
                size="lg"
                className="w-full text-base sm:text-sm min-h-[48px] sm:min-h-[44px]"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    <span>Entrando...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Footer para mobile */}
          <footer className="mt-6 text-center lg:hidden">
            <p className="text-xs text-muted-foreground">
              Ao entrar, você concorda com nossos{' '}
              <a href="#" className="text-primary hover:underline">
                Termos de Uso
              </a>{' '}
              e{' '}
              <a href="#" className="text-primary hover:underline">
                Política de Privacidade
              </a>
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
};

/**
 * Componente para o background decorativo animado.
 */
const DecorativeBackground: React.FC = () => (
  <div className="absolute inset-0">
    <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow animation-delay-1000" />
  </div>
);

/**
 * Componente para o conteúdo decorativo central.
 * @param isDark - Se o tema escuro está ativo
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
      Bem-vindo de
      <br />
      <span className="text-primary">volta!</span>
    </h1>

    <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
      Acesse sua conta e continue sua jornada conosco.
    </p>

    {/* Grid Decorativo */}
    <div className="mt-12 grid grid-cols-3 gap-4 max-w-xs mx-auto opacity-40">
      {Array.from({ length: 9 }).map((_, index) => (
        <div
          key={index}
          className="h-2 w-2 rounded-full bg-primary/50"
        />
      ))}
    </div>
  </div>
);

/**
 * Componente para o header exibido apenas em dispositivos móveis.
 * @param isDark - Se o tema escuro está ativo
 */
const MobileHeader: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <div className="lg:hidden text-center mb-6 sm:mb-8">
    <div className="mb-4">
      <img 
        src={isDark ? '/logo-with-text-white.png' : '/logo-with-text.png'}
        alt="Logo" 
        className="h-20 sm:h-24 w-auto mx-auto"
      />
    </div>
    <h1 className="font-display text-xl sm:text-2xl font-bold">
      Bem-vindo de <span className="text-primary">volta!</span>
    </h1>
  </div>
);

export default LoginPage;
