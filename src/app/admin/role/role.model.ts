import { QueryModel } from 'src/app/shared/common/query.model';

export interface IRole {
  id: any;
  name?: string | any;
  roleName?: string | any;
  isActive: boolean | any;
  createdAt?: Date;
}

export type NewRole = Omit<IRole, 'id'> & { id: null };

export class IRoleFilter extends QueryModel {
  status?: boolean | any;
  name?: string | any;
  // createdAt?: Date;
  fromDate?: any | null;
  toDate?: any | null;
}
