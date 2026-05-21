import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { Button, Input, Label, LoadingSpinner } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import { AuthLayout } from '@/components/layout';
import { useAuthStore } from '@/stores';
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

      if (response.user.userType !== UserType.Customer) {
        await authService.logout().catch(() => {
          // Ignora erro de logout, mas continua o fluxo
        });

        clearAuth();

        toast.error({
          title: 'Acesso negado',
          description:
            'Este portal é exclusivo para clientes. Utilize o Backoffice para acesso administrativo.',
        });

        setIsLoading(false);
        return;
      }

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

      const errorMessage =
        responseData?.error?.message ||
        responseData?.message ||
        'Verifique suas credenciais e tente novamente.';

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
    <AuthLayout
      mobileTitle={
        <>
          Bem-vindo de <span className="text-primary">volta!</span>
        </>
      }
    >
      <header className="mb-6 sm:mb-8">
        <h2 className="font-display text-xl sm:text-2xl font-semibold mb-2">
          Entrar
        </h2>
        <p className="text-muted-foreground text-sm">
          Entre com suas credenciais para acessar sua conta
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 sm:space-y-6"
      >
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
            <span className="text-sm text-destructive">
              {errors.email.message}
            </span>
          )}
        </div>

        {/* Campo Senha */}
        <div className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <Label htmlFor="password">Senha</Label>
            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="text-xs text-primary hover:text-primary/80 transition-colors"
            >
              Esqueceu a senha?
            </Link>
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
            <span className="text-sm text-destructive">
              {errors.password.message}
            </span>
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
    </AuthLayout>
  );
};

export default LoginPage;
