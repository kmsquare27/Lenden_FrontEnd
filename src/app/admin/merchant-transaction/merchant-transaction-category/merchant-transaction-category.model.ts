import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantTransactionCategory {
  id: number | any;
  transactionCategoryCode?: string | null;
  transactionCategoryName?: string | null;
  transactionCountMonthlyLimit?: string | any;
  transactionAmountMonthlyMaxLimit?: string | any;
  transactionCountDailyLimit?: string | any;
  transactionAmountDailyMaxLimit?: string | any;
  isVisibleCategory?: boolean | null;
  isActive?: boolean | null;
  createdDate?: string | null;
  updatedDate?: string | null;
  approvedDate?: string | null;
}

export type NewMerchantTransactionCategory = Omit<IMerchantTransactionCategory, 'id'> & { id: null };

export class IMerchantTransactionCategoryFilter extends QueryModel {
  transactionCategoryCode?: string | any;
  transactionCategoryName?: string | any;
  status?: boolean | any;
  fromDate?: any | null;
  toDate?: any | null;
}

