import { QueryModel } from 'src/app/shared/common/query.model';

export interface IUNSanctionedUser {
  nid: string;
  phoneNumber: string;
  unscrStartDate: Date;
  unscrEndDate: Date;
  status: boolean;
}

export type NewUNSanctionedUser = Omit<IUNSanctionedUser, 'id'> & {
  id: null;
};

export class IUNSanctionedUserFilter extends QueryModel {
  nid?: string | null;
  phoneNumber?: string | null;
  fromDate?: Date | null;
  toDate?: Date | null;
  status?: boolean | null;
}
