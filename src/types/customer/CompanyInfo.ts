/**
 * Enum de porte da empresa.
 */
export enum CompanySize {
  /** Não informado */
  NotInformed = 0,
  /** Microempresa */
  Micro = 1,
  /** Pequeno porte */
  Small = 2,
  /** Demais (médio/grande) */
  Other = 3,
}

/**
 * Enum de tipo de estabelecimento.
 */
export enum BranchType {
  /** Matriz */
  Headquarter = 1,
  /** Filial */
  Branch = 2,
}

/**
 * Enum de tipo de sócio.
 */
export enum PartnerType {
  /** Pessoa Física */
  Individual = 1,
  /** Pessoa Jurídica */
  Company = 2,
  /** Estrangeiro */
  Foreign = 3,
}

/**
 * Interface para atividade secundária (CNAE).
 */
export interface SecondaryActivity {
  /** Código CNAE (7 digitos, ex: "4541201") */
  code: string;
  /** Descrição da atividade */
  description: string;
}

/**
 * Interface para sócio/administrador (QSA).
 */
export interface Partner {
  /** Nome do sócio */
  name: string;
  /** Tipo de sócio (PF, PJ ou Estrangeiro) */
  type: PartnerType;
  /** Qualificação do sócio */
  qualification: string;
  /** Código da qualificação */
  qualificationCode: number;
  /** Data de entrada na sociedade (ISO string) */
  entryDate: string | null;
  /** País de origem (para sócios estrangeiros) */
  country: string | null;
  /** Nome do representante legal */
  legalRepresentativeName: string | null;
  /** CPF do representante legal */
  legalRepresentativeDocument: string | null;
  /** Qualificação do representante legal */
  legalRepresentativeQualification: string | null;
  /** Faixa etária do sócio */
  ageRange: string | null;
}

/**
 * Interface para informações da empresa (PJ).
 */
export interface CompanyInfo {
  /** Identificador único */
  id: string;
  /** Nome fantasia da empresa */
  tradeName: string | null;
  /** Porte da empresa */
  size: CompanySize;
  /** Tipo de estabelecimento (Matriz ou Filial) */
  branchType: BranchType;
  /** Código CNAE principal (7 digitos, ex: "4541201") */
  mainActivityCode: string;
  /** Descrição do CNAE principal */
  mainActivityDescription: string;
  /** Natureza jurídica */
  legalNature: string;
  /** Data de início das atividades (ISO string) */
  activityStartDate: string | null;
  /** Capital social */
  shareCapital: number;
  /** CNAEs secundários */
  secondaryActivities: SecondaryActivity[];
  /** Sócios e administradores (QSA) */
  partners: Partner[];
}

/**
 * Request para criar informações da empresa.
 */
export interface CreateCompanyInfoRequest {
  /** Nome fantasia da empresa */
  tradeName?: string;
  /** Porte da empresa */
  size: CompanySize;
  /** Tipo de estabelecimento */
  branchType: BranchType;
  /** Código CNAE principal (7 digitos, ex: "4541201") */
  mainActivityCode: string;
  /** Descrição do CNAE principal */
  mainActivityDescription: string;
  /** Natureza jurídica */
  legalNature: string;
  /** Data de início das atividades */
  activityStartDate?: string;
  /** Capital social */
  shareCapital: number;
  /** CNAEs secundários */
  secondaryActivities?: SecondaryActivity[];
  /** Sócios e administradores (QSA) */
  partners?: Partner[];
}

/**
 * Request para atualizar informações da empresa.
 */
export interface UpdateCompanyInfoRequest extends CreateCompanyInfoRequest {}
