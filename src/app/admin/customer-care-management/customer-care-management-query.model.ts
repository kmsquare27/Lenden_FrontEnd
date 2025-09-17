import { QueryModel } from "src/app/shared/common/query.model";
import { UserType } from "../transaction/commision-config/commission-config.model";
import { KYCStatus, KycStatusString } from "src/app/shared/common/common.constant";
import { ITEMS_PER_PAGE } from "src/app/config/pagination.constants";

export class CustomerCareQueryModel extends QueryModel {
  userType?: UserType | null = null;
  userIdentity?: number | null = null;
  nid?: number | null = null;
  userLevel?: KYCStatus | null = null;
  dob?: Date | null = null;
  fromDate?: Date | string | null = null;
  toDate?: Date | string | null = null;

  constructor(
    pageNo: number = 0,
    size: number = ITEMS_PER_PAGE,
    sortby: string = 'id',
    sortOder: string = 'desc'
  ) {
    super(pageNo, size, sortby, sortOder);
  }
}
