import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantTransaction {
    transactionRef: string
    transactionFeatureName: string
    transactionStatus: string
    userIdentity: string
    transactionAmount: number
}

export interface IMerchantTransactionDashboardItem {
    name: string
    total: number
  }
  

export class MerchantTransactionFilter extends QueryModel {
    amount?: any | null;
    fromDate?: any | null;
    toDate?: any | null;
    transactionCategoryName?: string | null;
    transactionCategoryCode?: string | null;
    transactionFeatureCode?: string | null;
    transactionRefNo?: string | null;
    transactionStatus?: boolean | null;
    senderAccountName?: string | null;
    receiverAccountName?: string | null;
    senderWalletNo?: string | null;
    receiverWalletNo?: string | null;
    userIdentity?: string | null;
    receiverWalletAccount?: string | null;

}