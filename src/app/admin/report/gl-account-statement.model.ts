// gl-account-statement.model.ts

export interface GlAccountStatementResponse {
  responseCode: string;
  responseMessage: string;
  data: GlAccountStatementData;
}

export interface GlAccountStatementData {
  accountTitle: string;
  glCode: string;
  currentBalance: number;
  closingBalance: number;
  sumDebitAmount: number;
  currency: string;
  transactionHistory: Transaction[];
  statementDateRange: string;
  sumCreditAmount: number;
  accountHolderName: string;
  openingBalance: number;
}

export interface Transaction {
  transactionId: string;
  date: string;
  time: string;
  transactionAmount: {
    debitAmount: number;
    creditAmount: number;
  };
  balance: number;
  narration: string;
}
