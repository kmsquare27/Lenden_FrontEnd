import { QueryModel } from 'src/app/shared/common/query.model';

export class IDistributorRegisteredFilter extends QueryModel {
  userIdentity?: string | null;
  userType?: string | null;
  walletNo?: string | null;
  phoneNo?: string | null;
  district?: string | null;
  thana?: string | null;
  approvedDate?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
  ownerName?: string | null;
  merchantName?: string | null;
  nationalId?: string | null;
  settlementInDays?: any;
  accountType?: any | null;
  accountSource?: any | null;
}
