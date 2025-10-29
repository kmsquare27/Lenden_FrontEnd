import { QueryModel } from 'src/app/shared/common/query.model';

export interface ISubType {
  id?: number;
  subtypeName?: string;
  subtypeCode?: string;
  description?: string;
  isActive?: boolean;
  createdDate?: Date;
  updatedDate?: Date;
}

export class ISubTypeFilter extends QueryModel {
  subtypeName?: string;
  subtypeCode?: string;
  typeId?: number;
  isActive?: boolean;
  fromDate?: Date;
  toDate?: Date;
}
