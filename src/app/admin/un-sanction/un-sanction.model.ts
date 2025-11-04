import { QueryModel } from 'src/app/shared/common/query.model';

export interface IUNSanctionedUser {
  id: number;
  nid: string | null;
  phoneNumber: string | null;
  name?: string | null;
  unscrStartDate: Date | null;
  unscrEndDate: Date | null;
  status: boolean | null;
  sanctionScreeningResponse?: any | null;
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
  status?: boolean | null;
}
