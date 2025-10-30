import { QueryModel } from 'src/app/shared/common/query.model';

export interface ISMSHistory {
  requestId: string;
  aggregatorId: string | null;
  triggeredBy: string | null;
  parentRequestId: string | null;
  transactionCategoryCode: string | null;
  transactionCategoryName: string | null;
  transactionFeatureCode: string | null;
  transactionFeatureName: string | null;
  recipientPhoneNumber: string;
  requestTime: string;
  deliveryTime: string;
  providerResponse: string;
  requestToProvider: string;
  provider: string;
  content: string;
  status: string;
  providerStatus: string | null;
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

export class SMSHistoryFilter {
  pageNumber: number = 0;
  pageSize: number = 10;
  sortBy: string | null = null;
  sortOrder: string | null = null;
  fromDate: string | null = null;
  toDate: string | null = null;
  transactionCategoryCode: string | null = null;
  transactionFeatureCode: string | null = null;
  recipientPhoneNumber: string | null = null;
  smsStatus: string | null = null;
  transactionRefNo: string | null = null;
}
