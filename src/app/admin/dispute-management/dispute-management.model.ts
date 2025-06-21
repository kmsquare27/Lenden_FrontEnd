import { QueryModel } from 'src/app/shared/common/query.model';

export class ComplainFilter extends QueryModel {
  role?: number;
  complainStatus?: string | null;
  complainType?: string | null;
  complainRefNo?: string | null;
  transactionRefNo?: string | null;
  userIdentity?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
  search?: string | null;
}
export interface Role {
  roleId: number;
  roleName: string;
}

export interface AccountData {
  email: string;
  fullName: string;
  username: string;
  phoneNo: string;
  userStatus: number;
  roleList: Role[];
  active: boolean;
}

export interface AccountResponse {
  responseCode: string;
  responseMessage: string;
  data: AccountData;
  authUrl: string | null;
}
