import {QueryModel} from "src/app/shared/common/query.model";

export interface IMerchantGroup {
}

export class JournalFilter extends QueryModel {
  glAccountId?: any | null;
  transactionId?: any | null;
  referenceNumber?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
  format?: any;

}

export class JournalExport{
  sortBy:string = 'id';
  sortOrder: string = 'desc';
  glAccountId?: any | null;
  transactionId?: any | null;
  referenceNumber?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
  format?: any;

}



