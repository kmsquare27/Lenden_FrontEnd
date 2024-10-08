import { QueryModel } from "src/app/shared/common/query.model";

export class IMerchantActivityLogFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  userIdentity?: any | null;
  activityTypeName?: any | null;
  activityTypeCode?: any | null;
  activityStatusCode?: any | null;
  deviceType?: any | null;
  device?: any | null;
}
export class BankPendingRequestFilter extends QueryModel {
    userIdentity?: string;
  }
  
