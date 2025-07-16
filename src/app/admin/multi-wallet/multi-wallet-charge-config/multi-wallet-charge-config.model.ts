import { QueryModel } from 'src/app/shared/common/query.model';

export interface IMultiWalletChargeConfigList {
  id?: number;
  featureCode?: string;
  walletId?: number;
  chargeValueInPercent?: number;
  priority?: number;
}

export class MultiWalletChargeConfigFilter extends QueryModel {
  featureCode?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
}

export interface IMappedResponseList {
  key?: string;
  value?: string;
  code?: string;
  userTypeName?: string;
  description?: string;
  userType?: number;
}
