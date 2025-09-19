import { QueryModel } from 'src/app/shared/common/query.model';

export class IMerchantActivityLogFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  userIdentity?: any | null;
  activityTypeName?: any | null;
  activityTypeCode?: any | null;
  activityStatusCode?: any | null;
  deviceType?: any | null;
  device?: any | null;
}
export class BankPendingRequestFilter extends QueryModel {
  userIdentity?: string;
}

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

export interface PRAListConfig {
  showStatusFilter: boolean;
  defaultStatus?: KycStatus;
  title: string;
}

export class PRAFilter extends QueryModel {
  status?: KycStatus | null;
  userIdentity?: string | null;
  nid?: string | null;
  dob?: Date | null;
  fromDate?: Date | null;
  toDate?: Date | null;
}

export const PRA_LIST_CONFIGS: {
  [key: string]: PRAListConfig;
} = {
  all: {
    showStatusFilter: true,
    title: 'All PRA',
  },
  pending: {
    showStatusFilter: false,
    defaultStatus: KycStatus.KYC_SUBMITTED,
    title: 'Pending PRA',
  },
  // approved: {
  //   showStatusFilter: false,
  //   defaultStatus: KycStatus.KYC_APPROVED,
  //   title: 'Approved PRA',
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
