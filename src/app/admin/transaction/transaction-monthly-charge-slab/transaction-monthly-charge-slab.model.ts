import { QueryModel } from "src/app/shared/common/query.model";

export interface ITransactionMonthlyChargeSlab {
  monthlyTotalTransactionMinCount?: any;
  monthlyTotalTransactionMaxCount?: any;
  monthlyTotalTransactionMinAmount?: any;
  monthlyTotalTransactionMaxAmount?: any;
  chargeValueInPercent?: any;
  userType?: any;
  groupCode?: any;
}

export class ITransactionMonthlyChargeSlabFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  selectorName?: any | null;
  selectorCode?: any | null;

}

