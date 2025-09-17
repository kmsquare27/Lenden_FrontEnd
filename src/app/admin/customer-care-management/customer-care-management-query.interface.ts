import { KYCStatus } from "src/app/shared/common/common.constant";
import { UserType } from "../transaction/commision-config/commission-config.model";
import { IQueryModel } from "src/app/shared/common/query.model";

export interface ICustomerCareQueryModel extends IQueryModel {
  userType?: UserType | null;
  userIdentity?: number | null;
  nid?: number | null;
  userLevel?: KYCStatus | null;
  dob?: Date | null;
  fromDate?: Date | string | null;
  toDate?: Date | string | null;
}
