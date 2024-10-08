import { QueryModel } from "src/app/shared/common/query.model";

export interface IBanglaQrMerchantTransaction {
  transactionRef: string
  transactionFeatureName: string
  transactionStatus: string
  number: string
  transactionAmount: number
  qrcode: string
  merchantNumber: string
  accountType: number
  banglaQrCode: string
}

export interface IBanglaQrMerchantTransactionDashboardItem {
  name: string
  total: number
}


export class BanglaQrMerchantTransactionFilter extends QueryModel {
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
