import { QueryModel } from 'src/app/shared/common/query.model';

export interface IRequestHistory {
  createdOn?: string;
  walletNo?: string;
  walletType?: string;
  name?: string;
  cardNetwork?: string;
  cardType?: string;
  allocatedBank?: string;
  bankStatus?: string;
  requestStatus?: string;
}

export class RequestHistoryFilter extends QueryModel {
  amount?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
  cardNetworkType?: string | null;
  cardType?: string | null;
  userIdentity?: string | null;
  name?: string | null;
  pageName: string = 'REQUEST_STATUS';
}