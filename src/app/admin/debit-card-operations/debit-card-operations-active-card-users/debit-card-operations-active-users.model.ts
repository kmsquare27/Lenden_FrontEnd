import { QueryModel } from 'src/app/shared/common/query.model';

export interface ICardActivityObj {
  createdOn?: string;
  walletNo?: string;
  walletType?: string;
  name?: string;
  cardNetwork?: string;
  cardType?: string;
  allocatedBank?: string;
  bankStatus?: string;
  requestId?: string;
  id?: number;
  cardActivityStatus?: string;
}

export class RequestHistoryFilter extends QueryModel {
  amount?: any | null;
  fromDate?: string | null;
  toDate?: string | null;
  cardNetworkType?: string | null;
  cardType?: string | null;
  userIdentity?: string | null;
  cardActivityState?: string | null;
}
