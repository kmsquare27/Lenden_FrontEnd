import { QueryModel } from 'src/app/shared/common/query.model';

export interface ICategory {
  id?: number;
  categoryName?: string;
  categoryCode?: string;
  description?: string;
  isActive?: boolean;
  createdDate?: Date;
  updatedDate?: Date;
}

export class ICategoryFilter extends QueryModel {
  categoryName?: string;
  categoryCode?: string;
  isActive?: boolean;
  fromDate?: Date;
  toDate?: Date;
}
