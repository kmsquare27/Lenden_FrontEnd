import { QueryModel } from 'src/app/shared/common/query.model';

export interface ITransactionCategory {
  id: number | any;
  transactionCategoryCode?: string | null;
  transactionCategoryName?: string | null;
  transactionCategoryDescription?: string | null;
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

export type NewTransactionCategory = Omit<ITransactionCategory, 'id'> & {
  id: null;
};

export class ITransactionCategoryFilter extends QueryModel {
  transactionCategoryCode?: string | any;
  transactionCategoryName?: string | any;
  status?: boolean | any;
  fromDate?: any | null;
  toDate?: any | null;
}
