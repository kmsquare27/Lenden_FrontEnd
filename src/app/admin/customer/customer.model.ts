import { QueryModel } from "src/app/shared/common/query.model";

export interface ICustomer {
  id?: number | any;
  referralCode?: string;
  userIdentity?: string;
  email: string;
  phoneNo?: string;
  customerNid?: any;
  accountStatus: boolean | number | string;
  displayName: string | null;
}

export type NewCustomer = Omit<ICustomer, 'id'> & { id: null };

export class ICustomerFilter extends QueryModel {
  userIdentity?: string | null;
  phoneNo?: string | null;
  customerNid?: string | null;
  name?: string | null;
  status?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
}

export class ICustomerFeedbackFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  rating?: any | null;
}

export class ICustomerActivityLogFilter extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
  userIdentity?: any | null;
  activityTypeName?: any | null;
  activityTypeCode?: any | null;
  activityStatusCode?: any | null;
}