import { QueryModel } from 'src/app/shared/common/query.model';
export interface ICardChargeFeeHistory {
  createdOn?: string;
  walletNo?: string;
  name?: string;
  id?: number;
  requisitionId?: number,
  cardFee?: number;
  deliveryCharge?: number,
  chargeDeductedFromCustomer?: number,
  transactionStatus?: string;
  vat?: number;
}

export class CardChargeFeeHistoryFilter extends QueryModel {
  fromDate?: string | null;
  toDate?: string | null;
  userIdentity?: string | null;
}

