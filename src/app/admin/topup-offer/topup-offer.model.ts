import { QueryModel } from "src/app/shared/common/query.model";

export interface ITopupOfferTemplate { }

export class ITopupOfferFilter extends QueryModel {
  operatorType?: any;
}

export class ITopupOfferDateRange extends QueryModel {
  fromDate?: any | null;
  toDate?: any | null;
}
// export class ITopupHeadTitleFilter extends QueryModel {
//   operatorType?: any;
// }