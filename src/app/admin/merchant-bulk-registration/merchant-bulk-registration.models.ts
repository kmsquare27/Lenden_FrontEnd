import { QueryModel } from "src/app/shared/common/query.model"

export class IMerchantBatchInfo extends QueryModel {
  fileName?: string
  status?: number
  createdDate?: string
  createdBy?: string
  fromDate?: any;
  toDate?: any;
  fromCreatedDate?: any
  toCreatedDate?: any
  approvedBy?: any;
  rejectedBy?: any;
  fromApprovedDate?: any;
  toApprovedDate?: any;
  fromRejectedDate?: any;
  toRejectedDate?: any;
}

