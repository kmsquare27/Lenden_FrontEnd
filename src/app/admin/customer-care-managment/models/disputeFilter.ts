import { QueryModel } from "src/app/shared/common/query.model";

export class DisputeFilter extends QueryModel {
  // fromDate?: any | null;
  // toDate?: any | null;
  transactionRefNo?: string | null;
  transactionStatus?: boolean | null;
  userIdentity?: string | null;
  // senderWalletNo?: string | null;
  // receiverWalletNo?: string | null;
}


export class DepositAddMoneyFilter extends QueryModel {
  transactionRef?: string | null;
}
