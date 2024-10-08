import { QueryModel } from "src/app/shared/common/query.model";

export interface ITermsCondition {
  instructionCode : any;
  userType: string;
  description: string;
}

export type NewTermsCondition = Omit<ITermsCondition, 'id'> & { id: null };

export class ITermsConditionFilter extends QueryModel {
  userType?: any;
}
