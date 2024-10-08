import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantTransactionConfigSelector {
  id?: any;
  selectorName?: any;
  transactionFeatureCode?: any;
  transactionCategoryCode?: any;
  senderGroupCode?: any;
  receiverGroupCode?: any;
  channelType?: any;
  createdBy?: any;
  updatedBy?: any;
  approvedBy?: any;
  createdDate?: any;
  updatedDate?: any;
  approvedDate?: any;
  status?: any;
  version?: any;
  ddlVersion?: any;
}


export class IMerchantTransactionConfigSelectorFilter extends QueryModel {
  selectorName?: string | any;
  senderGroupCode?: string | any;
  receiverGroupCode?: string | any;
  transactionCategoryCode?: string | any;
  transactionFeatureCode?: string | any;
  fromDate?: any | null;
  toDate?: any | null;
}
