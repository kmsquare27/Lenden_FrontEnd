import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantTransactionFeature {
  id: number;
  transactionFeatureName?: string | null;
  transactionFeatureCode?: string | null;
  transactionFeatureIcon?: string | any;
  transactionCategoryCode?: string | null;
  transactionCategoryName?: string | null;
  createDate?: string | null;
  updateDate?: string | null;
  approvedDate?: string | null;
  rateValueSystem?: string | null;
}

export type NewMerchantTransactionFeature = Omit<IMerchantTransactionFeature, 'id'> & { id: null };

export class IMerchantTransactionFeatureFilter extends QueryModel {
  transactionCategoryCode?: string | null;
  featureCode?: string | null;
  featureName?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
}
