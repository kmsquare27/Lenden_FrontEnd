import { QueryModel } from 'src/app/shared/common/query.model';

export interface IAutoPayPolicy {
  id: number | any;
  transactionCategoryCode?: string | null;
  transactionFeatureName?: string | null;
  transactionFeatureCode?: string | null;
  isAutoPayEnabled?: boolean | null;
  maxUsersAllowedToAutoPay?: number | any;
  isLowBalanceNotificationEnabled?: boolean | null;
  notifyBeforeMinutes?: number | any;
  isActive?: boolean | null;
  createdDate?: string | null;
  updatedDate?: string | null;
  approvedDate?: string | null;
}

export type NewAutoPayPolicy = Omit<IAutoPayPolicy, 'id'> & {
  id: null;
};

export class IAutoPayPolicyFilter extends QueryModel {
  transactionCategoryCode?: string | any;
  transactionFeatureCode?: string | any;
  transactionFeatureName?: string | any;
  status?: boolean | any;
  fromDate?: any | null;
  toDate?: any | null;
}
