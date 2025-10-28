import { QueryModel } from 'src/app/shared/common/query.model';

export class ComplainFilter extends QueryModel {
  role?: number | null;
  complainStatus?: string | null;
  complainType?: string | null;
  complainRefNo?: string | null;
  transactionRefNo?: string | null;
  userIdentity?: string | null;
  fromDate?: string | Date | null;
  toDate?: string | Date | null;
  search?: string | null;

  constructor(
    pageNumber: number = 0,
    pageSize: number = 10,
    sortBy: string = 'createdDate',
    sortOrder: 'asc' | 'desc' = 'desc',
    role?: number | null,
    fromDate?: string | Date | null,
    toDate?: string | Date | null,
    complainStatus?: string | null
  ) {
    super(pageNumber, pageSize, sortBy, sortOrder);
    this.role = role;
    this.fromDate = fromDate;
    this.toDate = toDate;
    this.complainStatus = complainStatus;
  }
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
