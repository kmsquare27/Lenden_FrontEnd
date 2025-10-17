import { formatDate } from 'src/app/shared/common/common.constant';
import { QueryModel } from 'src/app/shared/common/query.model';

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

export class IAggregatorReportFilter extends QueryModel {
  billerid?: string | null;
  fromWalletAccount?: string | null;
  transactionCategoryCode?: string | null;
  transactionFeatureCode?: string | null;
  fromDate?: string = formatDate(
    new Date(new Date().setDate(new Date().getDate() - 30))
  );
  toDate?: string = formatDate(new Date());
  // toWalletAccount?: string;

  transactionRefNo?: string | null;
  transactionStatus?: string | null;
  amount?: string | null;

  isReconcile?: boolean | null;
}

export const TRANSACTION_STATUS = [
  { value: 'SUCCESS', label: 'Success' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'REVERSE', label: 'Reverse' },
];

export const RECONCILIATION_STATUS = [
  { value: true, label: 'Reconciled' },
  { value: false, label: 'No Reconciled' },
];
