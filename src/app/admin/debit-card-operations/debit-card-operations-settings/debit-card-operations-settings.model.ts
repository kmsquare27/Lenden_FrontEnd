import { QueryModel } from "src/app/shared/common/query.model";

export interface IConfiguredBankList {
  id?: number;
  cardNetworkType?: string;
  clientBankName?: string;
  atmWithdrawalCharge?: number;
  cardCharge?: number;
  deliveryCharge?: number;
  subscriptionCharge?: number;
  chargeDeductionPeriod?: string;
  isActive?: string;
  isDropDownActive?: boolean
}

export class RequestHistoryFilter extends QueryModel {
    amount?: any | null;
    fromDate?: any | null;
    toDate?: any | null;
    cardNetworkType?: string | null;
    bankName?: string | null;
    userIdentity?: string | null;
  }
