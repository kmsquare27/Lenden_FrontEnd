import { QueryModel } from "src/app/shared/common/query.model";

export interface IMonthendProcess {
    glAccountId?: number | any;
    glAccountName?: string;
    glAccountCode?: string;
    transactionType: string;
    totalTransactionAmount?: number | any;
  
}

export class IMonthendProcessFilter extends QueryModel {
  viewOnly?: boolean = true;
  startDate?: any;
  endDate?: any;
}
