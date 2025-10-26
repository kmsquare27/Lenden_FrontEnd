import { QueryModel } from 'src/app/shared/common/query.model';

export interface IGroupAssign {
  id?: number;
  userId?: string;
  groupCode?: string;
  active?: boolean;
  createdDate?: Date;
  updatedDate?: Date;
}

export class IGroupAssignFilter extends QueryModel {
  userId?: string;
  groupCode?: string;
  active?: boolean;
  fromDate?: Date;
  toDate?: Date;
}
