import { QueryModel } from 'src/app/shared/common/query.model';
export interface ITransactionHistory {
  createdOn?: string;
  walletNo?: string;
  walletType?: string;
  name?: string;
  bankName?: string;
  id?: number;
  transactionAmount?: number;
  channel?: string;
  charge?: number;
  transactionStatus?: string;
  cardAccountNumber?: string;
  vat?: number;
  transactionId?: string;
  atmWithdrawalCharge?: number;
  cardNetworkType?: string;
}

export class TransactionHistoryFilter extends QueryModel {
  fromDate?: string | null;
  toDate?: string | null;
  userIdentity?: string | null;
}
