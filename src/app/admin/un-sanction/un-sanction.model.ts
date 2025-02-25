import { QueryModel } from 'src/app/shared/common/query.model';

export interface IUNSanctionedUser {
  id: number;
  nid: string | null;
  phoneNumber: string | null;
  unscrStartDate: string | null;
  unscrEndDate: string | null;
  status: boolean | null;
  createDate?: string | null;
  updateDate?: string | null;
  approvedDate?: string | null;
}

export type NewUNSanctionedUser = Omit<IUNSanctionedUser, 'id'> & {
  id: null;
};

export class IUNSanctionedUserFilter extends QueryModel {
  nid?: string | null;
  phoneNumber?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
  status?: boolean | null;
}
