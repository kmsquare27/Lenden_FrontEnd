import { KYCStatus, UserType } from 'src/app/shared/common/common.constant';
import { IQueryModel } from 'src/app/shared/common/query.model';

export interface ICustomerCareQueryModel extends IQueryModel {
  userType?: UserType | null;
  userIdentity?: string | number | null;
  nid?: string | number | null;
  userLevel?: KYCStatus | null;
  dob?: Date | string | null;
  fromDate?: Date | string | null;
  toDate?: Date | string | null;
  businessName?: string | null;
}
