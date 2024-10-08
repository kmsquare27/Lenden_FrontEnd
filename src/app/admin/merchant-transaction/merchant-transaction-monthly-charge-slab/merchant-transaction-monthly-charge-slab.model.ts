import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantTransactionMonthlyChargeSlab {
  monthlyTotalMerchantTransactionMinCount?: any;
  monthlyTotalMerchantTransactionMaxCount?: any;
  monthlyTotalMerchantTransactionMinAmount?: any;
  monthlyTotalMerchantTransactionMaxAmount?: any;
  chargeValueInPercent?: any;
  userType?: any;
  groupCode?: any;
}

export class IMerchantTransactionMonthlyChargeSlabFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  selectorName?: any | null;
  selectorCode?: any | null;
}

