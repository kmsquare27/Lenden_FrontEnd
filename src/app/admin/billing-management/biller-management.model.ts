import { QueryModel } from "src/app/shared/common/query.model";

export interface IBillerCategory {
    id?: any;
    billerCategoryCode: string
    billerCategoryName: string
    billerParentCategoryCode: string
    billPaymentAmountMonthlyMinLimit: any
    billPaymentAmountMonthlyMaxLimit: any
    billPaymentAmountDailyMinLimit: any
    billPaymentAmountDailyMaxLimit: any
    userType: any
    userGroupId: any
    billerCategoryIcon: string
    billerCategoryType: string
    isActive: boolean
}

export interface IBiller {
    id?: any;
    billerFeatureName: string
    billerFeatureCode: string
    billerFeatureIcon: any
    billerCategoryCode: string
    userType: any
    userGroupId: any
}

export class BillerCategoryFilter extends QueryModel {
    categoryCode?: any;
    parentCategoryName?: any;
    status?: boolean;
}

export class BillerFilter extends QueryModel {
    featureCode?: string;
    categoryCode?: string;
}