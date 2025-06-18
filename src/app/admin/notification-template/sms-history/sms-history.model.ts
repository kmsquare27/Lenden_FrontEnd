import { QueryModel } from 'src/app/shared/common/query.model';

export interface ISMSHistory {
  requestId: string;
  transactionCategoryCode: string | null;
  transactionFeatureCode: string | null;
  recipientPhoneNumber: string;
  requestTime: string;
  deliveryTime: string;
  providerResponse: string;
  requestToProvider: string;
  provider: string;
  content: string;
  status: string;
}

export interface ISMSHistoryResponse {
  responseCode: string;
  responseMessage: string;
  data: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    data: ISMSHistory[];
  };
}

export class SMSHistoryFilter extends QueryModel {
  fromDate?: string;
  toDate?: string;
  smsStatus?: string;
  phoneNumber?: string;

  constructor() {
    super(1, 10);
  }
}
