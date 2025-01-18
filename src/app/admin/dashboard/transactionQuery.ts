export interface TransactionQuery {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: string;
  transactionCategoryName?: string;
  transactionCategoryCode?: string;
  transactionFeatureName?: string;
  transactionFeatureCode?: string;
  transactionRefNo?: string;
  userIdentity?: string;
  transactionStatus?: string;
  senderAccountName?: string;
  receiverAccountName?: string;
  senderWalletNo?: string;
  receiverWalletNo?: string;
  amount?: number;
  userType?: number;
  fromDate?: string;
  toDate?: string;
}
