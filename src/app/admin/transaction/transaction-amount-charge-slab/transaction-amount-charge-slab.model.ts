import { QueryModel } from 'src/app/shared/common/query.model';

export interface ITransactionAmountChargeSlab {
  id?: any;
  minAmount?: any;
  maxAmount?: any;
  fixedChargeValue?: any;
  chargeSelector?: any;
  percentageCharge?: any;
  transactionFeatureCode?: any;

  senderGroupCode?: any;
  receiverGroupCode?: any;
}

export class ITransactionAmountChargeSlabFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  transactionFeatureName?: any | null;
  transactionFeatureCode?: any | null;
  userType?: any | null;
  senderGroup?: any | null;
  receiverGroup?: any | null;
}
