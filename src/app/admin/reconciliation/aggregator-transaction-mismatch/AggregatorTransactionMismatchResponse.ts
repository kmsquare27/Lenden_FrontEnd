export interface AggregatorTransactionMismatchDataResponse {
  data: AggregatorTransactionMismatchResponse;
  responseCode: string;
  responseMessage: string;
}

export interface AggregatorTransactionMismatchResponse {
  currentPage: number;
  pageSize:    number;
  totalItems:  number;
  totalPages:  number;
  data:        AggregatorTransactionMismatch[];
}

export interface AggregatorTransactionMismatch {
  id:                               number | null;
  featureName:                      string | null;
  featureCode:                      string | null;
  aggregatorRefId:                  string | null;
  middlewareAggregatorRefId:        string | null;
  billerTransactionRefNo:           string | null;
  middlewareBillerTransactionRefNo: string | null;
  transactionRefNo:                 string | null;
  middlewareRedDotTransactionRefNo: string | null;
  walletAccount:                    string | null;
  middlewareWalletAccount:          string | null;
  transactionAmount:                number | null;
  middlewareTransactionAmount:      number | null;
  transactionStatus:                TransactionStatus;
  middlewareTransactionStatus:      TransactionStatus;
  middlewareTransactionDateStr:     Date | null;
  transactionDate:                  Date | null;
  mismatchReason:                   null | null;
  reconciliationDate:               null | null;
  createdAt:                        Date | null;
  resolved:                         boolean | null;
  resolutionNotes:                  null | null;
  resolvedAt:                       null | null;
  resolvedBy:                       null | null;
  version:                          number | null;
}

export enum TransactionStatus {
  Success = "SUCCESS",
  Failed = "FAILED",
}

