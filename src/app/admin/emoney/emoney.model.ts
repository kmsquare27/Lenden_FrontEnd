import { QueryModel } from 'src/app/shared/common/query.model';

export interface IEmoneyRequest {}

export class IEmoneyRequestFilter extends QueryModel {
  bankName?: string | any;
  userIdentity?: string | any;
  userType?: string | any;
  fromDate?: any | null;
  toDate?: any | null;
  tnxRefNo?: string | any;
  toAccountNumber?: string | any;
  fromAccountNumber?: string | any;
  routingNumber?: string | any;
  amount?: string | number | any;
  status?: boolean | number | any;
}
