import { QueryModel } from "src/app/shared/common/query.model";

export interface ICustomerGroup { }

export class IBanglaQrCodeList extends QueryModel {
  merchantNumber?:  any | null;
  accountType?: any | null;
}
