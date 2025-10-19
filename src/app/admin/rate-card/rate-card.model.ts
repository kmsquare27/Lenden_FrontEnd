import { QueryModel } from 'src/app/shared/common/query.model';

export interface IRateCard {}

export class IRateCardFilter extends QueryModel {
  name?: any;
  active?: any;
  isActive?: any;
  rateCardCode?: any;
  transactionFeatureCode?: any;
}
