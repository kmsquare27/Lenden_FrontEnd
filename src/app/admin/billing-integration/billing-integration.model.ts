import { QueryModel } from "src/app/shared/common/query.model";

export interface IBillingIntegration {
  id: number | any;
  createdBy: string;
  updatedBy?: any;
  approvedBy?: any;
  createdDate: Date;
  updatedDate: Date;
  approvedDate?: any;
  version: number;
  ddlVersion?: any;
  featureCode: string | any;
  aggregatorCode: string | any;
  priority: number | any;
  status: number | any;
  infoRequestBody: string | any;
  infoResponseBody?: any;
  billPaymentRequestBody?: any;
  billPaymentResponseBody?: any;
  statusRequestBody?: any;
  statusResponseBody?: any;
  tokenRequestBody?: any;
  tokenResponseBody?: any;
  tokenUrl?: any;
  checkInfoUrl?: any;
  billPaymentUrl?: any;
  billStatusUrl?: any;
  merchantWalletNumber?: any;
  commissionAmount?: number | any;
}

export type NewBillingIntegration = Omit<IBillingIntegration, 'id'> & { id: null };

export class IBillingIntegrationFilter extends QueryModel {
  featureCode?: string | any;
  aggregatorCode?: string | any;
  status?: string | any;
  priority?: string | any;
  fromDate?: any | null;
  toDate?: any | null;
}