import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantTransactionAmountChargeSlab {
  id?: any;
  minAmount?: any;
  maxAmount?: any;
  fixedChargeValue?: any;
  chargeSelector?: any;
  percentageCharge?: any;
  transactionFeatureCode?: any;
}

export class IMerchantTransactionAmountChargeSlabFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  transactionFeatureName?: any | null;
  transactionFeatureCode?: any | null;
}

