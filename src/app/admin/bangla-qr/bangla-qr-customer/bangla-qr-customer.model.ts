import { QueryModel } from "src/app/shared/common/query.model";

export interface IBanglaQrCustomerTransaction {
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


export class BanglaQrCustomerTransactionFilter extends QueryModel {
  transactionAmount?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
  transactionRefNo?: string | null;
  retrievalReferenceNumber?: string | null;
  transactionStatus?: number | null;
  acquirerAccount?: string | null;
  acquirerAccountName?: string | null;
  issuerAccount?: string | null;
  issuerAccountName?: string | null;
  pocketRole?: number;
}
