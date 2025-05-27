import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';

interface IMerchantChargeQueryModel {
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  sortOrder: string;
  transactionFeatureCode: string;
  configurationType: string;
  configurationIdentity: string;
}

export class MerchantChargeQueryModel implements IMerchantChargeQueryModel {
  pageNumber: number = 0;
  pageSize: number = ITEMS_PER_PAGE;
  sortBy: string = 'minAmount';
  sortOrder: string = 'asc';
  transactionFeatureCode: string = 'PAYOUT_M';
  configurationType: string;
  configurationIdentity: string;

  constructor(
    configurationType: string,
    configurationIdentity: string,
    pageNo: number = 0,
    size: number = ITEMS_PER_PAGE,
    sortby: string = 'minAmount',
    sortOder: string = 'asc',
    transactionFeatureCode: string = 'PAYOUT_M'
  ) {
    this.pageNumber = pageNo;
    this.pageSize = size;
    this.sortBy = sortby;
    this.sortOrder = sortOder;
    this.transactionFeatureCode = transactionFeatureCode;
    this.configurationType = configurationType;
    this.configurationIdentity = configurationIdentity;
  }
}
