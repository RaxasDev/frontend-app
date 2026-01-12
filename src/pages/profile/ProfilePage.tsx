import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Save } from "lucide-react";
import { PageContainer } from "@/components/layout";
import {
  Button,
  Input,
  Label,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  Avatar,
  useToast,
} from "@/components/ui";
import { useAuthStore } from "@/stores";
import { profileService } from "@/services/profile";

/**
 * Schema de validacao do formulario de perfil.
 */
const profileSchema = z
  .object({
    name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
    email: z.string().email("Email invalido"),
    phone: z.string().optional().nullable(),
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .refine(
    data => {
      if (data.newPassword && !data.currentPassword) {
        return false;
      }
      return true;
    },
    {
      message: "Senha atual e obrigatoria para alterar a senha",
      path: ["currentPassword"],
    }
  )
  .refine(
    data => {
      if (data.newPassword && data.newPassword !== data.confirmPassword) {
        return false;
      }
      return true;
    },
    {
      message: "As senhas nao coincidem",
      path: ["confirmPassword"],
    }
  );

type ProfileFormData = z.infer<typeof profileSchema>;

/**
 * Pagina de perfil do usuario.
 * Permite visualizar e editar informacoes pessoais e foto.
 */
const ProfilePage: React.FC = () => {
  const toast = useToast();
  const { user, updateUser } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  /**
   * Carrega os dados do perfil ao montar o componente.
   */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await profileService.getProfile();
        reset({
          name: profile.name,
          email: profile.email,
          phone: profile.phone || "",
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPhotoPreview(profile.photoUrl || null);

        // Atualiza o store com os dados mais recentes
        updateUser({
          name: profile.name,
          email: profile.email,
          photoUrl: profile.photoUrl,
        });
      } catch (err) {
        console.error("Erro ao carregar perfil:", err);
        // Fallback para dados do store
        if (user) {
          reset({
            name: user.name || "",
            email: user.email || "",
            phone: "",
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          });
          setPhotoPreview(user.photoUrl || null);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Abre o file picker para selecionar foto.
   */
  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Processa a selecao de foto.
   */
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Valida tipo de arquivo
    if (!file.type.startsWith("image/")) {
      toast.error({
        title: "Atencao",
        description: "Selecione uma imagem valida",
      });
      return;
    }

    // Valida tamanho (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error({
        title: "Atencao",
        description: "A imagem deve ter no maximo 5MB",
      });
      return;
    }

    setSelectedPhoto(file);

    // Cria preview
    const reader = new FileReader();
    reader.onload = event => {
      setPhotoPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  /**
   * Salva as alteracoes do perfil.
   */
  const onSubmit = async (data: ProfileFormData) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const result = await profileService.updateProfile({
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        currentPassword: data.currentPassword || undefined,
        newPassword: data.newPassword || undefined,
        photo: selectedPhoto || undefined,
      });

      // Atualiza o usuario no store (isso atualiza a sidebar automaticamente)
      updateUser({
        name: result.name,
        email: result.email,
        photoUrl: result.photoUrl,
      });

      // Atualiza o preview com a nova URL
      if (result.photoUrl) {
        setPhotoPreview(result.photoUrl);
      }

      // Limpa a foto selecionada e os campos de senha apos sucesso
      setSelectedPhoto(null);
      reset({
        name: result.name,
        email: result.email,
        phone: result.phone || "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (err) {
      console.error("Erro ao atualizar perfil:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <PageContainer title="Meu Perfil" description="Visualize e edite suas informacoes pessoais">
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer title="Meu Perfil" description="Visualize e edite suas informacoes pessoais">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Card da Foto */}
        <Card>
          <CardHeader>
            <CardTitle>Foto de Perfil</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="relative cursor-pointer group" onClick={handlePhotoClick}>
              <Avatar
                variant="rounded"
                size="xl"
                src={photoPreview || undefined}
                alt={user?.name || "Usuario"}
                initials={user?.name?.charAt(0).toUpperCase()}
                className="w-32 h-32 text-4xl"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-8 h-8 text-white" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Clique na imagem para alterar a foto</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </CardContent>
        </Card>

        {/* Card dos Dados Pessoais */}
        <Card>
          <CardHeader>
            <CardTitle>Dados Pessoais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" {...register("name")} placeholder="Seu nome completo" />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register("email")} placeholder="seu@email.com" />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input id="phone" {...register("phone")} placeholder="+55 11 99999-9999" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card de Alteracao de Senha */}
        <Card>
          <CardHeader>
            <CardTitle>Alterar Senha</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Senha Atual</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  {...register("currentPassword")}
                  placeholder="Digite sua senha atual"
                />
                {errors.currentPassword && (
                  <p className="text-sm text-destructive">{errors.currentPassword.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">Nova Senha</Label>
                <Input
                  id="newPassword"
                  type="password"
                  {...register("newPassword")}
                  placeholder="Digite a nova senha"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  {...register("confirmPassword")}
                  placeholder="Confirme a nova senha"
                />
                {errors.confirmPassword && (
                  <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Deixe os campos de senha em branco se nao desejar altera-la.
            </p>
          </CardContent>
        </Card>

        {/* Botao de Salvar */}
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Salvar Alteracoes
          </Button>
        </div>
      </form>
    </PageContainer>
  );
};

export default ProfilePage;
