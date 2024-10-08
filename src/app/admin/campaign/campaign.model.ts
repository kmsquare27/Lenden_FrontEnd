import { AbstractControl, ValidatorFn } from "@angular/forms";
import { QueryModel } from "src/app/shared/common/query.model";

export const greaterThanZeroValidator: ValidatorFn = (control: AbstractControl) => {
    const value = control.value;

    if (value !== null && value <= 0) {
        return { greaterThanZero: true };
    }

    return null;
};

export class CampaignFilter extends QueryModel {
    campaignStatus?: string | null;
    campaignCategory?: string | null;
    campaignAppliedCategory?: string | null;
    ownership?: string | null;
    toDate?: any | null;
    fromDate?: any | null;
    campaignNameOrId?: string | null;
}

export interface Campaign {
    id: number;
    campaignId: string;
    campaignName: string;
    merchantId: string;
    campaignAppliedCategory: string; //service
    ownershipCode: number;
    campaignCategory: number; //category
    offerAppliedAsValue: number;
    limitAmount: number;
    startDate: string;
    endDate: string;
    minTransactionAmount: number;
    campaignStatus?: number;
    offerAppliedAsType: number;
    merchantIdentityList?: any;
    perTransactionLimit?: number;
}

export interface CampaignTransactionHistory {
    id: number;
    campaignId: string;
    campaignName: string;
    campaignAppliedCategory: string;
    ownershipCode: number;
    cashbackCategory: number;
    calculatedOfferAmount: number;
    pocketPaysAmount: number;
    merchantPaysAmount: number;
    offerUtilizationDate: string;
    transactionAmount: number;
    transactionRefNo: string;
    cashBackTransactionRefNo: string;
    transactionFeatureCode: string;
    transactionCategoryCode: string;
    journalEntryRef: string;
    fromWalletAccount: string;
    fromAccountName: string;
    toWalletAccount: string;
    toAccountName: string;
    toUserType: string;
    campaignStatus: number;
    campaignCategory: number;
}

export interface CampaignCategory {
    campaign_category_code: string;
    campaign_category_name: string;
    has_option: boolean;
    options: object[];
}

export interface Status {
    label: string;
    value: number;
}