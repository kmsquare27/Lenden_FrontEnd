import { QueryModel } from 'src/app/shared/common/query.model';

export interface ICommissionConfig {
  id: number;
  transactionFeatureName: string;
  transactionFeatureCode: string;
  userType: number;
  fixedCommissionValue: number;
  percentageCommission: number;
  commissionSelector: number;
  paymentType: number;
  paymentDays: number;
  isActive: boolean;
  slabMinimumAmount: number;
  slabMaximumAmount: number;
  isWalletTransferRequired: boolean;
  multiWalletId: number | null;
  commissionRateCard: string | null;
}

export class ICommissionConfigFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  selectorName?: any | null;
  selectorCode?: any | null;
}

export enum UserType {
  Distributor = 4,
  Agent = 3,
}

export enum CommissionSelector {
  Percentage = 101,
  Fixed = 102,
  Lower = 103,
  Higher = 104,
}

export enum PaymentType {
  Instant = 201,
  Monthly = 202,
  NDays = 203,
}
