import { QueryModel } from 'src/app/shared/common/query.model';

export class MultiWalletFeatureConfigFilter extends QueryModel {
  featureName?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
}

export class MultiWalletFeatureConfigList {
  id?: any | null;
  featureName?: any | null;
  featureCode?: any | null;
}
