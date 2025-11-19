import { QueryModel } from 'src/app/shared/common/query.model';

export interface ISettlementConfiguration {
  id: number;
  settlementType: string;
  settlementTypeCode: string;
  userType: number;
  settlementFrequency: number;
  settlementDay: number;
  settlementTime: string;
  minimumAmount: number;
  maximumAmount: number;
  isActive: boolean;
  settlementMethod: number;
  bankAccountId: number | null;
  walletId: number | null;
  description: string | null;
}

// Interface matching the actual API response
export interface ISettlementConfigurationResponse {
  id: number;
  configurationName: string;
  description: string;
  transactionFeatureCode: string;
  liabilityAccountId: number;
  tcsAccountId: number;
  settlementTransactionFeeInPercentage: number;
  status: boolean;
  createdBy: string;
  updatedBy: string | null;
  approvedBy: string;
  createdDate: string;
  updatedDate: string;
  approvedDate: string;
  version: number | null;
  ddlVersion: number | null;
  // Extended properties for display purposes
  liabilityAccountName?: string;
  tcsAccountName?: string;
}

export class ISettlementConfigurationFilter extends QueryModel {
  featureCode?: string;
  configurationName?: string;
  fromGlAccount?: number;
  toGlAccount?: number;
  status?: string;
}

export enum UserType {
  Distributor = 4,
  Agent = 3,
  Merchant = 2,
  Customer = 1,
}

export enum SettlementFrequency {
  Daily = 101,
  Weekly = 102,
  Monthly = 103,
  Quarterly = 104,
  Yearly = 105,
}

export enum SettlementMethod {
  BankTransfer = 201,
  WalletTransfer = 202,
  Cash = 203,
}
