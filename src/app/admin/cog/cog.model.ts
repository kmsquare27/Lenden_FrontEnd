import { QueryModel } from "src/app/shared/common/query.model"

export class ICogFilter extends QueryModel {
  transactionFeatureCode?: any;
  featureCode?: any;
  userIdentity?: any;
  featureName?: any;
  providerIdentificationName?: any;
  providerIdentificationCode?: any;
  fromDate?: any | null;
  toDate?: any | null;
  transactionDate?: any |null ;
  format?: any;
  transactionRefNo? : any;
  journalEntryRef? : any;
  cogJournalEntryRef? : any;

}

export class ICogConfig{
    id?:number | null =null;
    txnFeatureCode?:any ;
    txnFeatureName?:any ;
    // featureCode?:any ;
    // featureName?:any ;
    providerIdentificationCode?:any ;
    providerIdentificationName?:any ;
    minAmount?: any;
    maxAmount?: any;
    feePercent?: any;
    maxAmountInPercent?: any;
    feeAmountFlat?: any;
    selectorFlag?: any; //1,2,3,4
    isActive?: boolean;
    isDeleted?: boolean;
    vat?: any;
    rateCardJson?: any;
    // serviceName?:any;
    // runningStatus?:any;
    // cogFactory?:any;
}

export class CogFormEditPayload {
  id?: number | null = null;
  // txnFeatureCode?: any | null = null;
  // txnFeatureName?: any | null = null;
  featureCode?: any | null = null;
  featureName?: any | null = null;
  // providerIdentificationCode?:any | null = null ;
  // providerIdentificationName?:any | null = null ;
  // minAmount?: any | null = null;
  // maxAmount?: any | null = null;
  // feePercent?: any | null = null;
  // maxAmountInPercent?: any | null = null;
  // feeAmountFlat?: any | null = null;
  // selectorFlag?: any | null = null; //1,2,3,4
  isActive?: boolean ;
  // isDeleted?: boolean ;
  // vat?: any | null = null;
  // rateCardJson?: any ;
  serviceName?:any | null = null;
  runningStatus?:any | null = null;
  cogFactory?:any | null = null;
  
}

