import { QueryModel } from "src/app/shared/common/query.model";

/*export class IPayoutMerchantFilter extends QueryModel {
  merchantIdentity?: any;
  settlementStatus?: any = false;
  status?: any = [1,3];
  glAccountId?: any;
  fromDate?: any;
  toDate?: any;
}*/

/*export class IPayoutAggregatorFilter extends QueryModel {
  aggregatorCode?: any;
  fromDate?: any;
  toDate?: any;
}*/


/*
export class IPayoutRejectedFilter extends QueryModel {
  settlementStatus?: any = false;
  status?: any = 3;
  approvedBy?: any;
  merchantIdentity?: any;
  fromDate?: any;
  toDate?: any;
  approvedFromDate?: any;
  approvedToDate?: any;
}
*/

/*export class IPayoutReportFilter extends QueryModel {
  merchantIdentity?: any;
  settlementStatus?: any = true;
  status?: any = 4;
  glAccountId?: any;
  fromDate?: any;
  toDate?: any;
  approvedFromDate?: any;
  approvedToDate?: any;
}*/

export class IBanglaQrSettlementFilter extends QueryModel {
  pocketRole?: number;
  fromDate?: any;
  toDate?: any;
  glAccountId?: any;
  updatedBy?: any;
  updatedFromDate?: any;
  updatedToDate?: any;
  merchantWallet?: any;
  settlementGroupId: any;
  status: any;
  settlementStatus: any;
  transactionStatus:any;
  aggregatorHistoryRefNo?: string | null;
  retrievalReferenceNumber?: string | null;
  traceId?: string | null;

  // transactionStatus?: number | null;
  acquirerAccount?: string | null;
  acquirerAccountName?: string | null;
  issuerAccount?: string | null;
  issuerAccountName?: string | null;
}
 export interface PayOut {
  pocketRole: number;
  transactionStatus: string;
  settlementFileStatus: any;
  issuerInstituteId: string;
  issuerAccountName: string;
  issuerAccountNumber: string;
  acquirerInstituteId: string;
  acquirerAccountName: string;
  acquirerAccountNumber: string;
  retrievalReferenceNumber: string;
  amount: number;
  traceNumber: string;
  featureCode: any;
  transactionDate: string;
}

