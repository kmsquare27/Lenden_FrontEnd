import { QueryModel } from 'src/app/shared/common/query.model';

export interface IPrefundRequest {
  id?: number;
  tnxRefNo?: string;
  fromAccountNumber?: string;
  toAccountNumber?: string;
  amount?: number;
  bankName?: string;
  branchName?: string;
  accountName?: string;
  routingNumber?: string;
  createdDate?: string;
  approvedDate?: string;
  userIdentity?: string;
  status?: number;
  remarks?: string;
  updatedBy?: string;
}

export class PrefundRequestFilter extends QueryModel {
  bankName?: string | any;
  userIdentity?: string | any;
  fromDate?: any | null;
  toDate?: any | null;
  tnxRefNo?: string | any;
  toAccountNumber?: string | any;
  fromAccountNumber?: string | any;
  routingNumber?: string | any;
  amount?: string | number | any;
  glToGlTransferConfigurationId?: number | any;
  status?: number | any;
}

export interface IPrefundCreateRequest {
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  bankName: string;
  branchName: string;
  accountName: string;
  routingNumber: string;
  remarks?: string;
}
