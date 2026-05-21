import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Mail, MailCheck } from 'lucide-react';
import type { AxiosError } from 'axios';
import { Button, Input, Label, LoadingSpinner } from '@/components/ui';
import { AuthLayout } from '@/components/layout';
import { authService } from '@/services/auth';
import { ROUTES } from '@/config/routes';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from '@/schemas';
import type { ValidationErrorResponse } from '@/types';

/**
 * Cooldown padrão (em segundos) aplicado após cada submit, para evitar
 * que o usuário estoure o rate limit do backend.
 */
const COOLDOWN_AFTER_SUBMIT_SECONDS = 10;

/**
 * Página de solicitação de recuperação de senha.
 *
 * Sucesso → exibe view de confirmação genérica ("Verifique seu e-mail").
 * Erro 400 com `errors.Email` → mostra inline no campo.
 * Erro 429 → ativa cooldown (respeita `Retry-After`).
 * Outros erros → trata como sucesso (backend exige resposta genérica).
 */
const ForgotPasswordPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  useEffect(
    () => () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    [],
  );

  const startCooldown = (seconds: number): void => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setCooldownSeconds(seconds);
    intervalRef.current = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const onSubmit = async (data: ForgotPasswordFormData): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.requestPasswordReset({ email: data.email });
      setSubmittedOnce(true);
    } catch (error) {
      const axiosError = error as AxiosError<
        ValidationErrorResponse | { message?: string }
      >;
      const status = axiosError.response?.status;
      const errorData = axiosError.response?.data;

      if (
        errorData &&
        typeof errorData === 'object' &&
        'errors' in errorData &&
        errorData.errors?.Email?.[0]
      ) {
        setError('email', { message: errorData.errors.Email.join(' ') });
        return;
      }

      if (status === 429) {
        const retryAfter = Number(
          axiosError.response?.headers?.['retry-after'] ?? 10,
        );
        startCooldown(
          Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 10,
        );
        setError('email', {
          message:
            'Muitas tentativas. Aguarde alguns segundos antes de tentar novamente.',
        });
        return;
      }

      // Sucesso silencioso em outros erros (backend exige resposta genérica)
      setSubmittedOnce(true);
    } finally {
      setIsLoading(false);
      startCooldown(COOLDOWN_AFTER_SUBMIT_SECONDS);
    }
  };

  const buttonDisabled = isLoading || cooldownSeconds > 0;

  return (
    <AuthLayout
      mobileTitle={
        <>
          Recuperar <span className="text-primary">senha</span>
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
      {submittedOnce ? (
        <div className="text-center py-4">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <MailCheck className="h-7 w-7 text-primary" />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold mb-2">
            Verifique seu e-mail
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Se o e-mail estiver cadastrado, enviaremos um link de recuperação
            em instantes. Verifique também a caixa de spam.
          </p>
        </div>
      ) : (
        <>
          <header className="mb-6 sm:mb-8">
            <h2 className="font-display text-xl sm:text-2xl font-semibold mb-2">
              Esqueci minha senha
            </h2>
            <p className="text-muted-foreground text-sm">
              Informe o e-mail da sua conta e enviaremos um link para redefinir
              sua senha.
            </p>
          </header>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5 sm:space-y-6"
          >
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
                autoFocus
                className={`text-base sm:text-sm ${errors.email ? 'border-destructive' : ''}`}
              />
              {errors.email && (
                <span className="text-sm text-destructive">
                  {errors.email.message}
                </span>
              )}
            </div>

            <Button
              type="submit"
              variant="glow"
              size="lg"
              className="w-full text-base sm:text-sm min-h-[48px] sm:min-h-[44px]"
              disabled={buttonDisabled}
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Enviando...</span>
                </>
              ) : cooldownSeconds > 0 ? (
                <span>Aguarde {cooldownSeconds}s</span>
              ) : (
                <>
                  <span>Enviar link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </>
      )}
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
