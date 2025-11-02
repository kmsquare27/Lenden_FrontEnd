import { QueryModel } from 'src/app/shared/common/query.model';

export interface IDefaultGroupRule {
  id?: number;
  userType?: number;
  merchantCategory?: number;
  merchantTypeId?: number;
  merchantSubtypeId?: number;
  specificity?: number;
  priority?: number;
  groupCode?: string;
  createdDate?: Date;
  updatedDate?: Date;
}

export class IDefaultGroupRuleFilter extends QueryModel {
  userType?: number;
  merchantCategory?: number;
  merchantTypeId?: number;
  merchantSubtypeId?: number;
  groupCode?: string;
  fromDate?: Date;
  toDate?: Date;
}
