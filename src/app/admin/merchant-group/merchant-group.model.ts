import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantGroup { }

export class IMerchantGroupFilter extends QueryModel {
  groupName?: any;
  groupCode?: any;
}

