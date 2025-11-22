import { QueryModel } from 'src/app/shared/common/query.model';

export class ISettlementMerchantFilter extends QueryModel {
  merchantIdentity?: any;
  transactionRefNo?: any;
  settlementStatus?: boolean | any;
  settlementApprovedStatus?: boolean | any;
  fromDate?: any | null;
  toDate?: any | null;
}

export class ISettlementAggregatorFilter extends QueryModel {
  aggregatorCode?: any;
  transactionCategoryCode?: any;
  featureCode?: any;
  transactionRefNo?: any;
  fromDate?: any;
  toDate?: any;
  settlementStatus?: boolean | any;
}

export class IDisputeTransactionFilter extends QueryModel {
  transactionCategoryCode?: string | null;
  transactionFeatureCode?: string | null;
  transactionRefNo?: string | null;
}
