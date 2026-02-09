/**
 * Status de bug report.
 */
export enum BugReportStatus {
  Created = 0,
  Open = 1,
  Resolved = 2,
}

/**
 * Labels para status de bug report.
 */
export const BugReportStatusLabels: Record<BugReportStatus, string> = {
  [BugReportStatus.Created]: 'Criado',
  [BugReportStatus.Open]: 'Aberto',
  [BugReportStatus.Resolved]: 'Resolvido',
};

/**
 * Interface de bug report retornado pela API.
 */
export interface BugReport {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  tenantId: string | null;
  title: string;
  description: string;
  reportStatus: BugReportStatus;
  created: string;
  updated: string;
}
