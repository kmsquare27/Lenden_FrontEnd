export enum TransactionStatus {
  Success = "SUCCESS",
  Failed = "FAILED",
}

export interface AggregatorTransactionMismatchDataResponse {
  responseCode:    string;
  responseMessage: string;
  data:            AggregatorTransactionMismatchResponse;
}

export interface AggregatorTransactionMismatchResponse {
  currentPage: number;
  pageSize:    number;
  totalItems:  number;
  totalPages:  number;
  data:        AggregatorTransactionMismatch[];
}

export interface AggregatorTransactionMismatch {
  id:                               number;
  featureCode:                      string;
  featureName:                      string;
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
  transactionStatus:                string | null;
  middlewareTransactionStatus:      string | null;
  middlewareTransactionDate:        Date | null;
  transactionDate:                  Date | null;
  reconciliationDate:               Date | null;
  createdAt:                        Date | null;
  acknowledged:                     boolean;
  remarks:                          string | null;
  acknowledgedAt:                   Date | null;
  acknowledgedBy:                   Date | null;
  version:                          number | null;
}



