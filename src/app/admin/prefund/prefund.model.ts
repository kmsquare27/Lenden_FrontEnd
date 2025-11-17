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
  fromDate?: any | null;
  toDate?: any | null;
  transactionRefNo?: string | any;
  glToGlTransferId?: number | any;
  status?: string | any;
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
