import { QueryModel } from 'src/app/shared/common/query.model';

export interface ISanctionStateOption {
  code: number;
  description: string;
  key: string;
}

export interface ISanctionRemarksOption {
  key: string;
  value: string;
}

export interface IUNSanctionedUser {
  id?: number | null;
  nid?: string | null;
  phoneNumber?: string | null;
  name?: string | null;
  status?: boolean | null;
  sanctionState?: number | null;
  sanctionStateDescription?: string | null;
  sanctionScreeningResponse?: any | null;
  sanctionScreeningResponseRaw?: string | null;
  nationality?: string | null;
  remarks?: string | null;
  availableStateOptions?: ISanctionStateOption[] | null;
  availableRemarksOptions?: ISanctionRemarksOption[] | null;
  unscrStartDate?: Date | null;
  unscrEndDate?: Date | null;
  createDate?: string | null;
  updateDate?: string | null;
  approvedDate?: string | null;
}

export type NewUNSanctionedUser = Omit<IUNSanctionedUser, 'id'> & {
  id: null;
};

export interface IUNSanctionEditPayload {
  phoneNumber: string;
  sanctionState: number;
  remarks?: string | null;
}

export class IUNSanctionedUserFilter extends QueryModel {
  nid?: string | null;
  phoneNumber?: string | null;
  status?: boolean | null;
  sanctionState?: number | null;
}
