import { QueryModel } from "src/app/shared/common/query.model";

export interface ITopupHeadtitleTemplate { }

export class ITopupHeadTitleFilter extends QueryModel {
}
export class ITopupHeadTitleFilterByOperator extends QueryModel {
  operatorType?: any;
}