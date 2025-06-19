import { QueryModel } from 'src/app/shared/common/query.model';

export interface ITransactionFeature {
  id: number;
  userType?: number | null;
  transactionFeatureName?: string | null;
  transactionFeatureNameBangla?: string | null;
  transactionFeatureCode?: string | null;
  transactionCategoryCode?: string | null;
  transactionCategoryName?: string | null;
  transactionFeatureIcon?: string | any;
  transactionFeatureDescription?: string | any;
  section?: number | any;
  sequence?: number | any;
  isVisibleInApp?: Boolean;
  isVisibleInWeb?: Boolean;
  isVisibleInUssd?: Boolean;
  isActive?: Boolean;
  createDate?: string | null;
  updateDate?: string | null;
  approvedDate?: string | null;
  fileSource?: string | any;
  rateValueSystem?: string | null;
  isTransactionalFeature?: Boolean;
  agentCommissionRateCard?: string | null;
  distributorCommissionRateCard?: string | null;
  isReversible?: Boolean;
  maxReversibleHours?: number | null;
  coreFeatureId?: number | null;
}

export type NewTransactionFeature = Omit<ITransactionFeature, 'id'> & {
  id: null;
};

export class ITransactionFeatureFilter extends QueryModel {
  transactionCategoryCode?: string | null;
  featureCode?: string | null;
  featureName?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
  isActive?: boolean | null;
  userType?: number | null;
}
