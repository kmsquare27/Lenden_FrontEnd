import { QueryModel } from 'src/app/shared/common/query.model';

export interface IType {
  id?: number;
  typeName?: string;
  typeCode?: string;
  description?: string;
  isActive?: boolean;
  createdDate?: Date;
  updatedDate?: Date;
}

export class ITypeFilter extends QueryModel {
  typeName?: string;
  typeCode?: string;
  isActive?: boolean;
  fromDate?: Date;
  toDate?: Date;
}
