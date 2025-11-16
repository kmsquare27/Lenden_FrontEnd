import { QueryModel } from "src/app/shared/common/query.model";

export interface ITransaction {
  transactionRef: string
  transactionFeatureName: string
  transactionStatus: string
  userIdentity: string
  transactionAmount: number
}

export interface ITransactionDashboardItem {
  name: string
  total: number
}
export interface ITransactionDashboardItem {
  name: string
  total: number
}


export class TransactionFilter extends QueryModel {
  amount?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
  transactionCategoryName?: string | null;
  transactionCategoryCode?: string | null;
  transactionFeatureCode?: string | null;
  transactionRefNo?: string | null;
  transactionStatus?: boolean | null;
  senderName?: string | null;
  receiverName?: string | null;
  senderWalletNo?: string | null;
  receiverWalletNo?: string | null;
  userIdentity?: string | null;
  userType?: string | null;
  receiverWalletAccount?: string | null;
  cursor?: string | null;
  forward?: boolean;
}

export interface CursorPageResponse<T> {
  pageSize: number;
  prevCursor: string | null;
  nextCursor: string | null;
  data: T[];
}
