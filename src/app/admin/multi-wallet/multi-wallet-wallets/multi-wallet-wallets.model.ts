import { QueryModel } from 'src/app/shared/common/query.model';

export class MultiWalletFeatureConfigFilter extends QueryModel {
  walletName?: any | null;
  userType?: any | null;
  status?: any | null;
}

export class MultiWalletFeatureConfigList {
  id?: any | null;
  featureName?: any | null;
  featureCode?: any | null;
}

export class IMappedResponseList {
  key?: string;
  value?: string;
  code?: string;
}
