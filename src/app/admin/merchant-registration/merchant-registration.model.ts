import {QueryModel} from "src/app/shared/common/query.model";

export interface IMerchantGroup {
}

export class MerchantRegistrationFilter extends QueryModel {
  typeName?: any;
  fromDate?: any | null;
  toDate?: any | null;
}

export class IMerchantRegistration {
  id?: any;
  name?: string;
  code?: string;
}
