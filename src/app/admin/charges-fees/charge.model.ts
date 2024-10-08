import { QueryModel } from "../../shared/common/query.model"

export interface ICharge {
    id: number;
    transactionCategoryCode: string;
    transactionFeatureCode: string;
    vat: number;
    vatGlAccountNo: string;
    chargeAmountFlat: number;
    chargeAmountInPercent: number;
    chargeAmountSelectorFlag: number;
    chargeGlAccountNo: string;
    feeAmountFlat: number;
    feeAmountInPercent: number;
    feeAmountSelectorFlag: number;
    feeGlAccountNo: string;
    isActive: boolean;
    status: string;
    minMonthlyTransactionAmount?: string;
    maxMonthlyTransactionAmount?: string;
    userType?: any;
    userGroupId?: any;
}

export class ChargeFilter extends QueryModel {
    transactionCategoryCode?:string | null;
    transactionFeatureCode?:string | null;   
}
  