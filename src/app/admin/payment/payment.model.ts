import { QueryModel } from "src/app/shared/common/query.model";

export interface IBillerCategory {
    id?: any;
    billerType:string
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

export interface IPayment {
    id?: any;
    billerCode:string
    billerName:string
    billerIcon: any
    billerType:string
    aggregatorCode:string
    billerFeatureCode: string
    billerCategoryCode: string
    billerIdentity:any
    // infoCheckRequired: boolean
    infoCheckEndpoint: string
    // billerPaymentRequired:boolean
    makePaymentEndpoint:string
    // paymentStatusRequired: boolean
    paymentStatusEndpoint :string
    // externalNotificationRequired: boolean
    loadInfoEndpoint:string
    tutorialLink:string
    sortingOrder:number
    isActive:boolean
    // billerFeatureName: string
    // userType: any
    // userGroupId: any
}

export class BillerCategoryFilter extends QueryModel {
    categoryCode?: any;
    status?: boolean;
}

export class PaymentFilter extends QueryModel {
    featureCode?: string;
    categoryCode?: string;
}