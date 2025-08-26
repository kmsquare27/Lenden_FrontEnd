import { QueryModel } from "src/app/shared/common/query.model";

export interface ICustomer {
  id?: number | any;
  referralCode?: string;
  userIdentity?: string;
  email: string;
  phoneNo?: string;
  customerNid?: any;
  accountStatus: boolean | number | string;
  displayName: string | null;
}

export type NewCustomer = Omit<ICustomer, 'id'> & { id: null };

export class ICustomerFilter extends QueryModel {
  userIdentity?: string | null;
  phoneNo?: string | null;
  customerNid?: string | null;
  name?: string | null;
  status?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
}

export class ICustomerFeedbackFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  rating?: any | null;
}

export class ICustomerActivityLogFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  userIdentity?: any | null;
  activityTypeName?: any | null;
  activityTypeCode?: any | null;
  activityStatusCode?: any | null;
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

export interface CustomerListConfig {
  showStatusFilter: boolean;
  defaultStatus?: KycStatus;
  title: string;
}

export class CustomerFilter extends QueryModel {
  status?: KycStatus | null;
  userIdentity?: string | null;
  nid?: string | null;
  dob?: Date | null;
  fromDate?: Date | null;
  toDate?: Date | null;
}

export const CUSTOMER_LIST_CONFIGS: {
  [key: string]: CustomerListConfig;
} = {
  all: {
    showStatusFilter: true,
    title: 'All Customers',
  },
  pending: {
    showStatusFilter: false,
    defaultStatus: KycStatus.KYC_SUBMITTED,
    title: 'Pending Customers',
  },
  // approved: {
  //   showStatusFilter: false,
  //   defaultStatus: KycStatus.KYC_APPROVED,
  //   title: 'Approved Customers',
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
