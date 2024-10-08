import { QueryModel } from "src/app/shared/common/query.model";

export interface ICustomerGroup { }

export class ICustomerGroupFilter extends QueryModel {
  groupName?: any;
  groupCode?: any;
  transactionCategoryCode?: string | null;

}

