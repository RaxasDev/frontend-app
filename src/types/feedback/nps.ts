/**
 * Tipos de NPS.
 */
export enum NpsType {
  Quarterly = 0,
  Voluntary = 1,
}

/**
 * Labels para tipos de NPS.
 */
export const NpsTypeLabels: Record<NpsType, string> = {
  [NpsType.Quarterly]: 'Trimestral',
  [NpsType.Voluntary]: 'Voluntario',
};

/**
 * Interface de resposta NPS retornada pela API.
 */
export interface NpsResponse {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  tenantId: string | null;
  score: number;
  description: string | null;
  type: NpsType;
  created: string;
}
