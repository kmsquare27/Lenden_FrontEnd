import { QueryModel } from 'src/app/shared/common/query.model';

export interface IGroup {
  id?: number;
  groupCode?: string;
  groupName?: string;
  userType?: number;
  createdDate?: Date;
  updatedDate?: Date;
}

export class IGroupFilter extends QueryModel {
  groupCode?: string;
  groupName?: string;
  userType?: number;
  fromDate?: Date;
  toDate?: Date;
}
