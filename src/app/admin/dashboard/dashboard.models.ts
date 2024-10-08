import { QueryModel } from "src/app/shared/common/query.model";

export interface BalanceData {
  balanceType: string
  balanceName: string
  balanceValue: string
}

export interface CustomerEkycData {
  totalCustomer: number
  basicCustomer: number
  ekycCompletedCustomer: number
}


export interface MerchantEkycData {
  totalMerchant: number
  pendingMerchant: number
  firstApproveMerchant: number
  activeMerchant: number
}


export interface CustomerByGenderData {
  ekycCompletedCustomer: number
  maleEkycCompletedCustomer: number
  femaleEkycCompletedCustomer: number
}

export class ICustomerFilter extends QueryModel {
  startDate?: any = "2023-08-9 10:00:00";
  endDate?: any = "2023-08-11 1:00:00";
  fromDate?: any | null;
  toDate?: any | null;
}