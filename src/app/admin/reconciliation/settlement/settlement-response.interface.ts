export interface SettlementGetResponse {
  responseCode:    string;
  responseMessage: string;
  data:            Data;
}

export interface Data {
  currentPage: number;
  pageSize:    number;
  totalItems:  number;
  totalPages:  number;
  data:        SettlementList[];
}

export interface SettlementList {
  id:                     number;
  transactionFeatureCode: string;
  transactionFeatureName: string;
  liabilityAccountId:     number;
  tcsAccountId:           number;
  transactionFee:         number;
  totalAmount:            number;
  transactionCount:       number;
  status:                 string;
  remarks:                string;
  fromDate:               null;
  toDate:                 Date;
  createdBy:              string | null;
  createdDate:            Date | null;
  approvedBy:             string | null;
  approvedDate:           Date | null;
  rateCard:               string | null;
}
