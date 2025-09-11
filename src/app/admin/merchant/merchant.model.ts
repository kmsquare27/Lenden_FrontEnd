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

export interface MerchantListConfig {
  showStatusFilter: boolean;
  defaultStatus?: KycStatus;
  title: string;
}

export class MerchantFilter extends QueryModel {
  status?: KycStatus | null;
  userIdentity?: string | null;
  nid?: string | null;
  dob?: Date | null;
  fromDate?: Date | null;
  toDate?: Date | null;
}

export const MERCHANT_LIST_CONFIGS: {
  [key: string]: MerchantListConfig;
} = {
  all: {
    showStatusFilter: true,
    title: 'All Merchants',
  },
  pending: {
    showStatusFilter: false,
    defaultStatus: KycStatus.KYC_SUBMITTED,
    title: 'Pending Merchants',
  },
  // approved: {
  //   showStatusFilter: false,
  //   defaultStatus: KycStatus.KYC_APPROVED,
  //   title: 'Approved Merchants',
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

export interface QrData {
  wallet: string;
  qrImageBase64: string | null;
  qrPaymentBase64: string | null;
  qrImage: string; // Base64 encoded byte[]
}

export interface BulkUploadResponse {
  responseCode: string;
  responseMessage: string;
  data: QrData[];
}

export class PgwMerchantFilter extends QueryModel {
  merchantCode?: string | null;
  merchantWalletNo?: string | null;
}