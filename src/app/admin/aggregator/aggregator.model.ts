import { QueryModel } from "src/app/shared/common/query.model";

export interface IAggregator { }

export class IAggregatorFilter extends QueryModel {
  aggregatorName?: any;
  aggregatorCode?: any;
}