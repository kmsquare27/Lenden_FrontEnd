import { QueryModel } from "src/app/shared/common/query.model";

interface IMerchantTransactionLimitConfig {
    id: number;
    transactionCategoryCode: string;
    transactionConfigCode: number;
    transactionTitle: string;
    coolDownPeriodInMinute: number;
    perTransactionMinimumLimit: number;
    perTransactionMaximumLimit: number;
    dailyTransactionAmountLimit: number;
    dailyTransactionCountLimit: number;
    monthlyTransactionAmountLimit: number;
    monthlyTransactionCountLimit: number;
    transactionFeatureCode: string;
    chargeDeductionFlag: string;
    userType: number;
    userGroupId: number;
  }
  
  export class MerchantTransactionLimitConfigModel implements IMerchantTransactionLimitConfig {
    constructor(
      public id: number,
      public transactionCategoryCode: string,
      public transactionConfigCode: number,
      public transactionTitle: string,
      public coolDownPeriodInMinute: number,
      public perTransactionMinimumLimit: number,
      public perTransactionMaximumLimit: number,
      public dailyTransactionAmountLimit: number,
      public dailyTransactionCountLimit: number,
      public monthlyTransactionAmountLimit: number,
      public monthlyTransactionCountLimit: number,
      public transactionFeatureCode: string,
      public chargeDeductionFlag: string,
      public userType: number,
      public userGroupId: number,
      public groupCode: string
    ) {}
  }

  export class limitFilter extends QueryModel {
    transactionTitle?:string;
    transactionCategoryCode?:string;
    transactionFeatureCode?:string;
    transactionConfigCode?:string;
    groupCode?:string;
  }