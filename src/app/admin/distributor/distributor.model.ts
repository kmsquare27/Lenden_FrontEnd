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

export interface DistributorListConfig {
  showStatusFilter: boolean;
  defaultStatus?: KycStatus;
  title: string;
}

export class DistributorFilter extends QueryModel {
  status?: KycStatus | null;
  userIdentity?: string | null;
  nid?: string | null;
  dob?: Date | null;
  fromDate?: Date | null;
  toDate?: Date | null;
}

export const DISTRIBUTOR_LIST_CONFIGS: {
  [key: string]: DistributorListConfig;
} = {
  all: {
    showStatusFilter: true,
    title: 'All Distributors',
  },
  pending: {
    showStatusFilter: false,
    defaultStatus: KycStatus.KYC_SUBMITTED,
    title: 'Pending Distributors',
  },
  // approved: {
  //   showStatusFilter: false,
  //   defaultStatus: KycStatus.KYC_APPROVED,
  //   title: 'Approved Distributors',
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
