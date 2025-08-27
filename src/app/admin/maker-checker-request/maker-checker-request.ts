import { QueryModel } from "src/app/shared/common/query.model";

export interface IMakerCheckerRequest {
  id?: any,
  featureCode?: any,
  data?: any,
  remarks?: any,
  createdBy?: any,
  createdDate?: any,
  status?: any,
}

export class IMakerCheckerRequestFilter extends QueryModel {
  searchText?: string | number | null;
  featureCode?: string | any;
  createdBy?: string | any;
  fromDate?: any | null;
  toDate?: any | null;
}
