import { QueryModel } from "src/app/shared/common/query.model";

export class IReconciliationMerchantFilter extends QueryModel {
  merchantIdentity?: any;
  transactionRefNo?: any;
  reconcileApprovedStatus?: boolean | any;
}

export class IReconciliationAggregatorFilter extends QueryModel {
  aggregatorCode?: any;
  transactionCategoryCode?: any;
  featureCode?: any;
  transactionRefNo?: any;
  fromDate?: any;
  toDate?: any;
  reconcileApprovedStatus?: boolean | any;
}

export class ITcsReconciliationFilter extends QueryModel {
  institutionCode?: any;
  reconciliationStatusCode?: any;
  fromDate?: any;
  toDate?: any;
}