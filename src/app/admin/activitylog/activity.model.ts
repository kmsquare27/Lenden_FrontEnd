import { QueryModel } from "src/app/shared/common/query.model";

export interface IActivity {
  id: number
  className: string
  featureName: number
  userName: string
  timestamp: string
  methodName: string

}

export class ActivityFilter extends QueryModel {
  searchString?:string | null;
  featureId?:number | null
  userName?: string | any;
  fromDate?: any | null;
  toDate?: any | null;
}