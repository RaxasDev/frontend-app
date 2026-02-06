import { apiClient } from '../api';

/**
 * Dados para atualizar o perfil.
 */
export interface UpdateProfileRequest {
  name: string;
  email: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
  photo?: File;
}

/**
 * Resposta da atualizacao de perfil.
 */
export interface UpdateProfileResponse {
  id: string;
  name: string;
  email: string;
  phone?: string;
  photoUrl?: string;
}

/**
 * URL base para endpoints de perfil.
 */
const PROFILE_BASE_URL = '/profile';

/**
 * Servico para gerenciamento de perfil do usuario.
 */
export const profileService = {
  /**
   * Atualiza o perfil do usuario.
   * @param data - Dados do perfil.
   * @returns Dados atualizados do usuario.
   */
  updateProfile: async (data: UpdateProfileRequest): Promise<UpdateProfileResponse> => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('email', data.email);

    if (data.phone) {
      formData.append('phone', data.phone);
    }
    if (data.currentPassword) {
      formData.append('currentPassword', data.currentPassword);
    }
    if (data.newPassword) {
      formData.append('newPassword', data.newPassword);
    }
    if (data.photo) {
      formData.append('photo', data.photo);
    }

    const response = await apiClient.put<UpdateProfileResponse>(
      PROFILE_BASE_URL,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  /**
   * Obtem o perfil do usuario atual.
   * @returns Dados do perfil.
   */
  getProfile: async (): Promise<UpdateProfileResponse> => {
    const response = await apiClient.get<{ data: UpdateProfileResponse }>(PROFILE_BASE_URL);
    return response.data.data;
  },
};

export default profileService;
