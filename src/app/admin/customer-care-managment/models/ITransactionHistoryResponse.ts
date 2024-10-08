export interface ITransactionHistoryResponse {
  transactionRef: string;
  transactionFeatureName: string;
  transactionStatus: string;
  userIdentity: string;
  transactionAmount: number;
  transactionDate: string;
  senderName: string;
  receiverName: string;
  receiverWalletAccount: string;
  remarks: string;
  charge:number;
  txnTitle: string;
  grandTotal:number;
  dynamicDetails: string;
  chargeBearer: string;
  bankTransactionId: string;
  sessionId: string;
}
