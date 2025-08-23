export interface AggregatorTransactionSummaryResponse {
  responseCode:    string;
  responseMessage: string;
  data:            Data;
}

export interface Data {
  totalUnReconciledTransactions:       number;
  aggregatorTransactionSummaryDTOList: AggregatorTransactionSummaryDTOList[];
  euphoriaTransactionDataList:         EuphoriaTransactionDataList[];
}

export interface AggregatorTransactionSummaryDTOList {
  transactionFeatureCode: string;
  transactionFeatureName: string;
  totalCount:             number;
  totalAmount:            number;
  billAmount:             number;
  successCount:           number;
  successAmount:          number;
  pendingCount:           number;
  pendingAmount:          number;
  failedCount:            number;
  failedAmount:           number;
  totalUnReconciledCount: number;
}

export interface EuphoriaTransactionDataList {
  billerName:        null | string;
  totalAmount:       number;
  totalCount:        number;
  successCount:      number;
  successAmount:     number;
  billerFeatureCode: null | string;
  pendingCount:      number;
  pendingAmount:     number;
  refundCount:       number;
  refundAmount:      number;
}
