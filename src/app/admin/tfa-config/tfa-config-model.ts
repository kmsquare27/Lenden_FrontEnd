import { QueryModel } from "src/app/shared/common/query.model";

export interface ITfaConfig {
}

export class ITfaConfigFilter extends QueryModel {
  tfaFeatureCode?: any;
  fromDate?: any | null;
  toDate?: any | null;
}