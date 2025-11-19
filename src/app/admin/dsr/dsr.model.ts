import { QueryModel } from 'src/app/shared/common/query.model';

export enum KycStatus {
  KYC_NOT_SUBMITTED = 'KYC_NOT_SUBMITTED',
  KYC_SUBMITTED = 'KYC_SUBMITTED',
  KYC_APPROVED = 'KYC_APPROVED',
  KYC_REJECTED = 'KYC_REJECTED',
  KYC_REVERTED = 'KYC_REVERTED',
}

export interface KycStatusDetail {
  code: number;
  level: string;
  status: KycStatus;
}


export interface DsrListConfig {
  showStatusFilter: boolean;
  defaultStatus?: KycStatus;
  title: string;
}

export class DsrFilter extends QueryModel {
  status?: KycStatus | null;
  userIdentity?: string | null;
  distributorIdentity?: string | null;
  nid?: string | null;
  dob?: Date | null;
  fromDate?: Date | null;
  toDate?: Date | null;
}

export const DSR_LIST_CONFIGS: { [key: string]: DsrListConfig } = {
  all: {
    showStatusFilter: true,
    title: 'All DSOs',
  },
  pending: {
    showStatusFilter: false,
    defaultStatus: KycStatus.KYC_SUBMITTED,
    title: 'Pending DSOs',
  },
  // approved: {
  //   showStatusFilter: false,
  //   defaultStatus: KycStatus.KYC_APPROVED,
  //   title: 'Approved DSRs',
  // },
};

export const KYC_STATUS_MAP: Record<KycStatus, KycStatusDetail> = {
  [KycStatus.KYC_NOT_SUBMITTED]: {
    code: 1,
    level: 'BASIC',
    status: KycStatus.KYC_NOT_SUBMITTED,
  },
  [KycStatus.KYC_SUBMITTED]: {
    code: 2,
    level: 'INTERMEDIATE',
    status: KycStatus.KYC_SUBMITTED,
  },
  [KycStatus.KYC_APPROVED]: {
    code: 3,
    level: 'GRADUATE',
    status: KycStatus.KYC_APPROVED,
  },
  [KycStatus.KYC_REJECTED]: {
    code: 4,
    level: 'REJECTED',
    status: KycStatus.KYC_REJECTED,
  },
  [KycStatus.KYC_REVERTED]: {
    code: 5,
    level: 'REVERTED',
    status: KycStatus.KYC_REVERTED,
  },
};
