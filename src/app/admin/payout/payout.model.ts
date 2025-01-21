import { QueryModel } from 'src/app/shared/common/query.model';

export class IPayoutMerchantFilter extends QueryModel {
  merchantIdentity?: any;
  settlementStatus?: any = false;
  status?: any = [1, 3];
  glAccountId?: any;
  fromDate?: any;
  toDate?: any;
}

export class IPayoutAggregatorFilter extends QueryModel {
  aggregatorCode?: any;
  fromDate?: any;
  toDate?: any;
}

export class IPayoutRejectedFilter extends QueryModel {
  settlementStatus?: any = false;
  status?: any = 3;
  approvedBy?: any;
  merchantIdentity?: any;
  fromDate?: any;
  toDate?: any;
  approvedFromDate?: any;
  approvedToDate?: any;
}

export class IPayoutReportFilter extends QueryModel {
  merchantIdentity?: any;
  settlementStatus?: any = true;
  status?: any = 4;
  glAccountId?: any;
  fromDate?: any;
  toDate?: any;
  approvedFromDate?: any;
  approvedToDate?: any;
}

export class IPayoutPendingFilter extends QueryModel {
  fromDate?: any;
  toDate?: any;
  glAccountId?: any;
  updatedBy?: any;
  updatedFromDate?: any;
  updatedToDate?: any;
  merchantWallet?: any;
  settlementGroupId: any;
  status: any;
  settlementStatus: any;
}

export class IMerchantRegisteredFilter extends QueryModel {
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
