import { QueryModel } from 'src/app/shared/common/query.model';

export interface ITransaction {
  transactionDate: string;
  transactionRefNo: string;
  walletAccount: string;
  mobileRechargeNumber: string;
  amount: number;
  charge: number;
  grandTotal: number;
  transactionStatus: string;
  settlementStatus: string;
  transactionRefundStatus: string;
  sslApiResponse: string;
}

export class TransactionFilter extends QueryModel {
  transactionRefNo?: string | null;
  transactionStatus?: string | null;
  settlementStatus?: string | null;
  transactionRefundStatus?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}
