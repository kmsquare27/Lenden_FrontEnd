export interface AggregatorTransactionSummaryResponse {
  responseCode:    string;
  responseMessage: string;
  data:            Data;
}

export interface Data {
  totalUnReconciledTransactions:       number;
  aggregatorTransactionSummaryDTOList: AggregatorTransactionSummaryDTOList[];
}

export interface AggregatorTransactionSummaryDTOList {
  transactionFeatureCode: null | string;
  transactionFeatureName: null | string;
  numberOfMismatchTransaction: number | null;
  totalCount:             number | null;
  billerTotalCount:       number;
  totalAmount:            number | null;
  billAmount:             number | null;
  billerBillAmount:       number;
  successCount:           number | null;
  successAmount:          number | null;
  billerSuccessCount:     number;
  billerSuccessAmount:    number;
  pendingCount:           number | null;
  billerPendingCount:     number;
  pendingAmount:          number | null;
  billerPendingAmount:    number;
  failedCount:            number | null;
  billerFailedCount:      number;
  failedAmount:           number | null;
  billerFailedAmount:     number;
  totalUnReconciledCount: number | null;
  reconciliationDate:     string;
  status: string;
}
