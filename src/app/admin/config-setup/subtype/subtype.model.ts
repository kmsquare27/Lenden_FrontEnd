import { QueryModel } from 'src/app/shared/common/query.model';

export interface ISubType {
  id?: number;
  subTypeName?: string;
  subTypeCode?: string;
  description?: string;
  isActive?: boolean;
  createdDate?: Date;
  updatedDate?: Date;
}

export class ISubTypeFilter extends QueryModel {
  subTypeName?: string;
  subTypeCode?: string;
  type?:string;
  isActive?: boolean;
  fromDate?: Date;
  toDate?: Date;
}
