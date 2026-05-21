import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  X,
} from 'lucide-react';
import type { AxiosError } from 'axios';
import { Button, Input, Label, LoadingSpinner } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import { AuthLayout } from '@/components/layout';
import { authService } from '@/services/auth';
import { ROUTES } from '@/config/routes';
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from '@/schemas';
import type {
  InvalidTokenErrorResponse,
  ValidationErrorResponse,
} from '@/types';

/**
 * Regras de senha exibidas em tempo real abaixo do campo "Nova senha".
 * Devem refletir exatamente a regex usada no Zod e no backend.
 */
const PASSWORD_RULES: Array<{ label: string; test: (value: string) => boolean }> = [
  { label: 'Mínimo 5 caracteres', test: (v) => v.length >= 5 },
  { label: 'Pelo menos uma letra maiúscula', test: (v) => /[A-Z]/.test(v) },
  { label: 'Pelo menos uma letra minúscula', test: (v) => /[a-z]/.test(v) },
  { label: 'Pelo menos um número', test: (v) => /\d/.test(v) },
  {
    label: 'Pelo menos um caractere especial (@$!%*?&)',
    test: (v) => /[@$!%*?&]/.test(v),
  },
];

/**
 * Página de redefinição de senha.
 *
 * Requer `?token=...` na query string.
 * - Sem token, ou backend retornando INVALID_TOKEN → exibe tela "Link expirado".
 * - VALIDATION_ERROR → mapeia `NewPassword`/`ConfirmPassword` para os campos.
 * - Sucesso → toast + navega para /login.
 */
const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [tokenInvalid, setTokenInvalid] = useState<boolean>(!token);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const newPasswordValue = watch('newPassword') ?? '';

  const onSubmit = async (data: ResetPasswordFormData): Promise<void> => {
    if (!token) {
      setTokenInvalid(true);
      return;
    }
    setIsLoading(true);
    try {
      await authService.resetPassword({
        token,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      });
      toast.success({
        title: 'Senha alterada com sucesso',
        description: 'Faça login com sua nova senha.',
      });
      navigate(ROUTES.LOGIN);
    } catch (error) {
      const axiosError = error as AxiosError<
        | ValidationErrorResponse
        | InvalidTokenErrorResponse
        | { message?: string }
      >;
      const status = axiosError.response?.status;
      const errorData = axiosError.response?.data;

      if (
        errorData &&
        typeof errorData === 'object' &&
        'error' in errorData &&
        errorData.error?.code === 'INVALID_TOKEN'
      ) {
        setTokenInvalid(true);
        return;
      }

      if (
        errorData &&
        typeof errorData === 'object' &&
        'errors' in errorData &&
        errorData.errors
      ) {
        const fe = errorData.errors;
        if (fe.NewPassword?.length) {
          setError('newPassword', { message: fe.NewPassword.join(' ') });
        }
        if (fe.ConfirmPassword?.length) {
          setError('confirmPassword', {
            message: fe.ConfirmPassword.join(' '),
          });
        }
        return;
      }

      if (status === 429) {
        toast.warning({
          title: 'Muitas tentativas',
          description: 'Aguarde alguns segundos e tente novamente.',
        });
        return;
      }

      toast.error({
        title: 'Erro',
        description: 'Não foi possível redefinir a senha. Tente novamente.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (tokenInvalid) {
    return (
      <AuthLayout
        mobileTitle={
          <>
            Link <span className="text-primary">inválido</span>
          </>
        }
        belowCard={
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para o login
          </Link>
        }
      >
        <div className="text-center py-4">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-7 w-7 text-destructive" />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold mb-2">
            Link expirado ou inválido
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            O link de recuperação não é mais válido. Solicite um novo link para
            continuar.
          </p>
          <Button
            variant="glow"
            size="lg"
            className="w-full"
            onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
          >
            Solicitar novo link
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      mobileTitle={
        <>
          Redefinir <span className="text-primary">senha</span>
        </>
      }
      belowCard={
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para o login
        </Link>
      }
    >
      <header className="mb-6 sm:mb-8">
        <h2 className="font-display text-xl sm:text-2xl font-semibold mb-2">
          Redefinir senha
        </h2>
        <p className="text-muted-foreground text-sm">
          Escolha uma nova senha forte para sua conta.
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 sm:space-y-6"
      >
        <div className="space-y-2">
          <Label htmlFor="newPassword">Nova senha</Label>
          <Input
            id="newPassword"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            {...register('newPassword')}
            leftIcon={<Lock className="w-4 h-4" />}
            rightIcon={
              showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )
            }
            onRightIconClick={() => setShowPassword((p) => !p)}
            disabled={isLoading}
            autoComplete="new-password"
            autoFocus
            className={`text-base sm:text-sm ${errors.newPassword ? 'border-destructive' : ''}`}
          />
          {errors.newPassword && (
            <span className="text-sm text-destructive">
              {errors.newPassword.message}
            </span>
          )}
          <ul className="mt-2 space-y-1">
            {PASSWORD_RULES.map((rule) => {
              const ok = rule.test(newPasswordValue);
              return (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 text-xs ${ok ? 'text-green-600 dark:text-green-500' : 'text-muted-foreground'}`}
                >
                  {ok ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <X className="w-3.5 h-3.5" />
                  )}
                  <span>{rule.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
          <Input
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="••••••••"
            {...register('confirmPassword')}
            leftIcon={<Lock className="w-4 h-4" />}
            rightIcon={
              showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )
            }
            onRightIconClick={() => setShowConfirmPassword((p) => !p)}
            disabled={isLoading}
            autoComplete="new-password"
            className={`text-base sm:text-sm ${errors.confirmPassword ? 'border-destructive' : ''}`}
          />
          {errors.confirmPassword && (
            <span className="text-sm text-destructive">
              {errors.confirmPassword.message}
            </span>
          )}
        </div>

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
              <span>Redefinindo...</span>
            </>
          ) : (
            <>
              <span>Redefinir senha</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
